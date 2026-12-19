import { defineMigration } from "./define-migration";

const termSchema = {
  bsonType: "object",
  required: ["code", "name", "startDate", "endDate", "status"],
  properties: {
    code: { bsonType: "string", minLength: 1, maxLength: 24 },
    name: { bsonType: "string", minLength: 2, maxLength: 100 },
    startDate: { bsonType: "date" },
    endDate: { bsonType: "date" },
    status: { enum: ["scheduled", "active", "completed", "cancelled"] },
    registrationStartDate: { bsonType: "date" },
    registrationEndDate: { bsonType: "date" },
    examinationStartDate: { bsonType: "date" },
    examinationEndDate: { bsonType: "date" }
  }
};

const policyRefSchema = {
  bsonType: "object",
  required: ["policyId", "policyCode", "version"],
  properties: {
    policyId: { bsonType: "string", minLength: 1, maxLength: 128 },
    policyCode: { bsonType: "string", minLength: 2, maxLength: 32, pattern: "^[A-Z0-9_-]+$" },
    version: { bsonType: "int", minimum: 1 }
  },
  additionalProperties: false
};

export const academicCalendarTermPolicyWindowsMigration = defineMigration({
  version: "0017",
  name: "support-policy-governed-registration-examination-windows-and-holidays",
  async up(database) {
    await database.command({
      collMod: "academic_calendars",
      validator: {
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
            terms: { bsonType: "array", maxItems: 16, items: termSchema },
            policyRef: policyRefSchema,
            createdBy: { bsonType: "string" },
            updatedBy: { bsonType: "string" },
            createdAt: { bsonType: "date" },
            updatedAt: { bsonType: "date" },
            publishedAt: { bsonType: "date" }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });

    await database.command({
      collMod: "academic_calendar_revisions",
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: [
            "_id", "tenantId", "calendarId", "calendarUpdatedAt",
            "action", "recordedAt", "recordedBy", "snapshot"
          ],
          oneOf: [
            {
              properties: {
                action: {
                  enum: [
                    "created", "metadata-updated", "terms-updated", "published",
                    "term-activated", "term-completed", "archived", "reopened"
                  ]
                }
              }
            },
            {
              properties: {
                action: { enum: ["term-cancelled"] },
                reason: { bsonType: "string", minLength: 10, maxLength: 500 }
              },
              required: ["reason"]
            },
            {
              properties: {
                action: { enum: ["revision-restored"] },
                reason: { bsonType: "string", minLength: 10, maxLength: 500 }
              },
              required: ["reason"]
            }
          ],
          properties: {
            _id: { bsonType: "string", minLength: 1, maxLength: 128 },
            tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
            calendarId: { bsonType: "string", minLength: 1, maxLength: 128 },
            calendarUpdatedAt: { bsonType: "date" },
            action: {
              enum: [
                "created", "metadata-updated", "terms-updated", "published",
                "term-activated", "term-completed", "archived", "reopened",
                "term-cancelled", "revision-restored"
              ]
            },
            reason: { bsonType: "string", minLength: 10, maxLength: 500 },
            recordedAt: { bsonType: "date" },
            recordedBy: { bsonType: "string", minLength: 1, maxLength: 128 },
            snapshot: {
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
                terms: { bsonType: "array", maxItems: 16, items: termSchema },
                policyRef: policyRefSchema,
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
  }
});
