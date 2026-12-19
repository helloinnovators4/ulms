import { TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";

export type AcademicOrganizationType = "campus" | "faculty" | "school" | "department";
export type AcademicOrganizationStatus = "active" | "archived";

export interface AcademicOrganizationDocument extends TenantOwnedDocument {
  _id: string;
  code: string;
  name: string;
  type: AcademicOrganizationType;
  parentId: string | null;
  ancestorIds: string[];
  depth: number;
  status: AcademicOrganizationStatus;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAcademicOrganizationInput {
  code: string;
  name: string;
  type: AcademicOrganizationType;
  parentId?: string | null;
}


export interface UpdateAcademicOrganizationInput {
  name: string;
  expectedUpdatedAt: string;
}


export interface ArchiveAcademicOrganizationInput {
  expectedUpdatedAt: string;
}

export interface RestoreAcademicOrganizationInput {
  expectedUpdatedAt: string;
}

export interface ReparentAcademicOrganizationInput {
  newParentId: string | null;
  expectedUpdatedAt: string;
}
