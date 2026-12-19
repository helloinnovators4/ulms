import { defineMigration } from "./define-migration";

export const academicCourseOfferingCapacityMigration = defineMigration({
  version: "0031",
  name: "allow-validated-course-offering-capacity",
  async up(database) {
    await database.command({
      collMod: "academic_course_offerings",
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["_id", "tenantId", "status", "createdAt", "updatedAt"],
          properties: {
            _id: { bsonType: "string", minLength: 1, maxLength: 128 },
            tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
            code: { bsonType: "string", minLength: 1, maxLength: 64 },
            title: { bsonType: "string", minLength: 1, maxLength: 200 },
            courseId: { bsonType: "string", minLength: 1, maxLength: 128 },
            academicTermId: { bsonType: "string", minLength: 1, maxLength: 128 },
            organizationId: { bsonType: "string", minLength: 1, maxLength: 128 },
            status: { enum: ["draft", "active", "closed", "completed", "cancelled"] },
            gradebookGuardRevision: { bsonType: ["int", "long"], minimum: 0 },
            maxEnrollment: { bsonType: ["int", "long", "null"], minimum: 1, maximum: 100000 },
            createdAt: { bsonType: "date" },
            updatedAt: { bsonType: "date" }
          }
        }
      },
      validationLevel: "strict",
      validationAction: "error"
    });
  }
});
