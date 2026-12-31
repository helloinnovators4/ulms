import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { ClientSession } from "mongodb";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantDocument } from "../database/tenant-scoped-collection";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuditEventService } from "../security/audit-event.service";

interface TenantOutboxEvent extends TenantDocument {
  eventId: string; eventType: string; schemaVersion: 1; aggregateType: string; aggregateId: string;
  payload: Record<string, unknown>; status: "PENDING"; attemptCount: number; availableAt: Date; createdAt: Date;
}
interface LibraryOutboxInput {
  eventType: string; schemaVersion: 1; aggregateType: string; aggregateId: string; payload: Record<string, unknown>;
}

@Injectable()
export class LibraryOutboxWriter {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly audit: AuditEventService,
  ) {}

  async append(input: LibraryOutboxInput, session: ClientSession): Promise<void> {
    if (!this.tenant.isEstablished || !this.tenant.tenantId) throw new Error("Verified tenant context is required for library outbox writes");
    if (!session) throw new Error("A transaction session is required for library outbox writes");
    if (!input || input.eventType !== "library.catalog.record.created" || input.schemaVersion !== 1 ||
      input.aggregateType !== "library-catalog-record" || typeof input.aggregateId !== "string" ||
      !input.aggregateId.trim() || input.aggregateId.length > 128 ||
      !input.payload || typeof input.payload !== "object" || Array.isArray(input.payload)) {
      throw new Error("Invalid library outbox event");
    }
    const payload = {
      recordId: input.payload.recordId,
      accessionNumber: input.payload.accessionNumber,
      materialType: input.payload.materialType,
    };
    if (payload.recordId !== input.aggregateId || typeof payload.accessionNumber !== "string" ||
      typeof payload.materialType !== "string" || !["book", "journal", "thesis", "media", "digital"].includes(payload.materialType)) {
      throw new Error("Invalid library outbox payload");
    }
    const now = new Date();
    const event: TenantOutboxEvent = {
      tenantId: this.tenant.tenantId, eventId: randomUUID(), eventType: input.eventType,
      schemaVersion: 1, aggregateType: input.aggregateType, aggregateId: input.aggregateId,
      payload, status: "PENDING", attemptCount: 0, availableAt: now, createdAt: now,
    };
    await this.database.tenantCollection<TenantOutboxEvent>("tenant_outbox_events", this.tenant).insertOne(event, { session });
    await this.audit.append({ action: input.eventType, resourceType: input.aggregateType, resourceId: input.aggregateId, outcome: "SUCCESS" }, session);
  }
}
