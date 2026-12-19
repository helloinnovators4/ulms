import { defineMigration } from "./define-migration";

export const academicCalendarPolicyGuardsMigration = defineMigration({
  version: "0011",
  name: "create-academic-calendar-policy-publication-guards",
  async up(database) {
    const exists = await database.listCollections(
      { name: "academic_calendar_policy_guards" },
      { nameOnly: true }
    ).hasNext();

    const validator = {
      $jsonSchema: {
        bsonType: "object",
        required: ["_id", "tenantId", "policyCode", "revision", "updatedAt"],
        properties: {
          _id: { bsonType: "string", minLength: 1, maxLength: 256 },
          tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
          policyCode: { bsonType: "string", minLength: 2, maxLength: 32, pattern: "^[A-Z0-9_-]+$" },
          revision: { bsonType: "int", minimum: 0 },
          updatedAt: { bsonType: "date" }
        },
        additionalProperties: false
      }
    };

    if (!exists) {
      await database.createCollection("academic_calendar_policy_guards", {
        validator, validationLevel: "strict", validationAction: "error"
      });
    } else {
      await database.command({
        collMod: "academic_calendar_policy_guards",
        validator, validationLevel: "strict", validationAction: "error"
      });
    }

    await database.collection("academic_calendar_policy_guards").createIndex(
      { tenantId: 1, policyCode: 1 },
      { unique: true, name: "uq_academic_calendar_policy_guard_tenant_code" }
    );
  }
});
