import { isDeepStrictEqual } from "node:util";
import { Db, Document, MongoServerError } from "mongodb";

export const AI_AGENT_MIGRATION_VERSION = "202612310002";

const products = ["lecturer", "curriculum", "assessment", "admissions", "matching", "essay", "career", "support", "research", "institutional"];
const validators: Record<string, Document> = {
  ulms_ai_conversations: { $jsonSchema: { bsonType: "object", required: ["_id", "tenantId", "ownerId", "title", "status", "messageCount", "createdAt", "updatedAt"], additionalProperties: false, properties: {
    _id: { bsonType: "string", minLength: 36, maxLength: 36 }, tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
    ownerId: { bsonType: "string", minLength: 1, maxLength: 256 }, title: { bsonType: "string", minLength: 1, maxLength: 120 },
    productId: { bsonType: "string", enum: products }, status: { enum: ["active", "archived"] },
    messageCount: { bsonType: "int", minimum: 0 }, createdAt: { bsonType: "date" }, updatedAt: { bsonType: "date" },
  } } },
  ulms_ai_messages: { $jsonSchema: { bsonType: "object", required: ["_id", "tenantId", "conversationId", "ownerId", "role", "content", "status", "createdAt"], additionalProperties: false, properties: {
    _id: { bsonType: "string", minLength: 36, maxLength: 36 }, tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
    conversationId: { bsonType: "string", minLength: 36, maxLength: 36 }, ownerId: { bsonType: "string", minLength: 1, maxLength: 256 },
    role: { enum: ["user", "assistant"] }, content: { bsonType: "string", minLength: 1, maxLength: 16000 },
    status: { enum: ["received", "processing", "completed", "failed", "cancelled"] }, createdAt: { bsonType: "date" },
  } } },
  ulms_ai_usage_records: { $jsonSchema: { bsonType: "object", required: ["_id", "tenantId", "ownerId", "provider", "model", "round", "createdAt"], additionalProperties: false, properties: {
    _id: { bsonType: "string", minLength: 36, maxLength: 36 }, tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
    ownerId: { bsonType: "string", minLength: 1, maxLength: 256 }, provider: { enum: ["openai-compatible"] },
    model: { bsonType: "string", minLength: 1, maxLength: 256 }, round: { bsonType: ["int", "long"], minimum: 0, maximum: 4 }, inputTokens: { bsonType: ["int", "long"], minimum: 0, maximum: 1000000000 },
    outputTokens: { bsonType: ["int", "long"], minimum: 0, maximum: 1000000000 }, totalTokens: { bsonType: ["int", "long"], minimum: 0, maximum: 1000000000 },
    createdAt: { bsonType: "date" },
  } } },
  ulms_ai_memory_preferences: { $jsonSchema: { bsonType: "object", required: ["_id", "tenantId", "ownerId", "enabled", "updatedAt"], additionalProperties: false, properties: {
    _id: { bsonType: "string", minLength: 36, maxLength: 36 }, tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
    ownerId: { bsonType: "string", minLength: 1, maxLength: 256 }, enabled: { bsonType: "bool" }, updatedAt: { bsonType: "date" },
  } } },
  ulms_ai_memories: { $jsonSchema: { bsonType: "object", required: ["_id", "tenantId", "ownerId", "content", "category", "createdAt", "expiresAt"], additionalProperties: false, properties: {
    _id: { bsonType: "string", minLength: 36, maxLength: 36 }, tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
    ownerId: { bsonType: "string", minLength: 1, maxLength: 256 }, content: { bsonType: "string", minLength: 1, maxLength: 1000 },
    category: { enum: ["preference", "profile", "project", "other"] }, createdAt: { bsonType: "date" }, expiresAt: { bsonType: "date" },
  } } },
};

export async function applyAiAgentMigration(db: Db): Promise<void> {
  for (const [name, validator] of Object.entries(validators)) {
    const existing = await db.listCollections({ name }, { nameOnly: false }).next();
    if (!existing) {
      try { await db.createCollection(name, { validator, validationLevel: "strict", validationAction: "error" }); }
      catch (error) {
        if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
        const raced = await db.listCollections({ name }, { nameOnly: false }).next();
        if (!raced?.options?.validator || !isDeepStrictEqual(raced.options.validator, validator)) throw error;
      }
    } else if (!existing.options?.validator || !isDeepStrictEqual(existing.options.validator, validator) ||
      existing.options.validationLevel !== "strict" || existing.options.validationAction !== "error") {
      throw new Error("AI agent collection " + name + " requires its exact strict tenant schema.");
    }
  }
  await db.collection("ulms_ai_conversations").createIndex({ tenantId: 1, ownerId: 1, productId: 1, updatedAt: -1, _id: -1 }, { name: "ix_ulms_ai_conversations_product_timeline" });
  await db.collection("ulms_ai_messages").createIndex({ tenantId: 1, conversationId: 1, ownerId: 1, createdAt: 1, _id: 1 }, { name: "ix_ulms_ai_messages_conversation_timeline" });
  await db.collection("ulms_ai_usage_records").createIndex({ tenantId: 1, ownerId: 1, createdAt: -1 }, { name: "ix_agent_usage_owner_timeline" });
  await db.collection("ulms_ai_memory_preferences").createIndex({ tenantId: 1, ownerId: 1 }, { name: "uq_agent_memory_preference_owner", unique: true });
  await db.collection("ulms_ai_memories").createIndex({ tenantId: 1, ownerId: 1, createdAt: -1 }, { name: "ix_agent_memory_owner_timeline" });
  await db.collection("ulms_ai_memories").createIndex({ expiresAt: 1 }, { name: "ttl_agent_memory_expiry", expireAfterSeconds: 0 });
}
