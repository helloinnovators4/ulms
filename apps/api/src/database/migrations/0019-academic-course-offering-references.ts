import { defineMigration } from "./define-migration";

export const academicCourseOfferingReferencesMigration = defineMigration({
  version: "0019",
  name: "create-tenant-scoped-academic-course-offering-references",
  async up(database) {
    const exists = await database.listCollections({ name: "academic_course_offerings" }, { nameOnly: true }).hasNext();
    if (!exists) {
      await database.createCollection("academic_course_offerings", {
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
              createdAt: { bsonType: "date" },
              updatedAt: { bsonType: "date" }
            }
          }
        },
        validationLevel: "strict",
        validationAction: "error"
      });
    }
    const offerings = database.collection("academic_course_offerings");
    await offerings.createIndex(
      { tenantId: 1, status: 1, _id: 1 },
      { name: "ix_course_offering_tenant_status_id" }
    );
    await offerings.createIndex(
      { tenantId: 1, code: 1 },
      { unique: true, name: "uq_course_offering_tenant_code", partialFilterExpression: { code: { $type: "string" } } }
    );
  }
});
