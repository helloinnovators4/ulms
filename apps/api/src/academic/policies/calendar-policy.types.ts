import { TenantOwnedDocument } from "../../tenancy/tenant-mongo-collection";

export type AcademicCalendarPolicyStatus = "draft" | "published" | "retired";

export interface AcademicCalendarPolicyDocument extends TenantOwnedDocument {
  _id: string;
  policyCode: string;
  version: number;
  name: string;
  status: AcademicCalendarPolicyStatus;
  timezone: string;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  academicYearBoundary: { month: number; day: number };
  termRules: {
    minimumTerms: number;
    maximumTerms: number;
    minimumDurationDays: number;
    maximumDurationDays: number;
    minimumGapDays: number;
    maximumGapDays: number;
  };
  registrationWindowDays: number;
  examinationWindowDays: number;
  holidays: Array<{ code: string; name: string; startDate: Date; endDate: Date }>;
  createdBy: string;
  createdAt: Date;
  updatedAt?: Date;
  publishedAt?: Date;
  retiredAt?: Date;
}
