import { defineMigration } from "./define-migration";

export const academicCalendarRevisionsMigration = defineMigration({
  version: "0009",
  name: "create-academic-calendar-revisions",
  async up(database) {
    const exists = await database.listCollections(
      { name: "academic_calendar_revisions" },
      { nameOnly: true }
    ).hasNext();

    const validator = {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "_id", "tenantId", "calendarId", "calendarUpdatedAt",
          "action", "recordedAt", "recordedBy", "snapshot"
        ],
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
              terms: { bsonType: "array", maxItems: 16 },
              createdBy: { bsonType: "string" },
              updatedBy: { bsonType: "string" },
              createdAt: { bsonType: "date" },
              updatedAt: { bsonType: "date" },
              publishedAt: { bsonType: "date" }
            }
          }
        }
      }
    };

    if (!exists) {
      await database.createCollection("academic_calendar_revisions", {
        validator,
        validationLevel: "strict",
        validationAction: "error"
      });
    } else {
      await database.command({
        collMod: "academic_calendar_revisions",
        validator,
        validationLevel: "strict",
        validationAction: "error"
      });
    }

    const revisions = database.collection("academic_calendar_revisions");
    await revisions.createIndex(
      { tenantId: 1, calendarId: 1, calendarUpdatedAt: 1 },
      { unique: true, name: "uq_academic_calendar_revision_version" }
    );
    await revisions.createIndex(
      { tenantId: 1, calendarId: 1, recordedAt: -1 },
      { name: "ix_academic_calendar_revision_history" }
    );
  }
});
