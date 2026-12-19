import { isDeepStrictEqual } from "node:util";
import { Db, Document, MongoServerError } from "mongodb";

export const COMMUNICATIONS_NOTIFICATIONS_MIGRATION_VERSION = "202612190014";

const notificationValidator: Document = {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "tenantId", "recipientActorId", "senderActorId", "title", "body", "category", "createdAt", "readAt"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "string", pattern: "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$" },
      tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
      recipientActorId: { bsonType: "string", minLength: 1, maxLength: 256 },
      senderActorId: { bsonType: "string", minLength: 1, maxLength: 256 },
      title: { bsonType: "string", minLength: 1, maxLength: 160 },
      body: { bsonType: "string", minLength: 1, maxLength: 4000 },
      category: { enum: ["academic", "finance", "service", "system"] },
      createdAt: { bsonType: "date" },
      readAt: { bsonType: ["date", "null"] },
    },
  },
};

export async function applyCommunicationsNotificationsMigration(db: Db): Promise<void> {
  const existing = await db.listCollections({ name: "tenant_notifications" }, { nameOnly: false }).next();
  if (!existing) {
    try {
      await db.createCollection("tenant_notifications", { validator: notificationValidator, validationLevel: "strict", validationAction: "error" });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
      const raced = await db.listCollections({ name: "tenant_notifications" }, { nameOnly: false }).next();
      if (!raced?.options?.validator || !isDeepStrictEqual(raced.options.validator, notificationValidator)) throw error;
    }
  } else if (!existing.options?.validator || !isDeepStrictEqual(existing.options.validator, notificationValidator) ||
    existing.options.validationLevel !== "strict" || existing.options.validationAction !== "error") {
    throw new Error("Communications migration requires the exact strict tenant notification validator.");
  }

  const outbox = await db.listCollections({ name: "tenant_outbox_events" }, { nameOnly: false }).next();
  if (!outbox?.options?.validator || outbox.options.validationLevel !== "strict" || outbox.options.validationAction !== "error") {
    throw new Error("Communications migration requires the strict tenant outbox schema migration first.");
  }
  const notifications = db.collection("tenant_notifications");
  await notifications.createIndex(
    { tenantId: 1, recipientActorId: 1, createdAt: -1, _id: -1 },
    { name: "ix_tenant_notifications_recipient_timeline" },
  );
  await notifications.createIndex(
    { tenantId: 1, recipientActorId: 1, readAt: 1 },
    { name: "ix_tenant_notifications_recipient_unread" },
  );
}
