import { Injectable } from '@nestjs/common';
import { types as utilTypes } from 'node:util';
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

function snapshotJsonValue(input: unknown, seen = new WeakSet<object>(), depth = 0, budget = { nodes: 0 }): unknown {
  if (input === null || typeof input === 'string' || typeof input === 'boolean') return input;
  if (typeof input === 'number' && Number.isFinite(input)) return input;
  if (typeof input !== 'object' || depth > 8 || ++budget.nodes > 500) throw new Error('Invalid admissions outbox payload');
  if (utilTypes.isProxy(input) || seen.has(input)) throw new Error('Invalid admissions outbox payload');
  seen.add(input);
  try {
    if (Array.isArray(input)) {
      if (Object.getPrototypeOf(input) !== Array.prototype) throw new Error('Invalid admissions outbox payload');
      const length = Object.getOwnPropertyDescriptor(input, 'length')?.value;
      if (!Number.isInteger(length) || length < 0 || length > 500) throw new Error('Invalid admissions outbox payload');
      const keys = Reflect.ownKeys(input);
      if (keys.length !== length + 1 || keys.some(key => typeof key !== 'string' ||
          (key !== 'length' && (!/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length)))) {
        throw new Error('Invalid admissions outbox payload');
      }
      const result: unknown[] = [];
      for (let index = 0; index < length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(input, String(index));
        if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
          throw new Error('Invalid admissions outbox payload');
        }
        result.push(snapshotJsonValue(descriptor.value, seen, depth + 1, budget));
      }
      return result;
    }
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) throw new Error('Invalid admissions outbox payload');
    const result: Record<string, unknown> = Object.create(null);
    for (const key of Reflect.ownKeys(input)) {
      if (typeof key !== 'string' || key === '__proto__' || key === 'prototype' || key === 'constructor') {
        throw new Error('Invalid admissions outbox payload');
      }
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
        throw new Error('Invalid admissions outbox payload');
      }
      result[key] = snapshotJsonValue(descriptor.value, seen, depth + 1, budget);
    }
    return result;
  } finally {
    seen.delete(input);
  }
}

function snapshotInput(input: AdmissionsOutboxInput): AdmissionsOutboxInput {
  if (!input || typeof input !== 'object' || utilTypes.isProxy(input)) throw new Error('Invalid admissions outbox event');
  const prototype = Object.getPrototypeOf(input);
  if (prototype !== Object.prototype && prototype !== null) throw new Error('Invalid admissions outbox event');
  const allowed = new Set(['eventType', 'schemaVersion', 'aggregateType', 'aggregateId', 'payload']);
  const snapshot: Record<string, unknown> = Object.create(null);
  for (const key of Reflect.ownKeys(input)) {
    if (typeof key !== 'string' || !allowed.has(key)) throw new Error('Invalid admissions outbox event');
    const descriptor = Object.getOwnPropertyDescriptor(input, key);
    if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
      throw new Error('Invalid admissions outbox event');
    }
    snapshot[key] = key === 'payload' ? snapshotJsonValue(descriptor.value) : descriptor.value;
  }
  if (Object.keys(snapshot).length !== allowed.size) throw new Error('Invalid admissions outbox event');
  const payload = snapshot.payload;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Invalid admissions outbox payload');
  const serializedPayload = JSON.stringify(payload);
  if (typeof serializedPayload !== 'string' || Buffer.byteLength(serializedPayload, 'utf8') > 256 * 1024) {
    throw new Error('Admissions outbox payload exceeds the 256 KiB event limit');
  }
  return snapshot as unknown as AdmissionsOutboxInput;
}

@Injectable()
export class AdmissionsOutboxWriter {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly audit: AuditEventService,
  ) {}

  async append(input: AdmissionsOutboxInput, session: ClientSession): Promise<void> {
    if (!this.tenant.isEstablished) throw new Error('Verified tenant context is required for outbox writes');
    if (!session) throw new Error('A transaction session is required for admissions outbox writes');
    input = snapshotInput(input);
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
    await collection.insertOne(event, { session });
    await this.audit.append({ action: input.eventType, resourceType: input.aggregateType, resourceId: input.aggregateId, outcome: 'SUCCESS' }, session);
  }
}
