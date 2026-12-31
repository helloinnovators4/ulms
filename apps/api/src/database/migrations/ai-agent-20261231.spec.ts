import { Db } from "mongodb";
import { applyAiAgentMigration } from "./ai-agent-20261231";

function fixture() {
  const collections = new Map<string, { options: Record<string, unknown> }>();
  const indexes: Array<{ collection: string; keys: Record<string, number>; options: Record<string, unknown> }> = [];
  const db = {
    listCollections: jest.fn((filter: { name: string }) => ({ next: async () => collections.get(filter.name) ?? null })),
    createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => {
      collections.set(name, { options });
      return {};
    }),
    collection: jest.fn((name: string) => ({
      createIndex: jest.fn(async (keys: Record<string, number>, options: Record<string, unknown>) => {
        indexes.push({ collection: name, keys, options });
        return options.name;
      }),
    })),
  };
  return { db: db as unknown as Db, collections, indexes };
}

describe("ULMS AI agent schema migration", () => {
  it("creates strict tenant-owned conversation, message, usage and opt-in memory collections", async () => {
    const f = fixture();
    await applyAiAgentMigration(f.db);
    expect([...f.collections.keys()].sort()).toEqual([
      "agent_conversations", "agent_memories", "agent_memory_preferences", "agent_messages", "agent_usage_records",
    ]);
    for (const collection of f.collections.values()) {
      expect(collection.options.validationLevel).toBe("strict");
      expect(collection.options.validationAction).toBe("error");
    }
    const conversationSchema = f.collections.get("agent_conversations")?.options.validator as { $jsonSchema: { required: string[]; properties: Record<string, unknown> } };
    expect(conversationSchema.$jsonSchema.required).not.toContain("productId");
    expect(conversationSchema.$jsonSchema.properties.productId).toEqual({ bsonType: "string", enum: [
      "lecturer", "curriculum", "assessment", "admissions", "matching", "essay", "career", "support", "research", "institutional",
    ] });
    expect(f.indexes.some(index => index.options.name === "ttl_agent_memory_expiry")).toBe(true);
    expect(f.indexes.some(index => index.options.name === "uq_agent_memory_preference_owner")).toBe(true);
  });

  it("fails closed when an existing AI collection has an unexpected validator", async () => {
    const f = fixture();
    f.collections.set("agent_conversations", { options: { validator: { $jsonSchema: { bsonType: "object" } }, validationLevel: "strict", validationAction: "error" } });
    await expect(applyAiAgentMigration(f.db)).rejects.toThrow("requires its exact strict tenant schema");
  });
});
