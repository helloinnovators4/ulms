import { defineMigration } from "./define-migration";

export const academicCoursesMigration = defineMigration({
  version: "0027",
  name: "create-tenant-scoped-academic-course-catalog",
  async up(database) {
    const exists = await database.listCollections({ name: "academic_courses" }, { nameOnly: true }).hasNext();
    if (!exists) {
      await database.createCollection("academic_courses", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "_id", "tenantId", "code", "title", "credits", "status",
              "version", "createdBy", "updatedBy", "createdAt", "updatedAt"
            ],
            properties: {
              _id: { bsonType: "string", minLength: 1, maxLength: 128 },
              tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
              code: { bsonType: "string", minLength: 2, maxLength: 64 },
              title: { bsonType: "string", minLength: 2, maxLength: 200 },
              description: { bsonType: "string", maxLength: 2000 },
              credits: { bsonType: ["double", "int", "long", "decimal"], minimum: 0, exclusiveMinimum: true, maximum: 60 },
              departmentId: { bsonType: "string", minLength: 1, maxLength: 128 },
              status: { enum: ["draft", "active", "archived"] },
              version: { bsonType: ["int", "long"], minimum: 1 },
              createdBy: { bsonType: "string", minLength: 1, maxLength: 128 },
              updatedBy: { bsonType: "string", minLength: 1, maxLength: 128 },
              createdAt: { bsonType: "date" },
              updatedAt: { bsonType: "date" }
            }
          }
        },
        validationLevel: "strict",
        validationAction: "error"
      });
    }
    const courses = database.collection("academic_courses");
    await courses.createIndex(
      { tenantId: 1, code: 1 },
      { unique: true, name: "uq_academic_course_tenant_code" }
    );
    await courses.createIndex(
      { tenantId: 1, status: 1, title: 1, _id: 1 },
      { name: "ix_academic_course_tenant_status_title" }
    );
    await courses.createIndex(
      { tenantId: 1, departmentId: 1, status: 1, _id: 1 },
      { name: "ix_academic_course_department_status" }
    );
  }
});
