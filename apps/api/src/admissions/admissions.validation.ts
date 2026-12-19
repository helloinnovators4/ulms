import {
  AdmissionDecisionInput,
  AdmissionApplicationLifecycleInput,
  AdmissionApplicationWithdrawalInput,
  CreateAdmissionsIntakeInput,
  IntakeLifecycleInput,
  SubmitAdmissionApplicationInput
} from "./admissions.types";

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const CODE = /^[A-Z0-9][A-Z0-9_-]{1,31}$/;
const QUALIFICATION = /^[A-Z0-9][A-Z0-9._-]{1,31}$/;
const EMAIL = /^[^\s@]{1,128}@[^\s@]{1,190}\.[^\s@]{2,63}$/;
const DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

export function validateCreateAdmissionsIntake(input: CreateAdmissionsIntakeInput): void {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("An admissions intake object is required.");
  if (!IDENTIFIER.test(input.programId)) throw new Error("A valid active academic programme identifier is required.");
  if (typeof input.code !== "string" || !CODE.test(input.code)) throw new Error("Intake code must be 2–32 uppercase letters, digits, underscores or hyphens.");
  if (typeof input.name !== "string" || input.name.trim().length < 3 || input.name.trim().length > 160) throw new Error("Intake name must contain 3–160 characters.");
  if (typeof input.opensAt !== "string" || !DATE.test(input.opensAt) || !Number.isFinite(Date.parse(input.opensAt))) throw new Error("A valid UTC intake opening timestamp is required.");
  if (typeof input.closesAt !== "string" || !DATE.test(input.closesAt) || !Number.isFinite(Date.parse(input.closesAt)) || Date.parse(input.closesAt) <= Date.parse(input.opensAt)) throw new Error("The intake closing timestamp must be after its opening timestamp.");
  if (typeof input.minimumQualificationScore !== "number" || !Number.isFinite(input.minimumQualificationScore) || input.minimumQualificationScore < 0 || input.minimumQualificationScore > 100) throw new Error("Minimum qualification score must be from 0 to 100.");
  if (!Array.isArray(input.acceptedQualificationCodes) || input.acceptedQualificationCodes.length < 1 || input.acceptedQualificationCodes.length > 30 ||
      input.acceptedQualificationCodes.some(code => typeof code !== "string" || !QUALIFICATION.test(code)) ||
      new Set(input.acceptedQualificationCodes).size !== input.acceptedQualificationCodes.length) {
    throw new Error("Provide 1–30 unique, valid accepted qualification codes.");
  }
}

export function validateIntakeLifecycle(input: IntakeLifecycleInput): void {
  if (!input || typeof input.expectedUpdatedAt !== "string" || !Number.isFinite(Date.parse(input.expectedUpdatedAt)) ||
      new Date(input.expectedUpdatedAt).toISOString() !== input.expectedUpdatedAt) {
    throw new Error("The current intake update timestamp is required.");
  }
}

export function validateSubmitAdmissionApplication(input: SubmitAdmissionApplicationInput): void {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("An admission application is required.");
  if (!IDENTIFIER.test(input.intakeId)) throw new Error("A valid admissions intake identifier is required.");
  if (typeof input.applicantName !== "string" || input.applicantName.trim().length < 2 || input.applicantName.trim().length > 120) throw new Error("Applicant name must contain 2–120 characters.");
  if (typeof input.contactEmail !== "string" || input.contactEmail.trim().length > 255 || !EMAIL.test(input.contactEmail.trim())) throw new Error("A valid contact email address is required.");
  if (typeof input.qualificationCode !== "string" || !QUALIFICATION.test(input.qualificationCode)) throw new Error("A valid prior qualification code is required.");
  if (typeof input.qualificationScore !== "number" || !Number.isFinite(input.qualificationScore) || input.qualificationScore < 0 || input.qualificationScore > 100) throw new Error("Qualification score must be from 0 to 100.");
}

export function validateApplicationLifecycle(input: AdmissionApplicationLifecycleInput): void {
  if (!input || typeof input.expectedUpdatedAt !== "string" || !Number.isFinite(Date.parse(input.expectedUpdatedAt)) ||
      new Date(input.expectedUpdatedAt).toISOString() !== input.expectedUpdatedAt) {
    throw new Error("The current application update timestamp is required.");
  }
  if (input.reason !== undefined && (typeof input.reason !== "string" || input.reason.trim().length < 5 || input.reason.trim().length > 500)) {
    throw new Error("The reason must contain 5–500 characters.");
  }
}

export function validateApplicationWithdrawal(input: AdmissionApplicationWithdrawalInput): void {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("An application withdrawal object is required.");
  validateApplicationLifecycle({ expectedUpdatedAt: input.expectedUpdatedAt });
  if (typeof input.reason !== "string" || input.reason.trim().length < 5 || input.reason.trim().length > 500) throw new Error("A withdrawal reason of 5–500 characters is required.");
}

export function validateAdmissionDecision(input: AdmissionDecisionInput): void {
  validateApplicationLifecycle(input);
  if (input.decision !== "accepted" && input.decision !== "rejected") throw new Error("A supported admission decision is required.");
  if (typeof input.reason !== "string" || input.reason.trim().length < 5 || input.reason.trim().length > 500) throw new Error("A decision reason of 5–500 characters is required.");
}
