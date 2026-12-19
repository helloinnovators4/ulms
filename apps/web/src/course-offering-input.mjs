const fail = code => { throw new TypeError(code); };
const ID = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
const iso = value => typeof value === "string" && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const normalizedCode = value => typeof value === "string" ? value.trim().toUpperCase() : "";

export function buildCoursePayload(input, expectedUpdatedAt) {
  if (!input || typeof input !== "object" || Array.isArray(input)) fail("COURSE_INPUT_INVALID");
  const code = normalizedCode(input.code);
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const credits = Number(input.credits);
  const departmentId = input.departmentId == null || input.departmentId === "" ? null : String(input.departmentId).trim();
  if (!/^[A-Z0-9][A-Z0-9_-]{1,63}$/.test(code)) fail("COURSE_CODE_INVALID");
  if (title.length < 2 || title.length > 160) fail("COURSE_TITLE_INVALID");
  if (description.length > 2000) fail("COURSE_DESCRIPTION_INVALID");
  if (!Number.isFinite(credits) || credits <= 0 || credits > 60) fail("COURSE_CREDITS_INVALID");
  if (departmentId !== null && !ID(departmentId)) fail("COURSE_DEPARTMENT_INVALID");
  const payload = { code, title, credits, description, ...(departmentId ? { departmentId } : {}) };
  if (expectedUpdatedAt !== undefined) {
    if (!iso(expectedUpdatedAt)) fail("COURSE_VERSION_INVALID");
    payload.expectedUpdatedAt = expectedUpdatedAt;
  }
  return payload;
}

export function buildCourseOfferingPayload(input, expectedUpdatedAt) {
  if (!input || typeof input !== "object" || Array.isArray(input)) fail("OFFERING_INPUT_INVALID");
  const code = normalizedCode(input.code);
  const organizationId = typeof input.organizationId === "string" ? input.organizationId.trim() : "";
  const maxEnrollmentInput = input.maxEnrollment == null || input.maxEnrollment === "" ? null : Number(input.maxEnrollment);
  if (!/^[A-Z0-9][A-Z0-9_-]{1,63}$/.test(code)) fail("OFFERING_CODE_INVALID");
  if (!ID(organizationId)) fail("OFFERING_ORGANIZATION_INVALID");
  if (maxEnrollmentInput !== null && (!Number.isSafeInteger(maxEnrollmentInput) || maxEnrollmentInput < 1 || maxEnrollmentInput > 100000)) fail("OFFERING_CAPACITY_INVALID");
  const payload = { code, organizationId, maxEnrollment: maxEnrollmentInput };
  if (expectedUpdatedAt !== undefined) {
    if (!iso(expectedUpdatedAt)) fail("OFFERING_VERSION_INVALID");
    payload.expectedUpdatedAt = expectedUpdatedAt;
  } else {
    const courseId = typeof input.courseId === "string" ? input.courseId.trim() : "";
    const calendarId = typeof input.calendarId === "string" ? input.calendarId.trim() : "";
    const termCode = typeof input.termCode === "string" ? input.termCode.trim().toUpperCase() : "";
    if (!ID(courseId)) fail("OFFERING_COURSE_INVALID");
    if (!ID(calendarId)) fail("OFFERING_CALENDAR_INVALID");
    if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(termCode)) fail("OFFERING_TERM_INVALID");
    payload.courseId = courseId;
    payload.calendarId = calendarId;
    payload.termCode = termCode;
  }
  return payload;
}
