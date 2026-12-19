import { defineMigration } from "./define-migration";

export const academicCalendarPoliciesMigration = defineMigration({
  version: "0010",
  name: "create-effective-dated-academic-calendar-policies",
  async up(database) {
    const exists = await database.listCollections(
      { name: "academic_calendar_policies" },
      { nameOnly: true }
    ).hasNext();

    const validator = {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "_id", "tenantId", "policyCode", "version", "name", "status",
          "timezone", "effectiveFrom", "effectiveTo", "academicYearBoundary",
          "termRules", "registrationWindowDays", "examinationWindowDays",
          "holidays", "createdBy", "createdAt"
        ],
        properties: {
          _id: { bsonType: "string", minLength: 1, maxLength: 128 },
          tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
          policyCode: { bsonType: "string", minLength: 2, maxLength: 32, pattern: "^[A-Z0-9_-]+$" },
          version: { bsonType: "int", minimum: 1 },
          name: { bsonType: "string", minLength: 2, maxLength: 120 },
          status: { enum: ["draft", "published", "retired"] },
          timezone: { bsonType: "string", minLength: 1, maxLength: 100 },
          effectiveFrom: { bsonType: "date" },
          effectiveTo: { bsonType: ["date", "null"] },
          academicYearBoundary: {
            bsonType: "object",
            required: ["month", "day"],
            properties: {
              month: { bsonType: "int", minimum: 1, maximum: 12 },
              day: { bsonType: "int", minimum: 1, maximum: 31 }
            }
          },
          termRules: {
            bsonType: "object",
            required: ["minimumTerms", "maximumTerms", "minimumDurationDays", "maximumDurationDays", "minimumGapDays", "maximumGapDays"],
            properties: {
              minimumTerms: { bsonType: "int", minimum: 1, maximum: 16 },
              maximumTerms: { bsonType: "int", minimum: 1, maximum: 16 },
              minimumDurationDays: { bsonType: "int", minimum: 1, maximum: 366 },
              maximumDurationDays: { bsonType: "int", minimum: 1, maximum: 366 },
              minimumGapDays: { bsonType: "int", minimum: 0, maximum: 366 },
              maximumGapDays: { bsonType: "int", minimum: 0, maximum: 366 }
            }
          },
          registrationWindowDays: { bsonType: "int", minimum: 0, maximum: 366 },
          examinationWindowDays: { bsonType: "int", minimum: 0, maximum: 366 },
          holidays: {
            bsonType: "array",
            maxItems: 200,
            items: {
              bsonType: "object",
              required: ["code", "name", "startDate", "endDate"],
              properties: {
                code: { bsonType: "string", minLength: 1, maxLength: 32 },
                name: { bsonType: "string", minLength: 2, maxLength: 120 },
                startDate: { bsonType: "date" },
                endDate: { bsonType: "date" }
              }
            }
          },
          createdBy: { bsonType: "string", minLength: 1, maxLength: 128 },
          createdAt: { bsonType: "date" },
          publishedAt: { bsonType: "date" },
          retiredAt: { bsonType: "date" }
        }
      }
    };

    if (!exists) {
      await database.createCollection("academic_calendar_policies", {
        validator,
        validationLevel: "strict",
        validationAction: "error"
      });
    } else {
      await database.command({
        collMod: "academic_calendar_policies",
        validator,
        validationLevel: "strict",
        validationAction: "error"
      });
    }

    const policies = database.collection("academic_calendar_policies");
    await policies.createIndex(
      { tenantId: 1, policyCode: 1, version: 1 },
      { unique: true, name: "uq_academic_calendar_policy_tenant_code_version" }
    );
    await policies.createIndex(
      { tenantId: 1, status: 1, effectiveFrom: 1, effectiveTo: 1 },
      { name: "ix_academic_calendar_policy_effectivity" }
    );
  }
});
