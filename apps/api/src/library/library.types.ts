import { TenantDocument } from "../database/tenant-scoped-collection";

export type LibraryMaterialType = "book" | "journal" | "thesis" | "media" | "digital";
export interface LibraryCatalogRecord extends TenantDocument {
  _id: string;
  accessionNumber: string;
  title: string;
  creators: string[];
  materialType: LibraryMaterialType;
  isbn?: string;
  subjects: string[];
  publicationYear?: number;
  status: "active" | "withdrawn";
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}
export interface CreateLibraryCatalogRecordInput {
  accessionNumber: string;
  title: string;
  creators: string[];
  materialType: LibraryMaterialType;
  isbn?: string;
  subjects?: string[];
  publicationYear?: number;
}
