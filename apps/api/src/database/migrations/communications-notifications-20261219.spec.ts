import type { Db } from "mongodb";
import { applyCommunicationsNotificationsMigration } from "./communications-notifications-20261219";

describe("Communications notifications migration", () => {
  function database(existingNotification?: { options: Record<string, unknown> }) {
    const collections = new Map<string, { options: Record<string, unknown> }>();
    collections.set("tenant_outbox_events", { options: { validator: { $jsonSchema: { bsonType: "object" } }, validationLevel: "strict", validationAction: "error" } });
    if (existingNotification) collections.set("tenant_notifications", existingNotification);
    const createIndex = jest.fn().mockResolvedValue("created-index");
    const db = {
      listCollections: jest.fn(({ name }: { name: string }) => ({ next: async () => collections.get(name) ?? null })),
      createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => { collections.set(name, { options }); }),
      collection: jest.fn(() => ({ createIndex })),
    } as unknown as Db;
    return { db, collections, createIndex };
  }

  it("creates a strict tenant notification validator and recipient timeline/unread indexes", async () => {
    const fixture = database();
    await applyCommunicationsNotificationsMigration(fixture.db);
    const collection = fixture.collections.get("tenant_notifications");
    expect(collection?.options.validationLevel).toBe("strict");
    expect(collection?.options.validationAction).toBe("error");
    const validator = collection?.options.validator as { $jsonSchema?: { required?: string[]; additionalProperties?: boolean } };
    expect(validator.$jsonSchema?.required).toEqual(expect.arrayContaining([
      "_id", "tenantId", "recipientActorId", "senderActorId", "title", "body", "category", "createdAt", "readAt",
    ]));
    expect(validator.$jsonSchema?.additionalProperties).toBe(false);
    expect(fixture.createIndex).toHaveBeenNthCalledWith(1,
      { tenantId: 1, recipientActorId: 1, createdAt: -1, _id: -1 },
      { name: "ix_tenant_notifications_recipient_timeline" },
    );
    expect(fixture.createIndex).toHaveBeenNthCalledWith(2,
      { tenantId: 1, recipientActorId: 1, readAt: 1 },
      { name: "ix_tenant_notifications_recipient_unread" },
    );
  });

  it("refuses to accept a pre-existing notification collection with a different validator", async () => {
    const fixture = database({ options: { validator: { $jsonSchema: { bsonType: "string" } }, validationLevel: "strict", validationAction: "error" } });
    await expect(applyCommunicationsNotificationsMigration(fixture.db)).rejects.toThrow(/exact strict tenant notification validator/);
    expect(fixture.createIndex).not.toHaveBeenCalled();
  });
});
