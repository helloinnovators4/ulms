import type { Db } from "mongodb";
import { applyCommunicationsNotificationPreferencesMigration } from "./communications-notification-preferences-20261220";

describe("Communications notification preferences migration", () => {
  function database(existing?: { options: Record<string, unknown> }) {
    const collections = new Map<string, { options: Record<string, unknown> }>();
    if (existing) collections.set("tenant_notification_preferences", existing);
    const createIndex = jest.fn().mockResolvedValue("created-index");
    const db = {
      listCollections: jest.fn(({ name }: { name: string }) => ({ next: async () => collections.get(name) ?? null })),
      createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => { collections.set(name, { options }); }),
      collection: jest.fn(() => ({ createIndex })),
    } as unknown as Db;
    return { db, collections, createIndex };
  }

  it("creates a strict schema and unique tenant/actor preference index", async () => {
    const fixture = database();
    await applyCommunicationsNotificationPreferencesMigration(fixture.db);
    const stored = fixture.collections.get("tenant_notification_preferences");
    expect(stored?.options.validationLevel).toBe("strict");
    expect(stored?.options.validationAction).toBe("error");
    const schema = stored?.options.validator as { $jsonSchema?: { required?: string[]; additionalProperties?: boolean } };
    expect(schema.$jsonSchema?.required).toEqual(expect.arrayContaining(["tenantId", "actorId", "mutedCategories", "updatedAt"]));
    expect(schema.$jsonSchema?.additionalProperties).toBe(false);
    expect(fixture.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, actorId: 1 },
      { name: "uq_tenant_notification_preferences_actor", unique: true },
    );
  });

  it("rejects a pre-existing collection with a different validator", async () => {
    const fixture = database({ options: { validator: { $jsonSchema: { bsonType: "string" } }, validationLevel: "strict", validationAction: "error" } });
    await expect(applyCommunicationsNotificationPreferencesMigration(fixture.db)).rejects.toThrow(/exact strict tenant preferences validator/);
    expect(fixture.createIndex).not.toHaveBeenCalled();
  });
});
