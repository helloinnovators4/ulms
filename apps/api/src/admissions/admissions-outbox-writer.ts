import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { ClientSession } from 'mongodb';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantDocument } from '../database/tenant-scoped-collection';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';

interface TenantOutboxEvent extends TenantDocument {
  eventId: string;
  eventType: string;
  schemaVersion: number;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, unknown>;
  status: 'PENDING';
  attemptCount: number;
  availableAt: Date;
  createdAt: Date;
}

export interface AdmissionsOutboxInput {
  eventType: string;
  schemaVersion: 1;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, unknown>;
}

@Injectable()
export class AdmissionsOutboxWriter {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly audit: AuditEventService,
  ) {}

  async append(input: AdmissionsOutboxInput, session?: ClientSession): Promise<void> {
    if (!this.tenant.isEstablished) throw new Error('Verified tenant context is required for outbox writes');
    if (!input || typeof input.eventType !== 'string' || !input.eventType.startsWith('admissions.') ||
      input.schemaVersion !== 1 || typeof input.aggregateType !== 'string' || !input.aggregateType.trim() ||
      typeof input.aggregateId !== 'string' || !input.aggregateId.trim() ||
      !input.payload || typeof input.payload !== 'object' || Array.isArray(input.payload)) {
      throw new Error('Invalid admissions outbox event');
    }
    const now = new Date();
    const event: TenantOutboxEvent = {
      tenantId: this.tenant.tenantId,
      eventId: randomUUID(),
      eventType: input.eventType,
      schemaVersion: input.schemaVersion,
      aggregateType: input.aggregateType,
      aggregateId: input.aggregateId,
      payload: input.payload,
      status: 'PENDING',
      attemptCount: 0,
      availableAt: now,
      createdAt: now,
    };
    const collection = this.database.tenantCollection<TenantOutboxEvent>('tenant_outbox_events', this.tenant);
    await collection.insertOne(event, session ? { session } : undefined);
    await this.audit.append({ action: input.eventType, resourceType: input.aggregateType, resourceId: input.aggregateId, outcome: 'SUCCESS' }, session);
  }
}
