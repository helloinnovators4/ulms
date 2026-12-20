const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const isCanonicalTimestamp = value => {
  if (typeof value !== "string") return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
};
const isDateValue = value => {
  if (typeof value !== "string") return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
};
const isValidTimezone = value => {
  if (typeof value !== "string" || value.trim().length === 0 || value.length > 100) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format(0);
    return true;
  } catch {
    return false;
  }
};
const isHoliday = value => isRecord(value) &&
  typeof value.code === "string" && /^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(value.code) &&
  typeof value.name === "string" && value.name.trim().length >= 2 && value.name.length <= 120 &&
  isDateValue(value.startDate) && isDateValue(value.endDate) && value.endDate >= value.startDate;

export function isPolicyList(value) {
  return Array.isArray(value) && value.every(item => {
    if (!isRecord(item) ||
      typeof item._id !== "string" || item._id.length === 0 ||
      typeof item.policyCode !== "string" || !/^[A-Z0-9_-]{2,32}$/.test(item.policyCode) ||
      !Number.isInteger(item.version) || item.version <= 0 ||
      typeof item.name !== "string" || item.name.trim().length < 2 || item.name.length > 120 ||
      !["draft", "published", "retired"].includes(item.status) ||
      !isValidTimezone(item.timezone) ||
      !isDateValue(item.effectiveFrom) ||
      !(item.effectiveTo === null || (isDateValue(item.effectiveTo) && item.effectiveTo > item.effectiveFrom)) ||
      !isRecord(item.academicYearBoundary) ||
      !Number.isInteger(item.academicYearBoundary.month) || item.academicYearBoundary.month < 1 || item.academicYearBoundary.month > 12 ||
      !Number.isInteger(item.academicYearBoundary.day) || item.academicYearBoundary.day < 1 || item.academicYearBoundary.day > 31 ||
      !isRecord(item.termRules) ||
      !["minimumTerms","maximumTerms","minimumDurationDays","maximumDurationDays","minimumGapDays","maximumGapDays"].every(key => Number.isInteger(item.termRules[key])) ||
      item.termRules.minimumTerms < 1 || item.termRules.maximumTerms < item.termRules.minimumTerms || item.termRules.maximumTerms > 50 ||
      item.termRules.minimumDurationDays < 1 || item.termRules.maximumDurationDays < item.termRules.minimumDurationDays || item.termRules.maximumDurationDays > 3650 ||
      item.termRules.minimumGapDays < 0 || item.termRules.maximumGapDays < item.termRules.minimumGapDays || item.termRules.maximumGapDays > 3650 ||
      !Number.isInteger(item.registrationWindowDays) || item.registrationWindowDays < 0 || item.registrationWindowDays > 3650 ||
      !Number.isInteger(item.examinationWindowDays) || item.examinationWindowDays < 0 || item.examinationWindowDays > 3650 ||
      !Array.isArray(item.holidays) || item.holidays.length > 200 || !item.holidays.every(isHoliday) ||
      new Set(item.holidays.map(holiday => holiday.code)).size !== item.holidays.length ||
      !isCanonicalTimestamp(item.createdAt) ||
      (item.updatedAt !== undefined && !isCanonicalTimestamp(item.updatedAt))) return false;
    const boundary = new Date(Date.UTC(2000, item.academicYearBoundary.month - 1, item.academicYearBoundary.day));
    return boundary.getUTCMonth() === item.academicYearBoundary.month - 1 &&
      boundary.getUTCDate() === item.academicYearBoundary.day;
  });
}

export function isPolicyAuditPage(value) {
  return Array.isArray(value) && value.every(item =>
    isRecord(item) &&
    typeof item._id === "string" && item._id.length > 0 &&
    typeof item.policyId === "string" && item.policyId.length > 0 &&
    typeof item.policyCode === "string" && /^[A-Z0-9_-]{2,32}$/.test(item.policyCode) &&
    Number.isInteger(item.version) && item.version > 0 &&
    ["draft-created", "draft-updated", "published", "retired"].includes(item.action) &&
    typeof item.actorId === "string" && item.actorId.length > 0 &&
    isCanonicalTimestamp(item.occurredAt) &&
    (item.reason === undefined || typeof item.reason === "string")
  );
}

export function policyAuditCursor(page) {
  if (!Array.isArray(page) || page.length === 0) return null;
  const last = page[page.length - 1];
  if (!last || typeof last.occurredAt !== "string" || typeof last._id !== "string") return null;
  return { before: last.occurredAt, beforeId: last._id };
}

export function policyAuditHasDuplicateIds(existing, incoming) {
  const seen = new Set(existing);
  for (const item of incoming) {
    if (seen.has(item._id)) return true;
    seen.add(item._id);
  }
  return false;
}

export function isPolicyMutationResult(value, expected, policyId, status) {
  if (!isPolicyList([value])) return false;
  if (policyId !== undefined && value._id !== policyId) return false;
  if (status !== undefined && value.status !== status) return false;
  return !!expected && typeof expected === "object" && !Array.isArray(expected) &&
    Object.entries(expected).every(([key, expectedValue]) => {
      if (key === "academicYearBoundary" || key === "termRules") {
        if (!expectedValue || typeof expectedValue !== "object" || Array.isArray(expectedValue)) return false;
        const actual = value[key];
        return !!actual && typeof actual === "object" &&
          Object.entries(expectedValue).every(([nested, nestedValue]) => Object.is(actual[nested], nestedValue));
      }
      if (key === "holidays") {
        if (!Array.isArray(expectedValue)) return false;
        return Array.isArray(value.holidays) && value.holidays.length === expectedValue.length &&
          value.holidays.every((holiday, index) => {
            const expectedHoliday = expectedValue[index];
            return !!expectedHoliday && typeof expectedHoliday === "object" &&
              ["code", "name", "startDate", "endDate"].every(field => Object.is(holiday[field], expectedHoliday[field]));
          });
      }
      return Object.is(value[key], expectedValue);
    });
}
