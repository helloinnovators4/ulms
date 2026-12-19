import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { ClientSession } from "mongodb";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantDocument } from "../database/tenant-scoped-collection";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuditEventService } from "../security/audit-event.service";

interface CommunicationsOutboxEvent extends TenantDocument {
  eventId: string;
  eventType: string;
  schemaVersion: 1;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, unknown>;
  status: "PENDING";
  attemptCount: number;
  availableAt: Date;
  createdAt: Date;
}

@Injectable()
export class NotificationsOutboxWriter {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly audit: AuditEventService,
  ) {}

  async append(input: { eventType: string; aggregateId: string; payload: Record<string, unknown> }, session: ClientSession): Promise<void> {
    if (!this.tenant.isEstablished) throw new Error("Verified tenant context is required for communications outbox writes");
    if (!input || typeof input.eventType !== "string" || !input.eventType.startsWith("communications.notification.") ||
      typeof input.aggregateId !== "string" || !input.aggregateId.trim() || !input.payload ||
      typeof input.payload !== "object" || Array.isArray(input.payload) || !session) {
      throw new Error("Invalid communications outbox event");
    }
    const now = new Date();
    const event: CommunicationsOutboxEvent = {
      tenantId: this.tenant.tenantId,
      eventId: randomUUID(),
      eventType: input.eventType,
      schemaVersion: 1,
      aggregateType: "tenant-notification",
      aggregateId: input.aggregateId,
      payload: input.payload,
      status: "PENDING",
      attemptCount: 0,
      availableAt: now,
      createdAt: now,
    };
    await this.database.tenantCollection<CommunicationsOutboxEvent>("tenant_outbox_events", this.tenant)
      .insertOne(event, { session });
    await this.audit.append({
      action: input.eventType,
      resourceType: "tenant_notification",
      resourceId: input.aggregateId,
      outcome: "SUCCESS",
    }, session);
  }
}
