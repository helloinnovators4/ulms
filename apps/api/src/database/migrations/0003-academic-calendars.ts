import { defineMigration } from "./define-migration";

export const academicCalendarsMigration = defineMigration({
  version: "0003",
  name: "create-academic-calendars",
  async up(database) {
    const exists = await database.listCollections(
      { name: "academic_calendars" },
      { nameOnly: true }
    ).hasNext();

    if (!exists) {
      await database.createCollection("academic_calendars", {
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
                bsonType: "array",
                maxItems: 16,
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
    }

    const calendars = database.collection("academic_calendars");
    await calendars.createIndex(
      { tenantId: 1, academicYearCode: 1 },
      { unique: true, name: "uq_academic_calendar_tenant_year" }
    );
    await calendars.createIndex(
      { tenantId: 1, status: 1, startDate: 1 },
      { name: "ix_academic_calendar_tenant_status_start" }
    );
  }
});
