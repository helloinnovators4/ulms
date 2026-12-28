import { BadRequestException, NotFoundException } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuthorizationService } from "../security/authorization.service";
import { AuditEventService } from "../security/audit-event.service";
import { NotificationsOutboxWriter } from "./notifications-outbox-writer";

const session = {};
function makeCollection() {
  return {
    find: jest.fn().mockReturnValue({ sort: jest.fn().mockReturnValue({ limit: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([]) }) }) }),
    countDocuments: jest.fn().mockResolvedValue(0),
    insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
    updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
    findOne: jest.fn(),
  };
}
function makeMemberships() {
  return { find: jest.fn().mockReturnValue({ limit: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([
    { tenantId: "tenant-1", actorId: "recipient-1", membershipId: "recipient-membership", status: "ACTIVE", roleIds: ["student"] },
  ]) }) }) };
}

describe("NotificationsService", () => {
  const tenant = {
    isEstablished: true, tenantId: "tenant-1", actorId: "sender-1", membershipId: "membership-1", roleIds: ["staff"],
  } as unknown as TenantRequestContext;
  let collection: ReturnType<typeof makeCollection>;
  let memberships: ReturnType<typeof makeMemberships>;
  let mongo: { tenantCollection: jest.Mock; withTenantTransaction: jest.Mock };
  let authorization: { evaluate: jest.Mock };
  let audit: { append: jest.Mock };
  let outbox: { append: jest.Mock };
  let service: NotificationsService;

  beforeEach(() => {
    collection = makeCollection();
    memberships = makeMemberships();
    mongo = {
      tenantCollection: jest.fn((name: string) => name === "tenant_memberships" ? memberships : collection),
      withTenantTransaction: jest.fn(async (operation: (value: unknown) => Promise<unknown>) => operation(session)),
    };
    authorization = { evaluate: jest.fn().mockResolvedValue({ allowed: true, outcome: "SUCCESS" }) };
    audit = { append: jest.fn().mockResolvedValue({ eventId: "audit-1" }) };
    outbox = { append: jest.fn().mockResolvedValue(undefined) };
    service = new NotificationsService(
      mongo as unknown as MongoDatabaseService, tenant, authorization as unknown as AuthorizationService,
      audit as unknown as AuditEventService, outbox as unknown as NotificationsOutboxWriter,
    );
  });

  it("lists only the authenticated actor's bounded inbox and records access", async () => {
    await expect(service.listMine("10")).resolves.toMatchObject({ items: [], unreadCount: 0, limit: 10, nextCursor: null });
    expect(collection.find).toHaveBeenCalledWith({ recipientActorId: "sender-1" });
    expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({ action: "communications.notification.read" }));
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({ action: "communications.notification.authorization.allowed", outcome: "SUCCESS" }));
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({ action: "communications.notification.inbox.read", outcome: "SUCCESS" }));
  });

  it("denies inbox reads when the actor lacks the notification read permission", async () => {
    authorization.evaluate.mockResolvedValue({ allowed: false, outcome: "SUCCESS" });
    await expect(service.listMine("10")).rejects.toThrow(/not authorized/i);
    expect(collection.find).not.toHaveBeenCalled();
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: "communications.notification.authorization.denied", outcome: "DENIED",
    }));
  });

  it("rejects invalid page sizes before querying", async () => {
    await expect(service.listMine("1000")).rejects.toThrow(BadRequestException);
    expect(collection.find).not.toHaveBeenCalled();
  });

  it("persists an in-app notification and its outbox event in one tenant transaction", async () => {
    await expect(service.create({ recipientActorId: "recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic" }))
      .resolves.toMatchObject({ deliveryState: "in-app-persisted" });
    expect(mongo.withTenantTransaction).toHaveBeenCalledTimes(1);
    expect(memberships.find).toHaveBeenCalledWith(expect.objectContaining({
      actorId: "recipient-1",
      status: "ACTIVE",
      $and: [
        { $or: [{ validFrom: { $exists: false } }, { validFrom: { $lte: expect.any(Date) } }] },
        { $or: [{ validUntil: { $exists: false } }, { validUntil: { $gt: expect.any(Date) } }] }
      ]
    }), { session });
    expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({
      tenantId: "tenant-1", recipientActorId: "recipient-1", senderActorId: "sender-1", readAt: null,
    }), { session });
    expect(outbox.append).toHaveBeenCalledWith(expect.objectContaining({ eventType: "communications.notification.created" }), session);
  });

  it("rejects memberships with future start or expired end dates before writing", async () => {
    for (const membership of [
      { tenantId: "tenant-1", actorId: "recipient-1", membershipId: "future", status: "ACTIVE", roleIds: ["student"], validFrom: new Date(Date.now() + 60_000) },
      { tenantId: "tenant-1", actorId: "recipient-1", membershipId: "expired", status: "ACTIVE", roleIds: ["student"], validUntil: new Date(Date.now() - 60_000) }
    ]) {
      memberships.find.mockReturnValue({ limit: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([membership]) }) });
      await expect(service.create({
        recipientActorId: "recipient-1", title: "Exam timetable",
        body: "The timetable is available.", category: "academic",
      })).rejects.toThrow(/currently effective active recipient membership/);
      expect(collection.insertOne).not.toHaveBeenCalled();
      expect(outbox.append).not.toHaveBeenCalled();
    }
  });

  it("suppresses optional in-app notifications when the recipient opted out and records the suppression", async () => {
    collection.findOne.mockResolvedValue({
      tenantId: "tenant-1", actorId: "recipient-1", version: 1,
      inApp: { academic: false, finance: true, service: true, system: true },
    });
    await expect(service.create({
      recipientActorId: "recipient-1", title: "Exam timetable",
      body: "The timetable is available.", category: "academic",
    })).resolves.toMatchObject({ notificationId: null, deliveryState: "suppressed-by-recipient-preference" });
    expect(collection.insertOne).not.toHaveBeenCalled();
    expect(outbox.append).toHaveBeenCalledWith(expect.objectContaining({
      eventType: "communications.notification.suppressed",
      payload: expect.objectContaining({ recipientActorId: "recipient-1", category: "academic", reason: "recipient-opted-out" }),
    }), session);
  });

  it("never suppresses mandatory system in-app notifications", async () => {
    collection.findOne.mockResolvedValue({
      tenantId: "tenant-1", actorId: "recipient-1", version: 1,
      inApp: { academic: false, finance: false, service: false, system: true },
    });
    await expect(service.create({
      recipientActorId: "recipient-1", title: "Security notice",
      body: "Review your account security.", category: "system",
    })).resolves.toMatchObject({ deliveryState: "in-app-persisted" });
    expect(collection.insertOne).toHaveBeenCalledTimes(1);
  });

  it("does not create a notification when recipient membership is absent", async () => {
    memberships.find.mockReturnValue({ limit: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([]) }) });
    await expect(service.create({ recipientActorId: "recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic" }))
      .rejects.toThrow(NotFoundException);
    expect(collection.insertOne).not.toHaveBeenCalled();
    expect(outbox.append).not.toHaveBeenCalled();
  });

  it("denies mark-read before opening a transaction when the actor lacks read permission", async () => {
    authorization.evaluate.mockResolvedValue({ allowed: false, outcome: "SUCCESS" });
    await expect(service.markRead("9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10")).rejects.toThrow(/not authorized/i);
    expect(mongo.withTenantTransaction).not.toHaveBeenCalled();
    expect(collection.updateOne).not.toHaveBeenCalled();
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: "communications.notification.authorization.denied", outcome: "DENIED",
    }));
  });

  it("marks read only for the authenticated recipient", async () => {
    await expect(service.markRead("9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10"))
      .resolves.toMatchObject({ alreadyRead: false });
    expect(collection.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({ _id: "9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10", recipientActorId: "sender-1", readAt: null }),
      expect.objectContaining({ $set: { readAt: expect.any(Date) } }), { session },
    );
    expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({
      action: "communications.notification.read",
      resource: expect.objectContaining({ id: "9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10" }),
    }));
  });

  it("rejects hidden, inherited, accessor-backed and unsupported notification input fields", async () => {
    const base = { recipientActorId: "recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic" as const };
    await expect(service.create({ ...base, tenantId: "tenant-2" } as never)).rejects.toThrow(BadRequestException);
    const inherited = Object.assign(Object.create({ tenantId: "tenant-2" }), base);
    await expect(service.create(inherited as never)).rejects.toThrow(BadRequestException);
    const symbol = { ...base, [Symbol("hidden")]: "value" };
    await expect(service.create(symbol as never)).rejects.toThrow(BadRequestException);
    const hidden = { ...base };
    Object.defineProperty(hidden, "title", { value: "Exam timetable", enumerable: false });
    await expect(service.create(hidden as never)).rejects.toThrow(BadRequestException);
    let invoked = false;
    const accessor = { ...base };
    Object.defineProperty(accessor, "title", { enumerable: true, get() { invoked = true; return "Exam timetable"; } });
    await expect(service.create(accessor as never)).rejects.toThrow(BadRequestException);
    expect(invoked).toBe(false);
    expect(mongo.withTenantTransaction).not.toHaveBeenCalled();
  });

  it("fails closed on hostile notification proxy reflection and never invokes proxy getters", async () => {
    const hostile = new Proxy({
      recipientActorId: "recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic",
    }, { ownKeys() { throw new Error("reflection blocked"); } });
    await expect(service.create(hostile as never)).rejects.toThrow(BadRequestException);
    const safeProxy = new Proxy({
      recipientActorId: "recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic",
    }, {
      get(target, property, receiver) {
        if (property === "title") throw new Error("caller getter must not run");
        return Reflect.get(target, property, receiver);
      },
    });
    await expect(service.create(safeProxy as never)).rejects.toThrow(BadRequestException);
    const revoked = Proxy.revocable([], {});
    revoked.revoke();
    await expect(service.create(revoked.proxy as never)).rejects.toThrow(BadRequestException);
  });

  it("fails closed when proxy descriptor or prototype inspection traps throw", async () => {
    const descriptorTrap = new Proxy({
      recipientActorId: "recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic",
    }, { getOwnPropertyDescriptor() { throw new Error("descriptor reflection blocked"); } });
    await expect(service.create(descriptorTrap as never)).rejects.toThrow(BadRequestException);
    const prototypeTrap = new Proxy({
      recipientActorId: "recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic",
    }, { getPrototypeOf() { throw new Error("prototype reflection blocked"); } });
    await expect(service.create(prototypeTrap as never)).rejects.toThrow(BadRequestException);
    expect(authorization.evaluate).not.toHaveBeenCalled();
    expect(mongo.withTenantTransaction).not.toHaveBeenCalled();
  });
  it("uses a stable createdAt and notificationId cursor for inbox pagination", async () => {
    const first = { _id: "9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10", createdAt: new Date("2026-12-27T10:00:00.000Z"), title: "First", body: "First body", category: "academic", readAt: null };
    collection.find.mockReturnValueOnce({
      sort: jest.fn().mockReturnValue({
        limit: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([first, { ...first, _id: "8f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10" }]) })
      })
    });
    const page = await service.listMine("1");
    const expectedCursor = Buffer.from(JSON.stringify({
      createdAt: first.createdAt.toISOString(), notificationId: first._id,
    }), "utf8").toString("base64url");
    expect(page.nextCursor).toBe(expectedCursor);
    expect(collection.find).toHaveBeenCalledWith({ recipientActorId: "sender-1" });

    collection.find.mockReturnValueOnce({
      sort: jest.fn().mockReturnValue({
        limit: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([]) })
      })
    });
    await service.listMine("1", expectedCursor);
    expect(collection.find).toHaveBeenLastCalledWith({
      recipientActorId: "sender-1",
      $or: [
        { createdAt: { $lt: first.createdAt } },
        { createdAt: first.createdAt, _id: { $lt: first._id } },
      ],
    });
  });

  it("rejects malformed and non-canonical inbox cursors before querying", async () => {
    const malformed = Buffer.from('{"createdAt":"not-a-date","notificationId":"9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10"}').toString("base64url");
    const nonCanonical = malformed + "=";
    for (const cursor of ["!", "A", malformed, nonCanonical, "x".repeat(513)]) {
      await expect(service.listMine("10", cursor)).rejects.toThrow(BadRequestException);
    }
    expect(collection.find).not.toHaveBeenCalled();
  });

});
