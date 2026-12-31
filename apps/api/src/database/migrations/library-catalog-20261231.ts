import { isDeepStrictEqual } from "node:util";
import { Db, Document, MongoServerError } from "mongodb";

export const LIBRARY_CATALOG_MIGRATION_VERSION = "202612310001";

const libraryCatalogValidator: Document = {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "tenantId", "accessionNumber", "title", "creators", "materialType", "subjects", "status", "createdBy", "updatedBy", "createdAt", "updatedAt"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "string", pattern: "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$" },
      tenantId: { bsonType: "string", minLength: 1, maxLength: 128 },
      accessionNumber: { bsonType: "string", pattern: "^[A-Za-z0-9][A-Za-z0-9._/-]{1,63}$" },
      title: { bsonType: "string", minLength: 1, maxLength: 240 },
      creators: { bsonType: "array", minItems: 1, maxItems: 20, items: { bsonType: "string", minLength: 1, maxLength: 160 } },
      materialType: { enum: ["book", "journal", "thesis", "media", "digital"] },
      isbn: { bsonType: "string", pattern: "^[0-9X]{10,13}$" },
      subjects: { bsonType: "array", maxItems: 30, items: { bsonType: "string", minLength: 1, maxLength: 80 } },
      publicationYear: { bsonType: ["int", "long"], minimum: 1400, maximum: 9999 },
      status: { enum: ["active", "withdrawn"] },
      createdBy: { bsonType: "string", minLength: 1, maxLength: 256 },
      updatedBy: { bsonType: "string", minLength: 1, maxLength: 256 },
      createdAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
    },
  },
};

export async function applyLibraryCatalogMigration(db: Db): Promise<void> {
  const existing = await db.listCollections({ name: "library_catalog" }, { nameOnly: false }).next();
  if (!existing) {
    try {
      await db.createCollection("library_catalog", { validator: libraryCatalogValidator, validationLevel: "strict", validationAction: "error" });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
      const raced = await db.listCollections({ name: "library_catalog" }, { nameOnly: false }).next();
      if (!raced?.options?.validator || !isDeepStrictEqual(raced.options.validator, libraryCatalogValidator)) throw error;
    }
  } else if (!existing.options?.validator || !isDeepStrictEqual(existing.options.validator, libraryCatalogValidator) ||
    existing.options.validationLevel !== "strict" || existing.options.validationAction !== "error") {
    throw new Error("Library catalog migration requires the exact strict tenant catalog validator.");
  }
  const catalog = db.collection("library_catalog");
  await catalog.createIndex({ tenantId: 1, accessionNumber: 1 }, { name: "uq_library_catalog_tenant_accession", unique: true });
  await catalog.createIndex({ tenantId: 1, status: 1, title: 1, _id: 1 }, { name: "ix_library_catalog_tenant_status_title" });
}
