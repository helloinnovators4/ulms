import type { Db } from "mongodb";
import { applyCommunicationsNotificationsMigration } from "./communications-notifications-20261219";

describe("Communications notifications schema migration", () => {
  it("creates a strict tenant-scoped notification collection and bounded inbox indexes", async () => {
    const collections = new Map<string, { options: Record<string, unknown> }>([
      ["tenant_outbox_events", { options: { validator: { $jsonSchema: { bsonType: "object" } }, validationLevel: "strict", validationAction: "error" } }],
    ]);
    const indexes = new Map<string, jest.Mock>();
    const db = {
      listCollections: jest.fn(({ name }: { name: string }) => ({ next: async () => collections.get(name) ?? null })),
      createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => { collections.set(name, { options }); }),
      collection: jest.fn((name: string) => {
        const createIndex = jest.fn().mockResolvedValue("index");
        indexes.set(name, createIndex);
        return { createIndex };
      }),
    } as unknown as Db;

    await applyCommunicationsNotificationsMigration(db);

    expect(collections.get("tenant_notifications")?.options).toMatchObject({ validationLevel: "strict", validationAction: "error" });
    expect(indexes.get("tenant_notifications")).toHaveBeenCalledWith(
      { tenantId: 1, recipientActorId: 1, createdAt: -1, _id: -1 },
      { name: "ix_tenant_notifications_recipient_timeline" },
    );
    expect(indexes.get("tenant_notifications")).toHaveBeenCalledWith(
      { tenantId: 1, recipientActorId: 1, readAt: 1 },
      { name: "ix_tenant_notifications_recipient_unread" },
    );
  });

  it("fails closed when the transactional outbox foundation is missing", async () => {
    const db = {
      listCollections: jest.fn(() => ({ next: async () => null })),
      createCollection: jest.fn(),
    } as unknown as Db;
    await expect(applyCommunicationsNotificationsMigration(db)).rejects.toThrow(/outbox schema migration first/i);
  });
});
