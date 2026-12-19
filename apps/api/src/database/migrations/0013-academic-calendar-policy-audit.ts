import { defineMigration } from "./define-migration";

export const academicCalendarPolicyAuditMigration = defineMigration({
  version: "0013",
  name: "create-append-only-academic-calendar-policy-audit",
  async up(database) {
    const exists = await database.listCollections(
      { name: "academic_calendar_policy_audit" },
      { nameOnly: true }
    ).hasNext();

    const validator = {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "_id", "tenantId", "policyId", "policyCode", "version",
          "action", "actorId", "occurredAt"
        ],
        properties: {
          _id: { bsonType: "string", minLength: 1, maxLength: 128 },
          tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
          policyId: { bsonType: "string", minLength: 1, maxLength: 128 },
          policyCode: { bsonType: "string", minLength: 2, maxLength: 32, pattern: "^[A-Z0-9_-]+$" },
          version: { bsonType: "int", minimum: 1 },
          action: { enum: ["draft-created", "draft-updated", "published"] },
          actorId: { bsonType: "string", minLength: 1, maxLength: 128 },
          occurredAt: { bsonType: "date" },
          previousUpdatedAt: { bsonType: "date" },
          resultingUpdatedAt: { bsonType: "date" }
        },
        additionalProperties: false
      }
    };

    if (!exists) {
      await database.createCollection("academic_calendar_policy_audit", {
        validator,
        validationLevel: "strict",
        validationAction: "error"
      });
    } else {
      await database.command({
        collMod: "academic_calendar_policy_audit",
        validator,
        validationLevel: "strict",
        validationAction: "error"
      });
    }

    await database.collection("academic_calendar_policy_audit").createIndex(
      { tenantId: 1, policyId: 1, occurredAt: -1 },
      { name: "ix_academic_calendar_policy_audit_history" }
    );
    await database.collection("academic_calendar_policy_audit").createIndex(
      { tenantId: 1, policyCode: 1, version: 1, action: 1 },
      { name: "ix_academic_calendar_policy_audit_version_action" }
    );
  }
});
