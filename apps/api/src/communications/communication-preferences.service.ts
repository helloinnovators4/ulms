import { BadRequestException, ConflictException, ForbiddenException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { TenantScopedCollection, TenantDocument } from "../database/tenant-scoped-collection";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuditEventService } from "../security/audit-event.service";
import { NotificationsOutboxWriter } from "./notifications-outbox-writer";

type NotificationCategory = "academic" | "finance" | "service" | "system";
interface TenantCommunicationPreference extends TenantDocument {
  _id: string;
  actorId: string;
  version: number;
  inApp: { academic: boolean; finance: boolean; service: boolean; system: true };
  updatedAt: Date;
}
interface PreferenceInput {
  expectedVersion: number;
  inApp: { academic: boolean; finance: boolean; service: boolean; system: true };
}
const DEFAULTS = Object.freeze({ academic: true, finance: true, service: true, system: true as const });
const CATEGORIES = ["academic", "finance", "service", "system"] as const;

@Injectable()
export class CommunicationPreferencesService {
  constructor(
    private readonly mongo: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly audit: AuditEventService,
    private readonly outbox: NotificationsOutboxWriter,
  ) {}

  private get preferences(): TenantScopedCollection<TenantCommunicationPreference> {
    return this.mongo.tenantCollection<TenantCommunicationPreference>("tenant_communication_preferences", this.tenant);
  }
  private context() {
    if (!this.tenant.isEstablished || !this.tenant.actorId || !this.tenant.tenantId) {
      throw new ForbiddenException("Verified tenant context is required");
    }
    return { tenantId: this.tenant.tenantId, actorId: this.tenant.actorId };
  }
  private validate(input: unknown): PreferenceInput {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new BadRequestException("Preference update is invalid.");
    const value = input as Record<string, unknown>;
    if (Object.keys(value).sort().join(",") !== "expectedVersion,inApp" ||
      !Number.isSafeInteger(value.expectedVersion) || (value.expectedVersion as number) < 0 ||
      !value.inApp || typeof value.inApp !== "object" || Array.isArray(value.inApp)) {
      throw new BadRequestException("Preference update must include an expected version and a complete in-app preference matrix.");
    }
    const matrix = value.inApp as Record<string, unknown>;
    if (Object.keys(matrix).sort().join(",") !== CATEGORIES.join(",") ||
      CATEGORIES.some(category => typeof matrix[category] !== "boolean") || matrix.system !== true) {
      throw new BadRequestException("Preference categories must be explicit booleans; mandatory system notices cannot be disabled.");
    }
    return { expectedVersion: value.expectedVersion as number, inApp: { academic: matrix.academic as boolean,
      finance: matrix.finance as boolean, service: matrix.service as boolean, system: true } };
  }

  async getMine() {
    const { actorId } = this.context();
    const record = await this.preferences.findOne({ actorId });
    return { version: record?.version ?? 0, inApp: record?.inApp ?? DEFAULTS, updatedAt: record?.updatedAt.toISOString() ?? null };
  }

  async updateMine(input: unknown) {
    const { actorId } = this.context();
    const value = this.validate(input);
    return this.mongo.withTenantTransaction(async session => {
      const current = await this.preferences.findOne({ actorId }, { session });
      const version = current?.version ?? 0;
      if (version !== value.expectedVersion) throw new ConflictException("Communication preferences changed; reload before saving.");
      const now = new Date();
      const next: TenantCommunicationPreference = {
        _id: current?._id ?? randomUUID(), tenantId: this.tenant.tenantId, actorId,
        version: version + 1, inApp: value.inApp, updatedAt: now,
      };
      if (current) {
        const result = await this.preferences.updateOne({ actorId, version }, {
          $set: { inApp: value.inApp, version: version + 1, updatedAt: now },
        }, { session });
        if (result.modifiedCount !== 1) throw new ConflictException("Communication preferences changed; reload before saving.");
      } else {
        try { await this.preferences.insertOne(next, { session }); }
        catch (error) {
          if (error && typeof error === "object" && "code" in error && error.code === 11000) {
            throw new ConflictException("Communication preferences were created concurrently; reload before saving.");
          }
          throw error;
        }
      }
      await this.audit.append({ action: "communications.preference.updated", resourceType: "tenant_communication_preferences",
        resourceId: actorId, outcome: "SUCCESS" }, session);
      await this.outbox.append({ eventType: "communications.notification.preference.updated", aggregateId: actorId,
        payload: { version: next.version, inApp: next.inApp } }, session);
      return { version: next.version, inApp: next.inApp, updatedAt: now.toISOString() };
    }).catch(error => {
      if (error instanceof ConflictException || error instanceof BadRequestException || error instanceof ForbiddenException) throw error;
      throw new ServiceUnavailableException("Communication preferences could not be saved.");
    });
  }
}
