import { isDeepStrictEqual } from "node:util";
import { Db, Document, MongoServerError } from "mongodb";

export const COMMUNICATIONS_PREFERENCES_MIGRATION_VERSION = "202612240001";

const preferenceValidator: Document = {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "tenantId", "actorId", "version", "inApp", "updatedAt"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "string", pattern: "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$" },
      tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
      actorId: { bsonType: "string", minLength: 1, maxLength: 256 },
      version: { bsonType: "int", minimum: 1 },
      inApp: {
        bsonType: "object", required: ["academic", "finance", "service", "system"],
        additionalProperties: false,
        properties: {
          academic: { bsonType: "bool" }, finance: { bsonType: "bool" },
          service: { bsonType: "bool" }, system: { enum: [true] },
        },
      },
      updatedAt: { bsonType: "date" },
    },
  },
};

export async function applyCommunicationsPreferencesMigration(db: Db): Promise<void> {
  const existing = await db.listCollections({ name: "tenant_communication_preferences" }, { nameOnly: false }).next();
  if (!existing) {
    try {
      await db.createCollection("tenant_communication_preferences", {
        validator: preferenceValidator, validationLevel: "strict", validationAction: "error",
      });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
      const raced = await db.listCollections({ name: "tenant_communication_preferences" }, { nameOnly: false }).next();
      if (!raced?.options?.validator || !JSON.stringify(raced.options.validator) === JSON.stringify(preferenceValidator)) throw error;
    }
  } else if (!existing.options?.validator || !isDeepStrictEqual(existing.options.validator, preferenceValidator) ||
    existing.options.validationLevel !== "strict" || existing.options.validationAction !== "error") {
    throw new Error("Communications preferences migration requires the exact strict tenant preference validator.");
  }
  await db.collection("tenant_communication_preferences").createIndex(
    { tenantId: 1, actorId: 1 },
    { name: "uq_tenant_communication_preferences_actor", unique: true },
  );
}
