import { BadRequestException, ConflictException, ForbiddenException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { types as utilTypes } from "node:util";
import { TenantScopedCollection, TenantDocument } from "../database/tenant-scoped-collection";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuditEventService } from "../security/audit-event.service";
import { NotificationsOutboxWriter } from "./notifications-outbox-writer";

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


function strictRecord(value: unknown, allowed: readonly string[], field: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || utilTypes.isProxy(value) || Array.isArray(value)) throw new BadRequestException(field + " must be a plain object.");
  try {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new BadRequestException(field + " must be a plain object.");
    const keys = Reflect.ownKeys(value);
    const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys) {
      if (typeof key !== "string" || !allowed.includes(key)) throw new BadRequestException(field + " contains unsupported fields.");
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) {
        throw new BadRequestException(field + " cannot contain accessor or non-enumerable properties.");
      }
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    throw new BadRequestException(field + " must be a safely readable plain object.");
  }
}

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
    const value = strictRecord(input, ["expectedVersion", "inApp"], "Preference update");
    const expectedVersion = value.expectedVersion;
    if (typeof expectedVersion !== "number" || !Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
      throw new BadRequestException("Preference update must include a nonnegative safe expected version.");
    }
    const matrix = strictRecord(value.inApp, CATEGORIES, "Preference matrix");
    if (CATEGORIES.some(category => typeof matrix[category] !== "boolean") || matrix.system !== true) {
      throw new BadRequestException("Preference categories must be explicit booleans; mandatory system notices cannot be disabled.");
    }
    return { expectedVersion, inApp: { academic: matrix.academic as boolean,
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
