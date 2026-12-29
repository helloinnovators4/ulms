const ID = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
const ISO = value => typeof value === "string" && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const EMAIL = value => typeof value === "string" && /^[^\s@]{1,128}@[^\s@]{1,190}\.[^\s@]{2,63}$/.test(value);
const QUALIFICATION = value => typeof value === "string" && /^[A-Z0-9][A-Z0-9._-]{1,31}$/.test(value);
const INTAKE_STATUSES = new Set(["draft", "open", "closed"]);
const APPLICATION_STATUSES = new Set(["submitted", "under_review", "accepted", "rejected", "withdrawn"]);

export function isAdmissionsIntake(value) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).every(key => ["_id", "programId", "code", "name", "opensAt", "closesAt", "minimumQualificationScore", "acceptedQualificationCodes", "status", "createdAt", "updatedAt"].includes(key)) &&
    ID(value._id) && ID(value.programId) && typeof value.code === "string" && /^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(value.code) &&
    typeof value.name === "string" && value.name.length >= 3 && value.name.length <= 160 &&
    ISO(value.opensAt) && ISO(value.closesAt) && Date.parse(value.closesAt) > Date.parse(value.opensAt) &&
    Number.isFinite(value.minimumQualificationScore) && value.minimumQualificationScore >= 0 && value.minimumQualificationScore <= 100 &&
    Array.isArray(value.acceptedQualificationCodes) && value.acceptedQualificationCodes.length >= 1 && value.acceptedQualificationCodes.length <= 30 &&
    value.acceptedQualificationCodes.every(QUALIFICATION) && new Set(value.acceptedQualificationCodes).size === value.acceptedQualificationCodes.length &&
    INTAKE_STATUSES.has(value.status) && ISO(value.createdAt) && ISO(value.updatedAt);
}

export function isAdmissionsIntakeList(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || !Array.isArray(value.items) ||
      value.items.length > 100 || !Number.isInteger(value.limit) || value.limit < 1 || value.limit > 100 ||
      !value.items.every(isAdmissionsIntake)) return false;
  const ids = new Set();
  for (const item of value.items) {
    if (ids.has(item._id)) return false;
    ids.add(item._id);
  }
  return true;
}

export function isAdmissionApplication(value) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).every(key => ["_id", "intakeId", "programId", "applicantName", "contactEmail", "qualificationCode", "qualificationScore", "eligibilityStatus", "eligibilityReasons", "status", "submittedAt", "updatedAt", "reviewStartedAt", "decidedAt", "decisionReason", "withdrawalReason", "studentProvisioned"].includes(key)) &&
    ID(value._id) && ID(value.intakeId) && ID(value.programId) &&
    typeof value.applicantName === "string" && value.applicantName.length >= 2 && value.applicantName.length <= 120 &&
    EMAIL(value.contactEmail) && QUALIFICATION(value.qualificationCode) &&
    Number.isFinite(value.qualificationScore) && value.qualificationScore >= 0 && value.qualificationScore <= 100 &&
    ["eligible", "ineligible"].includes(value.eligibilityStatus) &&
    Array.isArray(value.eligibilityReasons) && value.eligibilityReasons.length <= 5 && value.eligibilityReasons.every(reason => typeof reason === "string" && reason.length > 0 && reason.length <= 200) &&
    APPLICATION_STATUSES.has(value.status) && ISO(value.submittedAt) && ISO(value.updatedAt) &&
    (value.studentProvisioned === undefined || typeof value.studentProvisioned === "boolean") &&
    (value.reviewStartedAt === undefined || ISO(value.reviewStartedAt)) &&
    (value.decidedAt === undefined || ISO(value.decidedAt)) &&
    (value.decisionReason === undefined || (typeof value.decisionReason === "string" && value.decisionReason.trim().length >= 5 && value.decisionReason.length <= 500)) &&
    (value.withdrawalReason === undefined || (typeof value.withdrawalReason === "string" && value.withdrawalReason.trim().length >= 5 && value.withdrawalReason.length <= 500)) &&
    (!["accepted", "rejected"].includes(value.status) || (ISO(value.decidedAt) && typeof value.decisionReason === "string" && value.decisionReason.trim().length >= 5 && value.decisionReason.length <= 500)) &&
    (value.status !== "withdrawn" || (typeof value.withdrawalReason === "string" && value.withdrawalReason.trim().length >= 5 && value.withdrawalReason.length <= 500)) &&
    !Object.hasOwn(value, "applicantSubjectId") && !Object.hasOwn(value, "tenantId") && !Object.hasOwn(value, "createdBy");
}

export function isAdmissionApplicationList(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || !Array.isArray(value.items) ||
      value.items.length > 100 || !Number.isInteger(value.limit) || value.limit < 1 || value.limit > 100 ||
      !value.items.every(isAdmissionApplication)) return false;
  const ids = new Set();
  for (const item of value.items) {
    if (ids.has(item._id)) return false;
    ids.add(item._id);
  }
  return true;
}
