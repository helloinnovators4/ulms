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

function snapshotRecord(input: unknown, allowedKeys: readonly string[], label: string): Record<string, unknown> {
  try {
    if (input === null || typeof input !== "object" || Array.isArray(input)) throw new Error();
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const allowed = new Set(allowedKeys);
    const snapshot: Record<string, unknown> = Object.create(null);
    for (const key of Reflect.ownKeys(input)) {
      if (typeof key !== "string" || !allowed.has(key)) throw new Error();
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) throw new Error();
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch {
    throw new Error(`${label} must be a plain record containing only supported own data properties.`);
  }
}

function snapshotStringArray(input: unknown, label: string): string[] {
  try {
    if (!Array.isArray(input) || Object.getPrototypeOf(input) !== Array.prototype) throw new Error();
    const descriptors = Object.getOwnPropertyDescriptors(input) as Record<string, PropertyDescriptor>;
    const lengthDescriptor = Object.getOwnPropertyDescriptor(input, "length");
    if (!lengthDescriptor || !Object.prototype.hasOwnProperty.call(lengthDescriptor, "value") ||
        !Number.isInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 || lengthDescriptor.value > 30) throw new Error();
    const length = lengthDescriptor.value as number;
    const keys = Reflect.ownKeys(input);
    if (keys.length !== length + 1 || keys.some(key => typeof key !== "string" ||
        (key !== "length" && (!/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length)))) throw new Error();
    const values: string[] = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = descriptors[String(index)];
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value") ||
          typeof descriptor.value !== "string") throw new Error();
      values.push(descriptor.value);
    }
    return values;
  } catch {
    throw new Error(`${label} must be a dense array of supported string values.`);
  }
}

function validateLifecycleValues(expectedUpdatedAt: unknown, reason?: unknown): void {
  if (typeof expectedUpdatedAt !== "string" || !Number.isFinite(Date.parse(expectedUpdatedAt)) ||
      new Date(expectedUpdatedAt).toISOString() !== expectedUpdatedAt) {
    throw new Error("The current application update timestamp is required.");
  }
  if (reason !== undefined && (typeof reason !== "string" || reason.trim().length < 5 || reason.trim().length > 500)) {
    throw new Error("The reason must contain 5–500 characters.");
  }
}

export function validateCreateAdmissionsIntake(input: CreateAdmissionsIntakeInput): void {
  const value = snapshotRecord(input, [
    "programId", "code", "name", "opensAt", "closesAt", "minimumQualificationScore", "acceptedQualificationCodes"
  ], "An admissions intake");
  const qualifications = snapshotStringArray(value.acceptedQualificationCodes, "Accepted qualification codes");
  if (typeof value.programId !== "string" || !IDENTIFIER.test(value.programId)) throw new Error("A valid active academic programme identifier is required.");
  if (typeof value.code !== "string" || !CODE.test(value.code)) throw new Error("Intake code must be 2–32 uppercase letters, digits, underscores or hyphens.");
  if (typeof value.name !== "string" || value.name.trim().length < 3 || value.name.trim().length > 160) throw new Error("Intake name must contain 3–160 characters.");
  if (typeof value.opensAt !== "string" || !DATE.test(value.opensAt) || !Number.isFinite(Date.parse(value.opensAt))) throw new Error("A valid UTC intake opening timestamp is required.");
  if (typeof value.closesAt !== "string" || !DATE.test(value.closesAt) || !Number.isFinite(Date.parse(value.closesAt)) || Date.parse(value.closesAt) <= Date.parse(value.opensAt as string)) throw new Error("The intake closing timestamp must be after its opening timestamp.");
  if (typeof value.minimumQualificationScore !== "number" || !Number.isFinite(value.minimumQualificationScore) || value.minimumQualificationScore < 0 || value.minimumQualificationScore > 100) throw new Error("Minimum qualification score must be from 0 to 100.");
  if (qualifications.length < 1 || qualifications.some(code => !QUALIFICATION.test(code)) ||
      new Set(qualifications).size !== qualifications.length) {
    throw new Error("Provide 1–30 unique, valid accepted qualification codes.");
  }
}

export function validateIntakeLifecycle(input: IntakeLifecycleInput): void {
  const value = snapshotRecord(input, ["expectedUpdatedAt"], "An intake lifecycle command");
  if (typeof value.expectedUpdatedAt !== "string" || !Number.isFinite(Date.parse(value.expectedUpdatedAt)) ||
      new Date(value.expectedUpdatedAt).toISOString() !== value.expectedUpdatedAt) {
    throw new Error("The current intake update timestamp is required.");
  }
}

export function validateSubmitAdmissionApplication(input: SubmitAdmissionApplicationInput): void {
  const value = snapshotRecord(input, ["intakeId", "applicantName", "contactEmail", "qualificationCode", "qualificationScore"], "An admission application");
  if (typeof value.intakeId !== "string" || !IDENTIFIER.test(value.intakeId)) throw new Error("A valid admissions intake identifier is required.");
  if (typeof value.applicantName !== "string" || value.applicantName.trim().length < 2 || value.applicantName.trim().length > 120) throw new Error("Applicant name must contain 2–120 characters.");
  if (typeof value.contactEmail !== "string" || value.contactEmail.trim().length > 255 || !EMAIL.test(value.contactEmail.trim())) throw new Error("A valid contact email address is required.");
  if (typeof value.qualificationCode !== "string" || !QUALIFICATION.test(value.qualificationCode)) throw new Error("A valid prior qualification code is required.");
  if (typeof value.qualificationScore !== "number" || !Number.isFinite(value.qualificationScore) || value.qualificationScore < 0 || value.qualificationScore > 100) throw new Error("Qualification score must be from 0 to 100.");
}

export function validateApplicationLifecycle(input: AdmissionApplicationLifecycleInput): void {
  const value = snapshotRecord(input, ["expectedUpdatedAt", "reason"], "An application lifecycle command");
  validateLifecycleValues(value.expectedUpdatedAt, value.reason);
}

export function validateApplicationWithdrawal(input: AdmissionApplicationWithdrawalInput): void {
  const value = snapshotRecord(input, ["expectedUpdatedAt", "reason"], "An application withdrawal command");
  validateLifecycleValues(value.expectedUpdatedAt);
  if (typeof value.reason !== "string" || value.reason.trim().length < 5 || value.reason.trim().length > 500) throw new Error("A withdrawal reason of 5–500 characters is required.");
}

export function validateAdmissionDecision(input: AdmissionDecisionInput): void {
  const value = snapshotRecord(input, ["expectedUpdatedAt", "reason", "decision"], "An admission decision command");
  validateLifecycleValues(value.expectedUpdatedAt);
  if (value.decision !== "accepted" && value.decision !== "rejected") throw new Error("A supported admission decision is required.");
  if (typeof value.reason !== "string" || value.reason.trim().length < 5 || value.reason.trim().length > 500) throw new Error("A decision reason of 5–500 characters is required.");
}
