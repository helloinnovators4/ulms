const fail = code => { throw new TypeError(code); };
const dateOnly = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const text = (value, min, max) => typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
const timezoneValid = value => {
  if (!text(value, 1, 100)) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: value.trim() }); return true; }
  catch { return false; }
};

function normalizeTerms(terms, startDate, endDate) {
  if (!Array.isArray(terms) || terms.length < 1 || terms.length > 50) fail("CALENDAR_TERMS_INVALID");
  const codes = new Set();
  const normalized = terms.map(term => {
    if (!term || typeof term !== "object" || Array.isArray(term)) fail("CALENDAR_TERM_INVALID");
    const code = typeof term.code === "string" ? term.code.trim().toUpperCase() : "";
    const name = typeof term.name === "string" ? term.name.trim() : "";
    const start = typeof term.startDate === "string" ? term.startDate.trim().slice(0, 10) : "";
    const end = typeof term.endDate === "string" ? term.endDate.trim().slice(0, 10) : "";
    if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(code) || codes.has(code)) fail("CALENDAR_TERM_CODE_INVALID");
    if (!text(name, 2, 120)) fail("CALENDAR_TERM_NAME_INVALID");
    if (!dateOnly(start) || !dateOnly(end) || start > end || start < startDate || end > endDate) fail("CALENDAR_TERM_DATE_INVALID");
    codes.add(code);
    const result = { code, name, startDate: start, endDate: end };
    for (const [fromKey, toKey, codeKey] of [
      ["registrationStartDate", "registrationEndDate", "CALENDAR_REGISTRATION_WINDOW_INVALID"],
      ["examinationStartDate", "examinationEndDate", "CALENDAR_EXAMINATION_WINDOW_INVALID"]
    ]) {
      const from = term[fromKey] == null || term[fromKey] === "" ? null : String(term[fromKey]).slice(0, 10);
      const to = term[toKey] == null || term[toKey] === "" ? null : String(term[toKey]).slice(0, 10);
      if ((from === null) !== (to === null) || (from !== null && (!dateOnly(from) || !dateOnly(to) || from > to))) fail(codeKey);
      if (from !== null) { result[fromKey] = from; result[toKey] = to; }
    }
    return result;
  });
  const ordered = [...normalized].sort((a, b) => a.startDate.localeCompare(b.startDate));
  for (let index = 1; index < ordered.length; index += 1) {
    if (ordered[index].startDate <= ordered[index - 1].endDate) fail("CALENDAR_TERM_OVERLAP");
  }
  return normalized;
}

function validateCalendar(input, terms) {
  if (!input || typeof input !== "object" || Array.isArray(input)) fail("CALENDAR_INPUT_INVALID");
  const academicYearCode = typeof input.academicYearCode === "string" ? input.academicYearCode.trim().toUpperCase() : "";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const timezone = typeof input.timezone === "string" ? input.timezone.trim() : "";
  const startDate = typeof input.startDate === "string" ? input.startDate.trim().slice(0, 10) : "";
  const endDate = typeof input.endDate === "string" ? input.endDate.trim().slice(0, 10) : "";
  if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(academicYearCode)) fail("CALENDAR_CODE_INVALID");
  if (!text(name, 2, 120)) fail("CALENDAR_NAME_INVALID");
  if (!timezoneValid(timezone)) fail("CALENDAR_TIMEZONE_INVALID");
  if (!dateOnly(startDate) || !dateOnly(endDate) || startDate > endDate) fail("CALENDAR_DATE_RANGE_INVALID");
  return { academicYearCode, name, timezone, startDate, endDate, terms: normalizeTerms(terms, startDate, endDate) };
}

export function buildCalendarDraftPayload(input) {
  const validated = validateCalendar(input, input?.terms);
  const policyId = typeof input.policyId === "string" && input.policyId.trim() ? input.policyId.trim() : null;
  return { ...validated, ...(policyId ? { policyId } : {}) };
}

export function buildCalendarMetadataPayload(input, existingTerms = []) {
  const validated = validateCalendar(input, existingTerms);
  return { academicYearCode: validated.academicYearCode, name: validated.name, timezone: validated.timezone,
    startDate: validated.startDate, endDate: validated.endDate };
}

export function buildCalendarTermsPayload(terms, calendar) {
  if (!calendar || typeof calendar !== "object") fail("CALENDAR_CONTEXT_INVALID");
  const validated = validateCalendar({ academicYearCode: calendar.academicYearCode, name: calendar.name,
    timezone: calendar.timezone, startDate: String(calendar.startDate).slice(0, 10),
    endDate: String(calendar.endDate).slice(0, 10) }, terms);
  return validated.terms;
}
