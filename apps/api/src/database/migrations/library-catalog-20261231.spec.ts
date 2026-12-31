import { Db } from "mongodb";
import { applyLibraryCatalogMigration } from "./library-catalog-20261231";

function fixture(existing?: { options: Record<string, unknown> }) {
  const collections = new Map<string, { options: Record<string, unknown> }>();
  if (existing) collections.set("library_catalog", existing);
  const createIndex = jest.fn().mockResolvedValue("created");
  const db = {
    listCollections: jest.fn((filter: { name: string }) => ({ next: async () => collections.get(filter.name) ?? null })),
    createCollection: jest.fn(async (name: string, options: Record<string, unknown>) => {
      collections.set(name, { options });
      return {};
    }),
    collection: jest.fn(() => ({ createIndex })),
  };
  return { db: db as unknown as Db, collections, createIndex };
}

describe("Library catalog schema migration", () => {
  it("creates the strict tenant catalogue collection and unique tenant accession index", async () => {
    const f = fixture();
    await applyLibraryCatalogMigration(f.db);
    const created = f.collections.get("library_catalog");
    expect(created?.options.validationLevel).toBe("strict");
    expect(created?.options.validationAction).toBe("error");
    expect(f.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, accessionNumber: 1 },
      { name: "uq_library_catalog_tenant_accession", unique: true },
    );
    expect(f.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, status: 1, title: 1, _id: 1 },
      { name: "ix_library_catalog_tenant_status_title" },
    );
  });

  it("fails closed when an existing collection has a different validator", async () => {
    const f = fixture({ options: { validator: { $jsonSchema: { bsonType: "object" } }, validationLevel: "strict", validationAction: "error" } });
    await expect(applyLibraryCatalogMigration(f.db)).rejects.toThrow("exact strict tenant catalog validator");
  });
});
