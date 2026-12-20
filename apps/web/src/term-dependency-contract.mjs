const TYPES = ["timetable", "course-offering", "enrolment", "attendance", "assessment", "finance"];
const isNonBlankString = (value, maxLength) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
const isCanonicalTimestamp = value => {
  if (typeof value !== "string") return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
};
export function isTermDependencyList(value, calendarId, termCode) {
  if (!Array.isArray(value) || value.length > 200) return false;
  const ids = new Set();
  return value.every(item => {
    if (!item || typeof item !== "object" || Array.isArray(item) ||
      !isNonBlankString(item._id, 128) || ids.has(item._id) ||
      item.calendarId !== calendarId || item.termCode !== termCode ||
      !TYPES.includes(item.dependencyType) ||
      !isNonBlankString(item.dependencyId, 160) ||
      !["active", "released"].includes(item.status) ||
      !isNonBlankString(item.createdBy, 256) ||
      !isCanonicalTimestamp(item.createdAt) ||
      (item.status === "released" && (!isNonBlankString(item.releasedBy, 256) ||
        !isCanonicalTimestamp(item.releasedAt)))
    ) return false;
    ids.add(item._id);
    return true;
  });
}
export function hasDuplicateTermDependencyIds(existing, incoming) {
  const seen = new Set(existing);
  for (const item of incoming) {
    if (seen.has(item._id)) return true;
    seen.add(item._id);
  }
  return false;
}

export function isTermDependencyMutationResult(value, calendarId, termCode, expected) {
  if (!isTermDependencyList([value], calendarId, termCode)) return false;
  if (!expected || typeof expected !== "object" || Array.isArray(expected)) return false;
  return Object.entries(expected).every(([key, expectedValue]) => Object.is(value[key], expectedValue));
}

export function isTermDependencyReleaseResult(value, dependencyId) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === 2 &&
    Object.keys(value).every(key => key === "dependencyId" || key === "status") &&
    value.dependencyId === dependencyId && value.status === "released";
}
