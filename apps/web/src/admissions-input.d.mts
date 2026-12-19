export interface AdmissionsIntakeInput {
  programId: string; code: string; name: string; opensAt: string; closesAt: string;
  minimumQualificationScore: number | string; acceptedQualificationCodes: string;
}
export interface NormalizedAdmissionsIntakeInput {
  programId: string; code: string; name: string; opensAt: string; closesAt: string;
  minimumQualificationScore: number; acceptedQualificationCodes: string[];
}
export interface AdmissionsApplicationInput {
  intakeId: string; applicantName: string; contactEmail: string; qualificationCode: string; qualificationScore: number | string;
}
export interface NormalizedAdmissionsApplicationInput {
  intakeId: string; applicantName: string; contactEmail: string; qualificationCode: string; qualificationScore: number;
}
export function normalizeAdmissionsIntakeInput(input: AdmissionsIntakeInput): NormalizedAdmissionsIntakeInput;
export function normalizeAdmissionsApplicationInput(input: AdmissionsApplicationInput): NormalizedAdmissionsApplicationInput;
