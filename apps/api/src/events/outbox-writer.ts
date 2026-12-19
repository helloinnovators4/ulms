import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { ClientSession, Document } from 'mongodb';
import { MongoDatabaseService } from '../database/mongo-database.service';
import type { TenantDocument } from '../database/tenant-scoped-collection';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';
import type { NewOutboxEvent } from './outbox.types';

interface TenantOutboxEvent extends TenantDocument {
  eventId: string;
  eventType: string;
  schemaVersion: number;
  aggregateType: string;
  aggregateId: string;
  payload: Document;
  status: 'PENDING';
  attemptCount: number;
  availableAt: Date;
  createdAt: Date;
}

const MAX_PAYLOAD_BYTES = 256 * 1024;
const MAX_DEPTH = 8;
const MAX_ARRAY_ITEMS = 500;
const MAX_OBJECT_KEYS = 256;

function snapshotValue(value: unknown, seen: WeakSet<object>, depth: number): unknown {
  if (depth > MAX_DEPTH) throw new BadRequestException('Outbox payload nesting exceeds the allowed limit');
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value instanceof Date && Number.isFinite(value.getTime())) return value.toISOString();
  if (Array.isArray(value)) {
    if (value.length > MAX_ARRAY_ITEMS) throw new BadRequestException('Outbox payload array exceeds the allowed limit');
    if (seen.has(value)) throw new BadRequestException('Outbox payload cannot contain circular references');
    seen.add(value);
    const result = value.map(item => snapshotValue(item, seen, depth + 1));
    seen.delete(value);
    return result;
  }
  if (!value || typeof value !== 'object') {
    throw new BadRequestException('Outbox payload must contain JSON-compatible values only');
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new BadRequestException('Outbox payload must contain plain JSON objects only');
  }
  if (seen.has(value)) throw new BadRequestException('Outbox payload cannot contain circular references');
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length > MAX_OBJECT_KEYS) throw new BadRequestException('Outbox payload object exceeds the allowed key count');
  seen.add(value);
  const result: Record<string, unknown> = {};
  for (const [key, nested] of entries) {
    if (!key || key.length > 128 || key === '__proto__' || key === 'prototype' || key === 'constructor') {
      throw new BadRequestException('Outbox payload contains an invalid property name');
    }
    result[key] = snapshotValue(nested, seen, depth + 1);
  }
  seen.delete(value);
  return result;
}

function snapshotPayload(payload: Document): Document {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new BadRequestException('A JSON object payload is required for outbox events');
  }
  const snapshot = snapshotValue(payload, new WeakSet<object>(), 0) as Document;
  const serialized = JSON.stringify(snapshot);
  if (typeof serialized !== 'string' || Buffer.byteLength(serialized, 'utf8') > MAX_PAYLOAD_BYTES) {
    throw new BadRequestException('Outbox payload exceeds the allowed size');
  }
  return snapshot;
}

@Injectable({ scope: Scope.REQUEST })
export class OutboxWriter {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly audit: AuditEventService
  ) {}

  async append(input: NewOutboxEvent, session: ClientSession): Promise<void> {
    if (!this.tenant.isEstablished) throw new BadRequestException('Verified tenant context is required for outbox writes');
    if (!session || session.hasEnded || !session.inTransaction()) {
      throw new BadRequestException('Outbox events must be appended inside the originating MongoDB transaction');
    }
    if (!input || typeof input.eventType !== 'string' || !/^[a-z][a-z0-9_.-]{2,159}$/.test(input.eventType) ||
      !Number.isInteger(input.schemaVersion) || input.schemaVersion < 1 ||
      typeof input.aggregateType !== 'string' || !input.aggregateType.trim() || input.aggregateType.trim().length > 128 ||
      typeof input.aggregateId !== 'string' || !input.aggregateId.trim() || input.aggregateId.trim().length > 256) {
      throw new BadRequestException('Invalid transactional outbox event metadata');
    }
    const now = new Date();
    const event: TenantOutboxEvent = {
      tenantId: this.tenant.tenantId,
      eventId: randomUUID(),
      eventType: input.eventType,
      schemaVersion: input.schemaVersion,
      aggregateType: input.aggregateType.trim(),
      aggregateId: input.aggregateId.trim(),
      payload: snapshotPayload(input.payload),
      status: 'PENDING',
      attemptCount: 0,
      availableAt: now,
      createdAt: now
    };
    const collection = this.database.tenantCollection<TenantOutboxEvent>('tenant_outbox_events', this.tenant);
    await collection.insertOne(event, { session });
    await this.audit.append({
      action: input.eventType,
      resourceType: event.aggregateType,
      resourceId: event.aggregateId,
      outcome: 'SUCCESS'
    }, session);
  }
}
