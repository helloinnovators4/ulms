const fail = code => { throw new TypeError(code); };
const dateOnly = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const isoDate = value => new Date(value + "T00:00:00.000Z").toISOString();
const validTimezone = value => {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 100) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: value.trim() }); return true; }
  catch { return false; }
};
const integer = (value, minimum, maximum, code) => {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) fail(code);
  return parsed;
};

export function buildCalendarPolicyPayload(draft) {
  if (!draft || typeof draft !== "object" || Array.isArray(draft)) fail("POLICY_INPUT_INVALID");
  const policyCode = typeof draft.policyCode === "string" ? draft.policyCode.trim().toUpperCase() : "";
  const name = typeof draft.name === "string" ? draft.name.trim() : "";
  const timezone = typeof draft.timezone === "string" ? draft.timezone.trim() : "";
  const effectiveFrom = typeof draft.effectiveFrom === "string" ? draft.effectiveFrom.trim() : "";
  const effectiveTo = typeof draft.effectiveTo === "string" ? draft.effectiveTo.trim() : "";
  if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(policyCode)) fail("POLICY_CODE_INVALID");
  if (name.length < 2 || name.length > 120) fail("POLICY_NAME_INVALID");
  if (!validTimezone(timezone)) fail("POLICY_TIMEZONE_INVALID");
  if (!dateOnly(effectiveFrom) || (effectiveTo && (!dateOnly(effectiveTo) || effectiveTo <= effectiveFrom))) fail("POLICY_EFFECTIVE_RANGE_INVALID");

  const month = integer(draft.month, 1, 12, "POLICY_BOUNDARY_INVALID");
  const day = integer(draft.day, 1, 31, "POLICY_BOUNDARY_INVALID");
  const boundary = new Date(Date.UTC(2000, month - 1, day));
  if (boundary.getUTCMonth() !== month - 1 || boundary.getUTCDate() !== day) fail("POLICY_BOUNDARY_INVALID");

  const minimumTerms = integer(draft.minimumTerms, 1, 50, "POLICY_TERM_RULES_INVALID");
  const maximumTerms = integer(draft.maximumTerms, minimumTerms, 50, "POLICY_TERM_RULES_INVALID");
  const minimumDurationDays = integer(draft.minimumDurationDays, 1, 3650, "POLICY_TERM_RULES_INVALID");
  const maximumDurationDays = integer(draft.maximumDurationDays, minimumDurationDays, 3650, "POLICY_TERM_RULES_INVALID");
  const minimumGapDays = integer(draft.minimumGapDays, 0, 3650, "POLICY_TERM_RULES_INVALID");
  const maximumGapDays = integer(draft.maximumGapDays, minimumGapDays, 3650, "POLICY_TERM_RULES_INVALID");
  const registrationWindowDays = integer(draft.registrationWindowDays, 0, 3650, "POLICY_WINDOWS_INVALID");
  const examinationWindowDays = integer(draft.examinationWindowDays, 0, 3650, "POLICY_WINDOWS_INVALID");

  if (!Array.isArray(draft.holidays) || draft.holidays.length > 200) fail("POLICY_HOLIDAYS_INVALID");
  const seen = new Set();
  const holidays = draft.holidays.map(holiday => {
    if (!holiday || typeof holiday !== "object" || Array.isArray(holiday)) fail("POLICY_HOLIDAY_INVALID");
    const code = typeof holiday.code === "string" ? holiday.code.trim().toUpperCase() : "";
    const holidayName = typeof holiday.name === "string" ? holiday.name.trim() : "";
    const startDate = typeof holiday.startDate === "string" ? holiday.startDate.trim() : "";
    const endDate = typeof holiday.endDate === "string" ? holiday.endDate.trim() : "";
    if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(code) || seen.has(code)) fail("POLICY_HOLIDAY_CODE_INVALID");
    if (holidayName.length < 2 || holidayName.length > 120) fail("POLICY_HOLIDAY_NAME_INVALID");
    if (!dateOnly(startDate) || !dateOnly(endDate) || endDate < startDate) fail("POLICY_HOLIDAY_DATE_INVALID");
    seen.add(code);
    return { code, name: holidayName, startDate: isoDate(startDate), endDate: isoDate(endDate) };
  });

  return {
    policyCode, name, timezone, effectiveFrom: isoDate(effectiveFrom),
    effectiveTo: effectiveTo ? isoDate(effectiveTo) : null,
    academicYearBoundary: { month, day },
    termRules: { minimumTerms, maximumTerms, minimumDurationDays, maximumDurationDays, minimumGapDays, maximumGapDays },
    registrationWindowDays, examinationWindowDays, holidays
  };
}
