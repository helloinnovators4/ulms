import { defineMigration } from "./define-migration";

export const academicCalendarTermCancellationMigration = defineMigration({
  version: "0015",
  name: "support-audited-academic-term-cancellation-and-dependencies",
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
                  status: { enum: ["scheduled", "active", "completed", "cancelled"] }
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
      },
      validationLevel: "strict",
      validationAction: "error"
    });

    await database.command({
      collMod: "academic_calendar_revisions",
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["_id", "tenantId", "calendarId", "calendarUpdatedAt", "action", "recordedAt", "recordedBy", "snapshot"],
          oneOf: [
            { properties: { action: { enum: ["created", "metadata-updated", "terms-updated", "published", "term-activated", "term-completed", "archived", "reopened"] } } },
            { properties: { action: { enum: ["term-cancelled"] }, reason: { bsonType: "string", minLength: 10, maxLength: 500 } }, required: ["reason"] }
          ],
          properties: {
            _id: { bsonType: "string", minLength: 1, maxLength: 128 },
            tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
            calendarId: { bsonType: "string", minLength: 1, maxLength: 128 },
            calendarUpdatedAt: { bsonType: "date" },
            action: { enum: ["created", "metadata-updated", "terms-updated", "published", "term-activated", "term-completed", "archived", "reopened", "term-cancelled"] },
            reason: { bsonType: "string", minLength: 10, maxLength: 500 },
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

    const exists = await database.listCollections(
      { name: "academic_term_dependencies" },
      { nameOnly: true }
    ).hasNext();
    const dependencyValidator = {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "_id", "tenantId", "calendarId", "termCode", "dependencyType",
          "dependencyId", "status", "createdBy", "createdAt"
        ],
        properties: {
          _id: { bsonType: "string", minLength: 1, maxLength: 128 },
          tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
          calendarId: { bsonType: "string", minLength: 1, maxLength: 128 },
          termCode: { bsonType: "string", minLength: 1, maxLength: 24 },
          dependencyType: { enum: ["timetable", "course-offering", "enrolment", "attendance", "assessment", "finance"] },
          dependencyId: { bsonType: "string", minLength: 1, maxLength: 128 },
          status: { enum: ["active", "released"] },
          createdBy: { bsonType: "string", minLength: 1, maxLength: 128 },
          createdAt: { bsonType: "date" },
          releasedBy: { bsonType: "string", minLength: 1, maxLength: 128 },
          releasedAt: { bsonType: "date" }
        },
        additionalProperties: false
      }
    };
    if (!exists) {
      await database.createCollection("academic_term_dependencies", {
        validator: dependencyValidator,
        validationLevel: "strict",
        validationAction: "error"
      });
    } else {
      await database.command({
        collMod: "academic_term_dependencies",
        validator: dependencyValidator,
        validationLevel: "strict",
        validationAction: "error"
      });
    }

    const guardExists = await database.listCollections(
      { name: "academic_term_dependency_guards" },
      { nameOnly: true }
    ).hasNext();
    const guardValidator = {
      $jsonSchema: {
        bsonType: "object",
        required: ["_id", "tenantId", "calendarId", "termCode", "revision", "updatedAt"],
        properties: {
          _id: { bsonType: "string", minLength: 1, maxLength: 256 },
          tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
          calendarId: { bsonType: "string", minLength: 1, maxLength: 128 },
          termCode: { bsonType: "string", minLength: 1, maxLength: 24 },
          revision: { bsonType: "int", minimum: 0 },
          updatedAt: { bsonType: "date" }
        },
        additionalProperties: false
      }
    };
    if (!guardExists) {
      await database.createCollection("academic_term_dependency_guards", {
        validator: guardValidator,
        validationLevel: "strict",
        validationAction: "error"
      });
    } else {
      await database.command({
        collMod: "academic_term_dependency_guards",
        validator: guardValidator,
        validationLevel: "strict",
        validationAction: "error"
      });
    }
    await database.collection("academic_term_dependency_guards").createIndex(
      { tenantId: 1, calendarId: 1, termCode: 1 },
      { unique: true, name: "uq_academic_term_dependency_guard" }
    );

    const dependencies = database.collection("academic_term_dependencies");
    await dependencies.createIndex(
      { tenantId: 1, calendarId: 1, termCode: 1, dependencyType: 1, dependencyId: 1 },
      { unique: true, name: "uq_academic_term_dependency_identity" }
    );
    await dependencies.createIndex(
      { tenantId: 1, calendarId: 1, termCode: 1, status: 1 },
      { name: "ix_academic_term_dependency_guard" }
    );
  }
});
