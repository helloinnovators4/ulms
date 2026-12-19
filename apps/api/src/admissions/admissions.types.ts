import { TenantDocument } from "../database/tenant-scoped-collection";

export type AdmissionsIntakeStatus = "draft" | "open" | "closed";
export type AdmissionApplicationStatus = "submitted" | "under_review" | "accepted" | "rejected" | "withdrawn";
export type AdmissionEligibilityStatus = "eligible" | "ineligible";

export interface AdmissionsIntakeDocument extends TenantDocument {
  _id: string;
  programId: string;
  code: string;
  name: string;
  opensAt: Date;
  closesAt: Date;
  minimumQualificationScore: number;
  acceptedQualificationCodes: string[];
  status: AdmissionsIntakeStatus;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
  openedAt?: Date;
  openedBy?: string;
  closedAt?: Date;
  closedBy?: string;
}

export interface AdmissionApplicationDocument extends TenantDocument {
  _id: string;
  intakeId: string;
  programId: string;
  applicantSubjectId: string;
  applicantName: string;
  contactEmail: string;
  qualificationCode: string;
  qualificationScore: number;
  eligibilityStatus: AdmissionEligibilityStatus;
  eligibilityReasons: string[];
  status: AdmissionApplicationStatus;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  reviewStartedAt?: Date;
  reviewStartedBy?: string;
  decidedAt?: Date;
  decidedBy?: string;
  decisionReason?: string;
  withdrawnAt?: Date;
  withdrawalReason?: string;
  /** Persisted hand-off marker; the raw student resource ID is never exposed in application projections. */
  provisionedStudentResourceId?: string;
  studentProvisionedAt?: Date;
}

export interface CreateAdmissionsIntakeInput {
  programId: string;
  code: string;
  name: string;
  opensAt: string;
  closesAt: string;
  minimumQualificationScore: number;
  acceptedQualificationCodes: string[];
}

export interface IntakeLifecycleInput {
  expectedUpdatedAt: string;
}

export interface SubmitAdmissionApplicationInput {
  intakeId: string;
  applicantName: string;
  contactEmail: string;
  qualificationCode: string;
  qualificationScore: number;
}

export interface AdmissionApplicationLifecycleInput {
  expectedUpdatedAt: string;
  reason?: string;
}

export interface AdmissionApplicationWithdrawalInput {
  expectedUpdatedAt: string;
  reason: string;
}

export interface AdmissionDecisionInput extends AdmissionApplicationLifecycleInput {
  decision: "accepted" | "rejected";
  reason: string;
}
