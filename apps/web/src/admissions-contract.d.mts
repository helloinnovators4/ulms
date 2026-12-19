export type AdmissionsIntakeStatus = "draft" | "open" | "closed";
export type AdmissionApplicationStatus = "submitted" | "under_review" | "accepted" | "rejected" | "withdrawn";
export interface AdmissionsIntake {
  _id: string; programId: string; code: string; name: string; opensAt: string; closesAt: string;
  minimumQualificationScore: number; acceptedQualificationCodes: string[]; status: AdmissionsIntakeStatus;
  createdAt: string; updatedAt: string;
}
export interface AdmissionApplication {
  _id: string; intakeId: string; programId: string; applicantName: string; contactEmail: string;
  qualificationCode: string; qualificationScore: number; eligibilityStatus: "eligible" | "ineligible";
  eligibilityReasons: string[]; status: AdmissionApplicationStatus; submittedAt: string; updatedAt: string;
  reviewStartedAt?: string; decidedAt?: string; decisionReason?: string; withdrawalReason?: string; studentProvisioned?: boolean;
}
export function isAdmissionsIntake(value: unknown): value is AdmissionsIntake;
export function isAdmissionsIntakeList(value: unknown): value is { items: AdmissionsIntake[]; limit: number };
export function isAdmissionApplication(value: unknown): value is AdmissionApplication;
export function isAdmissionApplicationList(value: unknown): value is { items: AdmissionApplication[]; limit: number };
