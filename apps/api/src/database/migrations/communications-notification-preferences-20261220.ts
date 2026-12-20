import { isDeepStrictEqual } from "node:util";
import { Db, Document, MongoServerError } from "mongodb";

export const COMMUNICATIONS_NOTIFICATION_PREFERENCES_MIGRATION_VERSION = "202612200015";

const validator: Document = {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "tenantId", "actorId", "mutedCategories", "updatedAt"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "string", minLength: 1, maxLength: 256 },
      tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
      actorId: { bsonType: "string", minLength: 1, maxLength: 256 },
      mutedCategories: {
        bsonType: "array", uniqueItems: true, maxItems: 4,
        items: { enum: ["academic", "finance", "service", "system"] },
      },
      updatedAt: { bsonType: "date" },
    },
  },
};

export async function applyCommunicationsNotificationPreferencesMigration(db: Db): Promise<void> {
  const existing = await db.listCollections({ name: "tenant_notification_preferences" }, { nameOnly: false }).next();
  if (!existing) {
    try {
      await db.createCollection("tenant_notification_preferences", {
        validator, validationLevel: "strict", validationAction: "error",
      });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
      const raced = await db.listCollections({ name: "tenant_notification_preferences" }, { nameOnly: false }).next();
      if (!raced?.options?.validator || !isDeepStrictEqual(raced.options.validator, validator) ||
        raced.options.validationLevel !== "strict" || raced.options.validationAction !== "error") throw error;
    }
  } else if (!existing.options?.validator || !isDeepStrictEqual(existing.options.validator, validator) ||
    existing.options.validationLevel !== "strict" || existing.options.validationAction !== "error") {
    throw new Error("Communications preferences migration requires the exact strict tenant preferences validator.");
  }

  await db.collection("tenant_notification_preferences").createIndex(
    { tenantId: 1, actorId: 1 },
    { name: "uq_tenant_notification_preferences_actor", unique: true },
  );
}
