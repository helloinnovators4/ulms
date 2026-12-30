export const LIBRARY_MATERIAL_TYPES: readonly ["book", "journal", "thesis", "media", "digital"];
export type LibraryMaterialType = typeof LIBRARY_MATERIAL_TYPES[number];
export type LibraryCatalogRecord = {
  _id: string;
  tenantId: string;
  accessionNumber: string;
  title: string;
  creators: string[];
  materialType: LibraryMaterialType;
  isbn?: string;
  subjects: string[];
  publicationYear?: number;
  status: "active" | "withdrawn";
  createdAt: string;
  updatedAt: string;
};
export function buildLibraryCatalogPayload(input: {
  accessionNumber: string;
  title: string;
  creators: string[];
  materialType: LibraryMaterialType;
  isbn?: string;
  subjects?: string[];
  publicationYear?: string | number;
}): {
  accessionNumber: string;
  title: string;
  creators: string[];
  materialType: LibraryMaterialType;
  isbn?: string;
  subjects?: string[];
  publicationYear?: number;
};
export function isLibraryCatalogRecord(value: unknown): value is LibraryCatalogRecord;
export function isLibraryCatalogList(value: unknown): value is { items: LibraryCatalogRecord[]; limit: number };

export function mergeConfirmedLibraryCatalogRecord(
  items: LibraryCatalogRecord[],
  created: LibraryCatalogRecord
): LibraryCatalogRecord[];
