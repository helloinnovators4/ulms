const iso = value => typeof value === "string" && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;

export function isCalendarList(value) {
  if (!Array.isArray(value)) return false;
  const ids = new Set();
  return value.every(calendar => {
    if (!calendar || typeof calendar !== "object" || Array.isArray(calendar) ||
        typeof calendar._id !== "string" || !calendar._id || ids.has(calendar._id) ||
        typeof calendar.academicYearCode !== "string" || typeof calendar.name !== "string" ||
        typeof calendar.timezone !== "string" || !["draft", "published", "archived"].includes(calendar.status) ||
        !iso(calendar.startDate) || !iso(calendar.endDate) || !iso(calendar.updatedAt) ||
        !Array.isArray(calendar.terms)) return false;
    ids.add(calendar._id);
    const termCodes = new Set();
    for (const term of calendar.terms) {
      if (!term || typeof term !== "object" || typeof term.code !== "string" || !term.code ||
          termCodes.has(term.code) || typeof term.name !== "string" ||
          !["scheduled", "active", "completed", "cancelled"].includes(term.status) ||
          !iso(term.startDate) || !iso(term.endDate) ||
          ["registrationStartDate", "registrationEndDate", "examinationStartDate", "examinationEndDate"].some(key => term[key] !== undefined && !iso(term[key]))) return false;
      termCodes.add(term.code);
    }
    if (calendar.policyRef !== undefined && (!calendar.policyRef || typeof calendar.policyRef.policyId !== "string" ||
        typeof calendar.policyRef.policyCode !== "string" || !Number.isInteger(calendar.policyRef.version))) return false;
    return true;
  });
}

export function isOrganizationList(value) {
  if (!Array.isArray(value)) return false;
  const ids = new Set();
  return value.every(item => {
    if (!item || typeof item !== "object" || Array.isArray(item) ||
        typeof item._id !== "string" || !item._id || ids.has(item._id) ||
        typeof item.code !== "string" || typeof item.name !== "string" ||
        !["campus", "faculty", "school", "department"].includes(item.type) ||
        !["active", "archived"].includes(item.status) ||
        !(item.parentId === null || typeof item.parentId === "string") ||
        !Array.isArray(item.ancestorIds) || !item.ancestorIds.every(id => typeof id === "string") ||
        !Number.isInteger(item.depth) || item.depth < 0 || !iso(item.updatedAt)) return false;
    ids.add(item._id);
    return true;
  });
}

export function hasDuplicateOrganizationIds(items) {
  if (!Array.isArray(items)) return true;
  const ids = new Set();
  for (const item of items) {
    if (!item || typeof item._id !== "string" || ids.has(item._id)) return true;
    ids.add(item._id);
  }
  return false;
}


function matchesExpectedRecord(record, expected) {
  return Object.entries(expected).every(([key, expectedValue]) => {
    if (key === "terms") {
      return Array.isArray(expectedValue) && Array.isArray(record.terms) &&
        expectedValue.length === record.terms.length &&
        expectedValue.every((term, index) => {
          const actual = record.terms[index];
          return !!actual && ["code", "name", "status"].every(field =>
            term[field] === undefined || Object.is(actual[field], term[field])) &&
            ["startDate", "endDate", "registrationStartDate", "registrationEndDate", "examinationStartDate", "examinationEndDate"].every(field =>
              term[field] === undefined || (typeof actual[field] === "string" && actual[field].slice(0, 10) === String(term[field]).slice(0, 10)));
        });
    }
    if (key === "startDate" || key === "endDate") {
      return typeof record[key] === "string" && record[key].slice(0, 10) === String(expectedValue).slice(0, 10);
    }
    if (key === "policyId") return record.policyRef?.policyId === expectedValue;
    if (key === "updatedAfter") return iso(record.updatedAt) && Date.parse(record.updatedAt) > Date.parse(String(expectedValue));
    if (key === "termStatus") return record.terms.some(term => term.code === expected.termCode && term.status === expectedValue);
    if (key === "termCode") return record.terms.some(term => term.code === expectedValue);
    if (key === "ancestorIds") return Array.isArray(record.ancestorIds) && JSON.stringify(record.ancestorIds) === JSON.stringify(expectedValue);
    return Object.is(record[key], expectedValue);
  });
}

export function isCalendarMutationResult(value, expected) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    isCalendarList([value]) && !!expected && typeof expected === "object" &&
    !Array.isArray(expected) && matchesExpectedRecord(value, expected);
}

export function isOrganizationMutationResult(value, expected) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    isOrganizationList([value]) && !!expected && typeof expected === "object" &&
    !Array.isArray(expected) && matchesExpectedRecord(value, expected);
}
