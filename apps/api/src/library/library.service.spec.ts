import { ForbiddenException } from "@nestjs/common";
import { LibraryService } from "./library.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { AuthorizationService } from "../security/authorization.service";
import { AuditEventService } from "../security/audit-event.service";
import { LibraryOutboxWriter } from "./library-outbox-writer";

const input = {
  accessionNumber: "LIB-0001", title: "Distributed Systems", creators: ["A. Author"],
  materialType: "book" as const, subjects: ["Computing"], publicationYear: 2020,
};

describe("LibraryService", () => {
  function fixture(allowed = true) {
    const tenant = { isEstablished: true, tenantId: "tenant-a", actorId: "actor-a", membershipId: "member-a", roleIds: ["librarian"] } as unknown as TenantRequestContext;
    const session = {} as never;
    const cursor = { sort: jest.fn().mockReturnThis(), limit: jest.fn().mockReturnThis(), toArray: jest.fn().mockResolvedValue([]) };
    const collection = {
      findOne: jest.fn().mockResolvedValue(null),
      insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
      find: jest.fn().mockReturnValue(cursor),
    };
    const mongo = {
      tenantCollection: jest.fn().mockReturnValue(collection),
      withTenantTransaction: jest.fn(async (operation: (value: never) => Promise<unknown>) => operation(session)),
    };
    const authorization = { evaluate: jest.fn().mockResolvedValue({ outcome: "SUCCESS", allowed }) };
    const audit = { append: jest.fn().mockResolvedValue(undefined) };
    const outbox = { append: jest.fn().mockResolvedValue(undefined) };
    const service = new LibraryService(
      mongo as unknown as MongoDatabaseService, tenant,
      authorization as unknown as AuthorizationService,
      audit as unknown as AuditEventService,
      outbox as unknown as LibraryOutboxWriter,
    );
    return { service, tenant, mongo, collection, cursor, authorization, audit, outbox, session };
  }

  it("creates a record under the verified tenant and writes the outbox in the same transaction", async () => {
    const f = fixture();
    const record = await f.service.create(input);
    expect(record.tenantId).toBe("tenant-a");
    expect(record.createdBy).toBe("actor-a");
    expect(f.collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({ tenantId: "tenant-a", accessionNumber: "LIB-0001" }), { session: f.session });
    expect(f.outbox.append).toHaveBeenCalledWith(expect.objectContaining({ eventType: "library.catalog.record.created" }), f.session);
  });

  it("fails closed when the caller lacks library create permission", async () => {
    const f = fixture(false);
    await expect(f.service.create(input)).rejects.toBeInstanceOf(ForbiddenException);
    expect(f.collection.insertOne).not.toHaveBeenCalled();
    expect(f.outbox.append).not.toHaveBeenCalled();
  });

  it("lists only active records through the tenant-scoped collection", async () => {
    const f = fixture();
    await expect(f.service.list({ limit: "25", materialType: "book" })).resolves.toEqual({ items: [], limit: 25 });
    expect(f.collection.find).toHaveBeenCalledWith({ status: "active", materialType: "book" });
    expect(f.cursor.limit).toHaveBeenCalledWith(25);
  });
});
