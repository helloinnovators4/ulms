import { defineMigration } from "./define-migration";

export const academicCalendarPolicyRetirementAuditMigration = defineMigration({
  version: "0014",
  name: "allow-policy-retirement-audit-evidence",
  async up(database) {
    await database.command({
      collMod: "academic_calendar_policy_audit",
      validator: {
        $jsonSchema: {
          bsonType: "object",
          oneOf: [
            { properties: { action: { enum: ["draft-created", "draft-updated", "published"] } } },
            { properties: { action: { enum: ["retired"] }, reason: { bsonType: "string", minLength: 10, maxLength: 500 } }, required: ["reason"] }
          ],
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
            action: { enum: ["draft-created", "draft-updated", "published", "retired"] },
            actorId: { bsonType: "string", minLength: 1, maxLength: 128 },
            occurredAt: { bsonType: "date" },
            previousUpdatedAt: { bsonType: "date" },
            resultingUpdatedAt: { bsonType: "date" },
            reason: { bsonType: "string", minLength: 10, maxLength: 500 }
          },
          additionalProperties: false
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
  }
});
