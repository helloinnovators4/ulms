import { isDeepStrictEqual } from "node:util";
import { defineMigration } from "./define-migration";

const validator = {
  $jsonSchema: {
    bsonType: "object",
    required: [
      "_id", "tenantId", "programId", "version", "title", "effectiveFrom",
      "requirements", "status", "createdBy", "updatedBy", "createdAt", "updatedAt"
    ],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "string", minLength: 1, maxLength: 128 },
      tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
      programId: { bsonType: "string", minLength: 1, maxLength: 128 },
      version: { bsonType: ["int", "long"], minimum: 1 },
      title: { bsonType: "string", minLength: 2, maxLength: 160 },
      description: { bsonType: "string", maxLength: 2000 },
      effectiveFrom: { bsonType: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
      effectiveTo: { bsonType: ["string", "null"], pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
      requirements: {
        bsonType: "array", minItems: 1, maxItems: 500,
        items: {
          bsonType: "object", additionalProperties: false,
          required: ["courseId", "requirementType", "credits"],
          properties: {
            courseId: { bsonType: "string", minLength: 1, maxLength: 128 },
            requirementType: { enum: ["required", "elective"] },
            credits: { bsonType: ["double", "int", "long", "decimal"], minimum: 0, exclusiveMinimum: true, maximum: 60 },
            groupCode: { bsonType: "string", pattern: "^[A-Z0-9_-]{2,32}$" }
          }
        }
      },
      status: { enum: ["draft", "published", "retired"] },
      createdBy: { bsonType: "string", minLength: 1, maxLength: 128 },
      updatedBy: { bsonType: "string", minLength: 1, maxLength: 128 },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
      publishedAt: { bsonType: "date" },
      publishedBy: { bsonType: "string", minLength: 1, maxLength: 128 },
      retiredAt: { bsonType: "date" },
      retiredBy: { bsonType: "string", minLength: 1, maxLength: 128 },
      retirementReason: { bsonType: "string", minLength: 5, maxLength: 500 }
    }
  }
};

export const academicCurriculaMigration = defineMigration({
  version: "0028",
  name: "create-versioned-tenant-academic-curricula",
  async up(database) {
    const existing = await database.listCollections({ name: "academic_curricula" }, { nameOnly: false }).next();
    if (!existing) {
      await database.createCollection("academic_curricula", {
        validator, validationLevel: "strict", validationAction: "error"
      });
    } else if (!existing.options?.validator || !isDeepStrictEqual(existing.options.validator, validator) ||
      existing.options?.validationLevel !== "strict" || existing.options?.validationAction !== "error") {
      throw new Error("Academic curriculum migration requires the exact strict collection validator.");
    }
    const curricula = database.collection("academic_curricula");
    await curricula.createIndex(
      { tenantId: 1, programId: 1, version: 1 },
      { unique: true, name: "uq_academic_curriculum_program_version" }
    );
    await curricula.createIndex(
      { tenantId: 1, programId: 1, status: 1 },
      { unique: true, partialFilterExpression: { status: "published" }, name: "uq_academic_curriculum_one_published_per_program" }
    );
    await curricula.createIndex(
      { tenantId: 1, programId: 1, updatedAt: -1, _id: 1 },
      { name: "ix_academic_curriculum_program_history" }
    );
    await curricula.createIndex(
      { tenantId: 1, status: 1, effectiveFrom: 1, effectiveTo: 1 },
      { name: "ix_academic_curriculum_effective_lookup" }
    );
  }
});
