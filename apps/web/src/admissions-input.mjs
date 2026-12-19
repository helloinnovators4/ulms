const ID = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
const QUALIFICATION = value => /^[A-Z0-9][A-Z0-9._-]{1,31}$/.test(value);
const EMAIL = value => /^[^\s@]{1,128}@[^\s@]{1,190}\.[^\s@]{2,63}$/.test(value);

export function normalizeAdmissionsIntakeInput(input) {
  const programId = typeof input.programId === "string" ? input.programId.trim() : "";
  const code = typeof input.code === "string" ? input.code.trim().toUpperCase() : "";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const opensAtMs = typeof input.opensAt === "string" ? Date.parse(input.opensAt) : NaN;
  const closesAtMs = typeof input.closesAt === "string" ? Date.parse(input.closesAt) : NaN;
  const minimumQualificationScore = Number(input.minimumQualificationScore);
  const acceptedQualificationCodes = [...new Set(
    (typeof input.acceptedQualificationCodes === "string" ? input.acceptedQualificationCodes : "")
      .split(",").map(value => value.trim().toUpperCase()).filter(Boolean)
  )];

  if (!ID(programId)) throw new TypeError("Select a valid active academic programme.");
  if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(code)) throw new TypeError("Intake code must contain 2–32 letters, numbers, underscores or hyphens.");
  if (name.length < 3 || name.length > 160) throw new TypeError("Intake name must contain 3–160 characters.");
  if (!Number.isFinite(opensAtMs) || !Number.isFinite(closesAtMs) || closesAtMs <= opensAtMs) {
    throw new TypeError("Enter a valid application window with a closing time after the opening time.");
  }
  if (!Number.isFinite(minimumQualificationScore) || minimumQualificationScore < 0 || minimumQualificationScore > 100) {
    throw new TypeError("Minimum qualification score must be between 0 and 100.");
  }
  if (acceptedQualificationCodes.length < 1 || acceptedQualificationCodes.length > 30 ||
      !acceptedQualificationCodes.every(QUALIFICATION)) {
    throw new TypeError("Enter 1–30 valid qualification codes, each 2–32 characters.");
  }
  return {
    programId, code, name, opensAt: new Date(opensAtMs).toISOString(),
    closesAt: new Date(closesAtMs).toISOString(), minimumQualificationScore,
    acceptedQualificationCodes
  };
}

export function normalizeAdmissionsApplicationInput(input) {
  const intakeId = typeof input.intakeId === "string" ? input.intakeId.trim() : "";
  const applicantName = typeof input.applicantName === "string" ? input.applicantName.trim() : "";
  const contactEmail = typeof input.contactEmail === "string" ? input.contactEmail.trim() : "";
  const qualificationCode = typeof input.qualificationCode === "string" ? input.qualificationCode.trim().toUpperCase() : "";
  const qualificationScore = Number(input.qualificationScore);

  if (!ID(intakeId)) throw new TypeError("Select a valid open admissions intake.");
  if (applicantName.length < 2 || applicantName.length > 120) throw new TypeError("Applicant name must contain 2–120 characters.");
  if (!EMAIL(contactEmail)) throw new TypeError("Enter a valid contact email address.");
  if (!QUALIFICATION(qualificationCode)) throw new TypeError("Qualification code must contain 2–32 letters, numbers, dots, underscores or hyphens.");
  if (!Number.isFinite(qualificationScore) || qualificationScore < 0 || qualificationScore > 100) {
    throw new TypeError("Qualification score must be between 0 and 100.");
  }
  return { intakeId, applicantName, contactEmail, qualificationCode, qualificationScore };
}
