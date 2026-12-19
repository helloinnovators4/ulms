import { defineMigration } from "./define-migration";

export const academicCalendarPolicyPinningMigration = defineMigration({
  version: "0012",
  name: "support-immutable-academic-calendar-policy-pins",
  async up(database) {
    const validator = {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "_id", "tenantId", "academicYearCode", "name", "timezone",
          "startDate", "endDate", "status", "terms", "createdBy",
          "updatedBy", "createdAt", "updatedAt"
        ],
        properties: {
          _id: { bsonType: "string" },
          tenantId: { bsonType: "string", minLength: 1 },
          academicYearCode: { bsonType: "string", minLength: 2, maxLength: 32 },
          name: { bsonType: "string", minLength: 2, maxLength: 120 },
          timezone: { bsonType: "string", minLength: 1, maxLength: 100 },
          startDate: { bsonType: "date" },
          endDate: { bsonType: "date" },
          status: { enum: ["draft", "published", "archived"] },
          terms: {
            bsonType: "array", maxItems: 16,
            items: {
              bsonType: "object",
              required: ["code", "name", "startDate", "endDate", "status"],
              properties: {
                code: { bsonType: "string", minLength: 1, maxLength: 24 },
                name: { bsonType: "string", minLength: 2, maxLength: 100 },
                startDate: { bsonType: "date" },
                endDate: { bsonType: "date" },
                status: { enum: ["scheduled", "active", "completed"] }
              }
            }
          },
          policyRef: {
            bsonType: "object",
            required: ["policyId", "policyCode", "version"],
            properties: {
              policyId: { bsonType: "string", minLength: 1, maxLength: 128 },
              policyCode: { bsonType: "string", minLength: 2, maxLength: 32, pattern: "^[A-Z0-9_-]+$" },
              version: { bsonType: "int", minimum: 1 }
            },
            additionalProperties: false
          },
          createdBy: { bsonType: "string" },
          updatedBy: { bsonType: "string" },
          createdAt: { bsonType: "date" },
          updatedAt: { bsonType: "date" },
          publishedAt: { bsonType: "date" }
        }
      }
    };
    await database.command({
      collMod: "academic_calendars",
      validator,
      validationLevel: "strict",
      validationAction: "error"
    });
    await database.command({
      collMod: "academic_calendar_revisions",
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["_id", "tenantId", "calendarId", "calendarUpdatedAt", "action", "recordedAt", "recordedBy", "snapshot"],
          properties: {
            _id: { bsonType: "string", minLength: 1, maxLength: 128 },
            tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
            calendarId: { bsonType: "string", minLength: 1, maxLength: 128 },
            calendarUpdatedAt: { bsonType: "date" },
            action: { enum: ["created", "metadata-updated", "terms-updated", "published", "term-activated", "term-completed", "archived", "reopened"] },
            recordedAt: { bsonType: "date" },
            recordedBy: { bsonType: "string", minLength: 1, maxLength: 128 },
            snapshot: {
              bsonType: "object",
              required: ["_id", "tenantId", "academicYearCode", "name", "timezone", "startDate", "endDate", "status", "terms", "createdBy", "updatedBy", "createdAt", "updatedAt"],
              properties: {
                _id: { bsonType: "string" },
                tenantId: { bsonType: "string", minLength: 1 },
                academicYearCode: { bsonType: "string", minLength: 2, maxLength: 32 },
                name: { bsonType: "string", minLength: 2, maxLength: 120 },
                timezone: { bsonType: "string", minLength: 1, maxLength: 100 },
                startDate: { bsonType: "date" },
                endDate: { bsonType: "date" },
                status: { enum: ["draft", "published", "archived"] },
                terms: { bsonType: "array", maxItems: 16 },
                policyRef: {
                  bsonType: "object",
                  required: ["policyId", "policyCode", "version"],
                  properties: {
                    policyId: { bsonType: "string", minLength: 1, maxLength: 128 },
                    policyCode: { bsonType: "string", minLength: 2, maxLength: 32, pattern: "^[A-Z0-9_-]+$" },
                    version: { bsonType: "int", minimum: 1 }
                  },
                  additionalProperties: false
                },
                createdBy: { bsonType: "string" },
                updatedBy: { bsonType: "string" },
                createdAt: { bsonType: "date" },
                updatedAt: { bsonType: "date" },
                publishedAt: { bsonType: "date" }
              }
            }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
    await database.collection("academic_calendars").createIndex(
      { tenantId: 1, "policyRef.policyId": 1, status: 1 },
      { name: "ix_academic_calendar_pinned_policy" }
    );
  }
});
