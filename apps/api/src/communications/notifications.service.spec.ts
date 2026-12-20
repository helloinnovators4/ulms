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
  let mongo: {
    tenantCollection: jest.Mock;
    withTenantTransaction: jest.Mock;
  };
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

  it("applies the authenticated actor's muted categories to inbox rows and unread totals", async () => {
    collection.findOne.mockResolvedValue({ mutedCategories: ["academic"] });
    await service.listMine("10");
    expect(collection.find).toHaveBeenCalledWith({ recipientActorId: "sender-1", category: { $nin: ["academic"] } });
    expect(collection.countDocuments).toHaveBeenCalledWith({
      recipientActorId: "sender-1", readAt: null, category: { $nin: ["academic"] },
    });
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
    expect(memberships.find).toHaveBeenCalledWith({ actorId: "recipient-1", status: "ACTIVE" }, { session });
    expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({
      tenantId: "tenant-1", recipientActorId: "recipient-1", senderActorId: "sender-1", readAt: null,
    }), { session });
    expect(outbox.append).toHaveBeenCalledWith(expect.objectContaining({ eventType: "communications.notification.created" }), session);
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

  it("returns default notification preferences only for the authenticated actor", async () => {
    collection.findOne.mockResolvedValue(null);
    await expect(service.getMyPreferences()).resolves.toMatchObject({
      mutedCategories: [], availableCategories: ["academic", "finance", "service", "system"], updatedAt: null,
    });
    expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({
      action: "communications.notification.preferences.manage",
      resource: expect.objectContaining({ id: "sender-1" }),
    }));
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: "communications.notification.preferences.read", resourceId: "sender-1", outcome: "SUCCESS",
    }));
  });

  it("persists unique category preferences with tenant-scoped transaction and audit", async () => {
    await expect(service.updateMyPreferences({ mutedCategories: ["academic", "service"] })).resolves.toMatchObject({
      mutedCategories: ["academic", "service"],
    });
    expect(mongo.withTenantTransaction).toHaveBeenCalledTimes(1);
    expect(collection.updateOne).toHaveBeenCalledWith(
      { actorId: "sender-1" },
      { $set: { tenantId: "tenant-1", actorId: "sender-1", mutedCategories: ["academic", "service"], updatedAt: expect.any(Date) } },
      { upsert: true, session },
    );
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: "communications.notification.preferences.updated", resourceId: "sender-1", outcome: "SUCCESS",
    }), session);
  });

  it("rejects duplicate or unsupported preference categories before persistence", async () => {
    await expect(service.updateMyPreferences({ mutedCategories: ["academic", "academic"] })).rejects.toThrow(BadRequestException);
    await expect(service.updateMyPreferences({ mutedCategories: ["unknown"] })).rejects.toThrow(BadRequestException);
    expect(mongo.withTenantTransaction).not.toHaveBeenCalled();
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
});
