import { TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";

export type CurriculumStatus = "draft" | "published" | "retired";
export type CurriculumRequirementType = "required" | "elective";

export interface CurriculumCourseRequirement {
  courseId: string;
  requirementType: CurriculumRequirementType;
  credits: number;
  groupCode?: string;
}

export interface AcademicCurriculumDocument extends TenantOwnedDocument {
  _id: string;
  programId: string;
  version: number;
  title: string;
  description?: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
  requirements: CurriculumCourseRequirement[];
  status: CurriculumStatus;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  publishedBy?: string;
  retiredAt?: Date;
  retiredBy?: string;
  retirementReason?: string;
}

export interface CreateCurriculumInput {
  title: string;
  description?: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
  requirements: CurriculumCourseRequirement[];
}

export interface UpdateCurriculumInput extends CreateCurriculumInput {
  expectedUpdatedAt: string;
}

export interface CurriculumLifecycleInput {
  expectedUpdatedAt: string;
}

export interface RetireCurriculumInput extends CurriculumLifecycleInput {
  reason: string;
}
