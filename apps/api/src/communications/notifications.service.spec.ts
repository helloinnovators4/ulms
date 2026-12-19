import { BadRequestException, NotFoundException } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuthorizationService } from "../security/authorization.service";
import { AuditEventService } from "../security/audit-event.service";
import { NotificationsOutboxWriter } from "./notifications-outbox-writer";

describe("NotificationsService", () => {
  const tenant = {
    isEstablished: true, tenantId: "tenant-1", actorId: "sender-1", membershipId: "membership-1", roleIds: ["staff"],
  } as unknown as TenantRequestContext;
  const session = {};
  let collection: any;
  let memberships: any;
  let mongo: any;
  let authorization: any;
  let audit: any;
  let outbox: any;
  let service: NotificationsService;

  beforeEach(() => {
    collection = {
      find: jest.fn().mockReturnValue({ sort: jest.fn().mockReturnValue({ limit: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([]) }) }) }),
      countDocuments: jest.fn().mockResolvedValue(0),
      insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
      updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
      findOne: jest.fn(),
    };
    memberships = { find: jest.fn().mockReturnValue({ limit: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([
      { tenantId: "tenant-1", actorId: "recipient-1", membershipId: "recipient-membership", status: "ACTIVE", roleIds: ["student"] },
    ]) }) }) };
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
    expect(collection.find).not.toHaveBeenCalledWith(expect.objectContaining({ tenantId: { $ne: "tenant-1" } }));
    expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({ action: "communications.notification.read" }));
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({ action: "communications.notification.inbox.read", outcome: "SUCCESS" }));
  });

  it("rejects invalid page sizes before querying", async () => {
    await expect(service.listMine("1000")).rejects.toThrow(BadRequestException);
    expect(collection.find).not.toHaveBeenCalled();
  });

  it("rejects malformed OIDC actor identifiers before authorization or persistence", async () => {
    await expect(service.create({ recipientActorId: " recipient-1", title: "Exam timetable", body: "The timetable is available.", category: "academic" }))
      .rejects.toThrow(BadRequestException);
    await expect(service.create({ recipientActorId: "recipient-\\u0000", title: "Exam timetable", body: "The timetable is available.", category: "academic" }))
      .rejects.toThrow(BadRequestException);
    expect(authorization.evaluate).not.toHaveBeenCalled();
    expect(collection.insertOne).not.toHaveBeenCalled();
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

  it("marks read only for the authenticated recipient", async () => {
    await expect(service.markRead("9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10"))
      .resolves.toMatchObject({ alreadyRead: false });
    expect(collection.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({ _id: "9f0b5b8a-7b6e-4e8d-a5a2-5f6f7a8b9c10", recipientActorId: "sender-1", readAt: null }),
      expect.objectContaining({ $set: { readAt: expect.any(Date) } }), { session },
    );
  });
});
