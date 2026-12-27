import { Injectable } from "@nestjs/common";
import { Buffer } from "node:buffer";
import { randomUUID } from "node:crypto";
import { types as utilTypes } from "node:util";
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

const MAX_PAYLOAD_BYTES = 16 * 1024;
const MAX_PAYLOAD_DEPTH = 8;
const MAX_PAYLOAD_NODES = 500;
const MAX_RECORD_KEYS = 100;
const MAX_ARRAY_ITEMS = 100;

interface SnapshotBudget { nodes: number; seen: WeakSet<object>; }

function snapshotJsonValue(value: unknown, budget: SnapshotBudget, depth: number): unknown {
  budget.nodes += 1;
  if (budget.nodes > MAX_PAYLOAD_NODES || depth > MAX_PAYLOAD_DEPTH) {
    throw new Error("Communications outbox payload exceeds structural limits");
  }
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.length > 8192) throw new Error("Communications outbox payload string is too long");
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Communications outbox payload number is invalid");
    return value;
  }
  if (typeof value !== "object") throw new Error("Communications outbox payload must contain JSON values only");
  if (utilTypes.isProxy(value)) throw new Error("Communications outbox payload cannot contain proxies");
  if (budget.seen.has(value)) throw new Error("Communications outbox payload cannot contain cycles");
  budget.seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (Object.getPrototypeOf(value) !== Array.prototype) throw new Error("Communications outbox arrays must be plain arrays");
      const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
      if (!lengthDescriptor || !Object.prototype.hasOwnProperty.call(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 ||
        lengthDescriptor.value > MAX_ARRAY_ITEMS) {
        throw new Error("Communications outbox array length is invalid");
      }
      const length = lengthDescriptor.value as number;
      const keys = Reflect.ownKeys(value);
      if (keys.length !== length + 1 || keys.some(key => typeof key !== "string" ||
        (key !== "length" && (!/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length)))) {
        throw new Error("Communications outbox arrays must be dense and have no extra properties");
      }
      const copy: unknown[] = [];
      for (let index = 0; index < length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
        if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
          throw new Error("Communications outbox arrays must contain data elements only");
        }
        copy.push(snapshotJsonValue(descriptor.value, budget, depth + 1));
      }
      return copy;
    }

    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new Error("Communications outbox records must be plain objects");
    }
    const keys = Reflect.ownKeys(value);
    if (keys.length > MAX_RECORD_KEYS) throw new Error("Communications outbox record has too many properties");
    const copy: Record<string, unknown> = Object.create(null);
    for (const key of keys) {
      if (typeof key !== "string" || key.length === 0 || key.length > 128) {
        throw new Error("Communications outbox record contains an unsupported key");
      }
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
        throw new Error("Communications outbox records must contain enumerable data properties only");
      }
      copy[key] = snapshotJsonValue(descriptor.value, budget, depth + 1);
    }
    return copy;
  } finally {
    budget.seen.delete(value);
  }
}

function snapshotEventInput(input: unknown): {
  eventType: string; aggregateId: string; payload: Record<string, unknown>;
} {
  try {
    if (!input || typeof input !== "object" || utilTypes.isProxy(input) || Array.isArray(input)) throw new Error("Invalid event record");
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) throw new Error("Invalid event record prototype");
    const keys = Reflect.ownKeys(input);
    if (keys.length !== 3 || keys.some(key => typeof key !== "string" ||
      !["eventType", "aggregateId", "payload"].includes(key))) throw new Error("Invalid event record properties");
    const values: Record<string, unknown> = Object.create(null);
    for (const key of keys as string[]) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
        throw new Error("Invalid event record descriptor");
      }
      values[key] = descriptor.value;
    }
    if (typeof values.eventType !== "string" ||
      !/^communications\.notification\.[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)*$/.test(values.eventType) ||
      values.eventType.length > 128 ||
      typeof values.aggregateId !== "string" || !values.aggregateId.trim() || values.aggregateId.length > 256 ||
      !values.payload || typeof values.payload !== "object" || Array.isArray(values.payload)) {
      throw new Error("Invalid communications outbox event fields");
    }
    const payload = snapshotJsonValue(values.payload, { nodes: 0, seen: new WeakSet<object>() }, 0);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("Communications outbox payload must be a record");
    }
    const serialized = JSON.stringify(payload);
    if (typeof serialized !== "string" || Buffer.byteLength(serialized, "utf8") > MAX_PAYLOAD_BYTES) {
      throw new Error("Communications outbox payload is too large");
    }
    return { eventType: values.eventType, aggregateId: values.aggregateId, payload: payload as Record<string, unknown> };
  } catch {
    throw new Error("Invalid communications outbox event");
  }
}

@Injectable()
export class NotificationsOutboxWriter {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenant: TenantRequestContext,
    private readonly audit: AuditEventService,
  ) {}

  async append(input: { eventType: string; aggregateId: string; payload: Record<string, unknown> }, session: ClientSession): Promise<void> {
    if (!this.tenant.isEstablished || !this.tenant.tenantId) {
      throw new Error("Verified tenant context is required for communications outbox writes");
    }
    if (!session) throw new Error("A transaction session is required for communications outbox writes");
    const safeInput = snapshotEventInput(input);
    const now = new Date();
    const event: CommunicationsOutboxEvent = {
      tenantId: this.tenant.tenantId,
      eventId: randomUUID(),
      eventType: safeInput.eventType,
      schemaVersion: 1,
      aggregateType: "tenant-notification",
      aggregateId: safeInput.aggregateId,
      payload: safeInput.payload,
      status: "PENDING",
      attemptCount: 0,
      availableAt: now,
      createdAt: now,
    };
    await this.database.tenantCollection<CommunicationsOutboxEvent>("tenant_outbox_events", this.tenant)
      .insertOne(event, { session });
    await this.audit.append({
      action: safeInput.eventType,
      resourceType: "tenant_notification",
      resourceId: safeInput.aggregateId,
      outcome: "SUCCESS",
    }, session);
  }
}
