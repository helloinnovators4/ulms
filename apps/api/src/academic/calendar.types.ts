import { TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";

export type AcademicCalendarStatus = "draft" | "published" | "archived";
export type AcademicTermStatus = "scheduled" | "active" | "completed" | "cancelled";

export interface AcademicTerm {
  code: string;
  name: string;
  startDate: Date;
  endDate: Date;
  status: AcademicTermStatus;
  registrationStartDate?: Date;
  registrationEndDate?: Date;
  examinationStartDate?: Date;
  examinationEndDate?: Date;
}

export interface AcademicCalendarDocument extends TenantOwnedDocument {
  _id: string;
  academicYearCode: string;
  name: string;
  timezone: string;
  startDate: Date;
  endDate: Date;
  status: AcademicCalendarStatus;
  terms: AcademicTerm[];
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  policyRef?: { policyId: string; policyCode: string; version: number };
}

export interface CreateAcademicTermInput {
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  registrationStartDate?: string;
  registrationEndDate?: string;
  examinationStartDate?: string;
  examinationEndDate?: string;
}

export interface CreateAcademicCalendarInput {
  academicYearCode: string;
  name: string;
  timezone: string;
  startDate: string;
  endDate: string;
  terms: readonly CreateAcademicTermInput[];
  policyId?: string;
}

export interface UpdateAcademicCalendarTermsInput {
  terms: readonly CreateAcademicTermInput[];
  expectedUpdatedAt: string;
}


export interface UpdateAcademicCalendarMetadataInput {
  academicYearCode: string;
  name: string;
  timezone: string;
  startDate: string;
  endDate: string;
  expectedUpdatedAt: string;
}


export interface ArchiveAcademicCalendarInput {
  expectedUpdatedAt: string;
}

export interface ReopenAcademicCalendarInput {
  expectedUpdatedAt: string;
}


export interface AcademicCalendarTermLifecycleInput {
  expectedUpdatedAt: string;
}

export type AcademicTermDependencyType = "timetable" | "course-offering" | "enrolment" | "attendance" | "assessment" | "finance";

export interface RegisterAcademicTermDependencyInput {
  dependencyType: AcademicTermDependencyType;
  dependencyId: string;
}

export interface ReleaseAcademicTermDependencyInput {
  reason: string;
}

export interface RestoreAcademicCalendarRevisionInput {
  sourceRevisionId: string;
  expectedUpdatedAt: string;
  reason: string;
}

export interface CancelAcademicTermInput {
  expectedUpdatedAt: string;
  reason: string;
}


export type AcademicCalendarRevisionAction = "created" | "metadata-updated" | "terms-updated" | "published" | "term-activated" | "term-completed" | "archived" | "reopened" | "term-cancelled" | "revision-restored";
export interface AcademicCalendarRevisionDocument extends TenantOwnedDocument {
  _id: string; calendarId: string; calendarUpdatedAt: Date; action: AcademicCalendarRevisionAction;
  recordedAt: Date; recordedBy: string; snapshot: AcademicCalendarDocument; reason?: string;
}
