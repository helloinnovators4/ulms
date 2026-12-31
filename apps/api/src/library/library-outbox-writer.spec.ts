import { LibraryOutboxWriter } from "./library-outbox-writer";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { AuditEventService } from "../security/audit-event.service";

describe("LibraryOutboxWriter", () => {
  function fixture() {
    const tenant = { isEstablished: true, tenantId: "tenant-a" } as unknown as TenantRequestContext;
    const session = {} as never;
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const collection = { insertOne };
    const mongo = { tenantCollection: jest.fn().mockReturnValue(collection) };
    const audit = { append: jest.fn().mockResolvedValue(undefined) };
    const writer = new LibraryOutboxWriter(
      mongo as unknown as MongoDatabaseService,
      tenant,
      audit as unknown as AuditEventService,
    );
    return { writer, tenant, session, mongo, insertOne, audit };
  }

  it("writes the library event and audit evidence with the caller transaction session", async () => {
    const f = fixture();
    await f.writer.append({
      eventType: "library.catalog.record.created",
      schemaVersion: 1,
      aggregateType: "library-catalog-record",
      aggregateId: "record-1",
      payload: { recordId: "record-1", accessionNumber: "LIB-0001", materialType: "book" },
    }, f.session);
    expect(f.mongo.tenantCollection).toHaveBeenCalledWith("tenant_outbox_events", f.tenant);
    expect(f.insertOne).toHaveBeenCalledWith(expect.objectContaining({
      tenantId: "tenant-a",
      eventType: "library.catalog.record.created",
      aggregateType: "library-catalog-record",
      aggregateId: "record-1",
      status: "PENDING",
    }), { session: f.session });
    expect(f.audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: "library.catalog.record.created",
      resourceType: "library-catalog-record",
      resourceId: "record-1",
      outcome: "SUCCESS",
    }), f.session);
  });

  it("rejects missing sessions and unsupported event types", async () => {
    const f = fixture();
    const event = {
      eventType: "library.catalog.record.created",
      schemaVersion: 1 as const,
      aggregateType: "library-catalog-record",
      aggregateId: "record-1",
      payload: { recordId: "record-1", accessionNumber: "LIB-0001", materialType: "book" },
    };
    await expect(f.writer.append(event, undefined as never)).rejects.toThrow("transaction session");
    await expect(f.writer.append({ ...event, eventType: "communications.notification.sent" }, f.session)).rejects.toThrow("Invalid library outbox event");
    expect(f.insertOne).not.toHaveBeenCalled();
  });
});
