import { TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";

export type AcademicCourseStatus = "draft" | "active" | "archived";
export type AcademicCourseOfferingStatus = "draft" | "active" | "closed" | "completed" | "cancelled";

export interface AcademicCourseDocument extends TenantOwnedDocument {
  _id: string;
  code: string;
  title: string;
  description?: string;
  credits: number;
  departmentId?: string;
  status: AcademicCourseStatus;
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AcademicCourseOfferingDocument extends TenantOwnedDocument {
  _id: string;
  code: string;
  title: string;
  courseId: string;
  academicTermId: string;
  organizationId: string;
  status: AcademicCourseOfferingStatus;
  gradebookGuardRevision: number;
  maxEnrollment?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAcademicCourseInput {
  code: string;
  title: string;
  description?: string;
  credits: number;
  departmentId?: string;
}

export interface UpdateAcademicCourseInput extends CreateAcademicCourseInput {
  expectedUpdatedAt: string;
}

export interface CourseLifecycleInput {
  expectedUpdatedAt: string;
}

export interface ArchiveAcademicCourseInput extends CourseLifecycleInput {
  reason: string;
}

export interface CreateCourseOfferingInput {
  code: string;
  courseId: string;
  calendarId: string;
  termCode: string;
  organizationId: string;
  maxEnrollment?: number | null;
}

export interface UpdateCourseOfferingInput {
  code: string;
  organizationId: string;
  expectedUpdatedAt: string;
  maxEnrollment?: number | null;
}

export interface CourseOfferingLifecycleInput extends CourseLifecycleInput {
  reason?: string;
}
