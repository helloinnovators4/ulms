const TYPES = ["timetable", "course-offering", "enrolment", "attendance", "assessment", "finance"];
export function isTermDependencyList(value, calendarId, termCode) {
  if (!Array.isArray(value) || value.length > 200) return false;
  const ids = new Set();
  return value.every(item => {
    if (!item || typeof item !== "object" || Array.isArray(item) ||
      typeof item._id !== "string" || !item._id || ids.has(item._id) ||
      item.calendarId !== calendarId || item.termCode !== termCode ||
      !TYPES.includes(item.dependencyType) ||
      typeof item.dependencyId !== "string" || !item.dependencyId ||
      !["active", "released"].includes(item.status) ||
      typeof item.createdBy !== "string" ||
      typeof item.createdAt !== "string" || !Number.isFinite(Date.parse(item.createdAt)) ||
      (item.status === "released" && (typeof item.releasedBy !== "string" ||
        typeof item.releasedAt !== "string" || !Number.isFinite(Date.parse(item.releasedAt))))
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
