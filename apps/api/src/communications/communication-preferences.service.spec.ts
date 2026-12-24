import { BadRequestException, ConflictException } from "@nestjs/common";
import { CommunicationPreferencesService } from "./communication-preferences.service";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuditEventService } from "../security/audit-event.service";
import { NotificationsOutboxWriter } from "./notifications-outbox-writer";

const session = {};
describe("CommunicationPreferencesService", () => {
  const tenant = { isEstablished: true, tenantId: "tenant-1", actorId: "actor-1" } as unknown as TenantRequestContext;
  let collection: { findOne: jest.Mock; insertOne: jest.Mock; updateOne: jest.Mock };
  let mongo: { tenantCollection: jest.Mock; withTenantTransaction: jest.Mock };
  let audit: { append: jest.Mock };
  let outbox: { append: jest.Mock };
  let service: CommunicationPreferencesService;

  beforeEach(() => {
    collection = {
      findOne: jest.fn().mockResolvedValue(null),
      insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
      updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
    };
    mongo = {
      tenantCollection: jest.fn(() => collection),
      withTenantTransaction: jest.fn(async (operation: (value: unknown) => Promise<unknown>) => operation(session)),
    };
    audit = { append: jest.fn().mockResolvedValue({ eventId: "audit-1" }) };
    outbox = { append: jest.fn().mockResolvedValue(undefined) };
    service = new CommunicationPreferencesService(
      mongo as unknown as MongoDatabaseService, tenant,
      audit as unknown as AuditEventService, outbox as unknown as NotificationsOutboxWriter,
    );
  });

  it("returns safe defaults without creating a preference record", async () => {
    await expect(service.getMine()).resolves.toMatchObject({
      version: 0, inApp: { academic: true, finance: true, service: true, system: true }, updatedAt: null,
    });
    expect(collection.insertOne).not.toHaveBeenCalled();
  });

  it("rejects attempts to disable mandatory system notices", async () => {
    await expect(service.updateMine({
      expectedVersion: 0,
      inApp: { academic: false, finance: true, service: true, system: false },
    })).rejects.toThrow(BadRequestException);
    expect(mongo.withTenantTransaction).not.toHaveBeenCalled();
  });

  it("persists a complete preference matrix with audit and outbox in one transaction", async () => {
    await expect(service.updateMine({
      expectedVersion: 0,
      inApp: { academic: false, finance: true, service: false, system: true },
    })).resolves.toMatchObject({ version: 1, inApp: { academic: false, finance: true, service: false, system: true } });
    expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({
      tenantId: "tenant-1", actorId: "actor-1", version: 1,
      inApp: { academic: false, finance: true, service: false, system: true },
    }), { session });
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: "communications.preference.updated", resourceId: "actor-1", outcome: "SUCCESS",
    }), session);
    expect(outbox.append).toHaveBeenCalledWith(expect.objectContaining({
      eventType: "communications.notification.preference.updated",
    }), session);
  });

  it("rejects stale optimistic-concurrency versions", async () => {
    collection.findOne.mockResolvedValue({
      _id: "preference-1", tenantId: "tenant-1", actorId: "actor-1", version: 2,
      inApp: { academic: true, finance: true, service: true, system: true }, updatedAt: new Date(),
    });
    await expect(service.updateMine({
      expectedVersion: 1,
      inApp: { academic: false, finance: true, service: true, system: true },
    })).rejects.toThrow(ConflictException);
    expect(collection.updateOne).not.toHaveBeenCalled();
    expect(collection.insertOne).not.toHaveBeenCalled();
  });
});


  it("rejects hidden, inherited, symbol and accessor-backed preference fields without invoking getters", async () => {
    const valid = { expectedVersion: 0, inApp: { academic: false, finance: true, service: false, system: true } };
    await expect(service.updateMine(Object.assign(Object.create({ tenantId: "tenant-other" }), valid))).rejects.toThrow(BadRequestException);
    await expect(service.updateMine({ ...valid, [Symbol("hidden")]: true } as never)).rejects.toThrow(BadRequestException);
    const hidden = { ...valid };
    Object.defineProperty(hidden, "expectedVersion", { value: 0, enumerable: false });
    await expect(service.updateMine(hidden)).rejects.toThrow(BadRequestException);
    let invoked = false;
    const accessor = { ...valid };
    Object.defineProperty(accessor, "inApp", { enumerable: true, get() { invoked = true; return valid.inApp; } });
    await expect(service.updateMine(accessor)).rejects.toThrow(BadRequestException);
    expect(invoked).toBe(false);
    const matrix = { ...valid.inApp };
    Object.defineProperty(matrix, "academic", { enumerable: true, get() { invoked = true; return false; } });
    await expect(service.updateMine({ expectedVersion: 0, inApp: matrix })).rejects.toThrow(BadRequestException);
    expect(invoked).toBe(false);
    expect(mongo.withTenantTransaction).not.toHaveBeenCalled();
  });

  it("fails closed on hostile preference proxy reflection and validates copied snapshots", async () => {
    const hostile = new Proxy({ expectedVersion: 0, inApp: { academic: true, finance: true, service: true, system: true } },
      { ownKeys() { throw new Error("reflection blocked"); } });
    await expect(service.updateMine(hostile)).rejects.toThrow(BadRequestException);
    const safeProxy = new Proxy({ expectedVersion: 0, inApp: { academic: false, finance: true, service: true, system: true } }, {
      get(target, property, receiver) {
        if (property === "expectedVersion") throw new Error("caller getter must not run");
        return Reflect.get(target, property, receiver);
      },
    });
    await expect(service.updateMine(safeProxy)).resolves.toMatchObject({ version: 1, inApp: { academic: false } });
  });
