import { defineMigration } from "./define-migration";

export const academicOrganizationsMigration = defineMigration({
  version: "0004",
  name: "create-academic-organizations",
  async up(database) {
    const exists = await database.listCollections(
      { name: "academic_organizations" },
      { nameOnly: true }
    ).hasNext();

    if (!exists) {
      await database.createCollection("academic_organizations", {
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: [
              "_id", "tenantId", "code", "name", "type", "parentId",
              "ancestorIds", "depth", "status", "createdBy", "updatedBy",
              "createdAt", "updatedAt"
            ],
            properties: {
              _id: { bsonType: "string" },
              tenantId: { bsonType: "string", minLength: 1 },
              code: { bsonType: "string", minLength: 2, maxLength: 32 },
              name: { bsonType: "string", minLength: 2, maxLength: 120 },
              type: { enum: ["campus", "faculty", "school", "department"] },
              parentId: { bsonType: ["string", "null"] },
              ancestorIds: { bsonType: "array", maxItems: 3, items: { bsonType: "string" } },
              depth: { bsonType: "int", minimum: 0, maximum: 3 },
              status: { enum: ["active", "archived"] },
              createdBy: { bsonType: "string" },
              updatedBy: { bsonType: "string" },
              createdAt: { bsonType: "date" },
              updatedAt: { bsonType: "date" }
            }
          }
        },
        validationLevel: "strict",
        validationAction: "error"
      });
    }

    const organizations = database.collection("academic_organizations");
    await organizations.createIndex(
      { tenantId: 1, type: 1, code: 1 },
      { unique: true, name: "uq_academic_org_tenant_type_code" }
    );
    await organizations.createIndex(
      { tenantId: 1, parentId: 1, status: 1, type: 1, name: 1 },
      { name: "ix_academic_org_parent_children" }
    );
    await organizations.createIndex(
      { tenantId: 1, ancestorIds: 1 },
      { name: "ix_academic_org_ancestors" }
    );
  }
});
