import type { ClientSession } from "mongodb";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuditEventService } from "../security/audit-event.service";
import { NotificationsOutboxWriter } from "./notifications-outbox-writer";

const session = {} as ClientSession;
const validEvent = (payload: Record<string, unknown> = { recipientActorId: "student-1", category: "academic" }) => ({
  eventType: "communications.notification.created",
  aggregateId: "notification-1",
  payload,
});

describe("NotificationsOutboxWriter", () => {
  const tenant = { isEstablished: true, tenantId: "tenant-1" } as unknown as TenantRequestContext;
  const collection = { insertOne: jest.fn().mockResolvedValue({ acknowledged: true }) };
  const database = {
    tenantCollection: jest.fn(() => collection),
  } as unknown as MongoDatabaseService;
  const audit = { append: jest.fn().mockResolvedValue({ eventId: "audit-1" }) } as unknown as AuditEventService;
  let writer: NotificationsOutboxWriter;

  beforeEach(() => {
    jest.clearAllMocks();
    writer = new NotificationsOutboxWriter(database, tenant, audit);
  });

  it("persists a detached JSON snapshot in the caller's tenant transaction", async () => {
    const payload = { recipientActorId: "student-1", metadata: { categories: ["academic", "service"] } };
    await writer.append(validEvent(payload), session);
    const persisted = collection.insertOne.mock.calls[0][0];
    expect(persisted).toMatchObject({
      tenantId: "tenant-1",
      eventType: "communications.notification.created",
      aggregateId: "notification-1",
      status: "PENDING",
      payload: { recipientActorId: "student-1", metadata: { categories: ["academic", "service"] } },
    });
    expect(persisted.payload).not.toBe(payload);
    const persistedPayload = persisted.payload as { metadata: { categories: string[] } };
    expect(persistedPayload.metadata).not.toBe(payload.metadata);
    payload.metadata.categories[0] = "finance";
    expect(persistedPayload.metadata.categories[0]).toBe("academic");
    expect(collection.insertOne).toHaveBeenCalledWith(persisted, { session });
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: "communications.notification.created",
      resourceType: "tenant_notification",
      resourceId: "notification-1",
      outcome: "SUCCESS",
    }), session);
  });

  it("rejects accessor-backed payload properties without invoking getters", async () => {
    const payload = { recipientActorId: "student-1" };
    let invoked = false;
    Object.defineProperty(payload, "secret", { enumerable: true, get: () => { invoked = true; return "value"; } });
    await expect(writer.append(validEvent(payload), session)).rejects.toThrow("Invalid communications outbox event");
    expect(invoked).toBe(false);
    expect(collection.insertOne).not.toHaveBeenCalled();
    expect(audit.append).not.toHaveBeenCalled();
  });

  it("rejects inherited, symbol and non-enumerable payload fields", async () => {
    const inherited = Object.assign(Object.create({ hidden: "value" }), { visible: true }) as Record<string, unknown>;
    const symbolPayload = { visible: true, [Symbol("hidden")]: "value" } as unknown as Record<string, unknown>;
    const hidden = { visible: true };
    Object.defineProperty(hidden, "secret", { enumerable: false, value: "value" });
    for (const payload of [inherited, symbolPayload, hidden]) {
      await expect(writer.append(validEvent(payload), session)).rejects.toThrow("Invalid communications outbox event");
    }
    expect(collection.insertOne).not.toHaveBeenCalled();
  });

  it("rejects sparse arrays, cycles, unsupported values and oversized payloads", async () => {
    const sparse = new Array(2);
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    const cases = [
      { items: sparse },
      cyclic,
      { value: Number.POSITIVE_INFINITY },
      { value: undefined },
      { value: "x".repeat(17 * 1024) },
    ];
    for (const payload of cases) {
      await expect(writer.append(validEvent(payload), session)).rejects.toThrow("Invalid communications outbox event");
    }
    expect(collection.insertOne).not.toHaveBeenCalled();
  });

  it("rejects malformed event envelopes and missing transaction sessions", async () => {
    await expect(writer.append({ ...validEvent(), unexpected: true } as never, session))
      .rejects.toThrow("Invalid communications outbox event");
    await expect(writer.append(validEvent(), undefined as unknown as ClientSession))
      .rejects.toThrow("A transaction session is required");
    expect(collection.insertOne).not.toHaveBeenCalled();
  });

  it("fails closed when proxy reflection is hostile or revoked", async () => {
    const hostile = new Proxy({}, { ownKeys: () => { throw new Error("hostile reflection"); } });
    const revoked = Proxy.revocable({}, {});
    revoked.revoke();
    for (const payload of [hostile, revoked.proxy] as unknown as Record<string, unknown>[]) {
      await expect(writer.append(validEvent(payload), session)).rejects.toThrow("Invalid communications outbox event");
    }
    expect(collection.insertOne).not.toHaveBeenCalled();
    expect(audit.append).not.toHaveBeenCalled();
  });

  it("rejects transparent proxies at the event, payload, nested-object and array boundaries", async () => {
    const eventProxy = new Proxy(validEvent(), {});
    const payloadProxy = new Proxy({ recipientActorId: "student-1" }, {});
    const nestedProxy = { metadata: new Proxy({ channel: "in-app" }, {}) };
    const arrayProxy = { items: new Proxy(["academic"], {}) };
    for (const candidate of [
      eventProxy,
      validEvent(payloadProxy),
      validEvent(nestedProxy),
      validEvent(arrayProxy),
    ] as unknown as Parameters<NotificationsOutboxWriter["append"]>[0][]) {
      await expect(writer.append(candidate, session)).rejects.toThrow("Invalid communications outbox event");
    }
    expect(collection.insertOne).not.toHaveBeenCalled();
    expect(audit.append).not.toHaveBeenCalled();
  });

  it("requires a verified tenant before writing", async () => {
    const untrusted = new NotificationsOutboxWriter(database, { isEstablished: false } as TenantRequestContext, audit);
    await expect(untrusted.append(validEvent(), session)).rejects.toThrow(/verified tenant context/i);
    expect(collection.insertOne).not.toHaveBeenCalled();
  });
});
