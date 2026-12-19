const ID = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
const ISO_DATE = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const ISO = value => typeof value === "string" && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;

export function isAcademicProgramList(value) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Array.isArray(value.items) && value.items.length <= 100 &&
    value.items.every(item => item && typeof item === "object" && !Array.isArray(item) &&
      Object.keys(item).every(key => ["_id", "tenantId", "resourceType", "resourceId", "displayName", "parentResourceType", "parentResourceId", "status", "createdAt", "updatedAt"].includes(key)) &&
      item.resourceType === "academic_program" && ID(item.resourceId) &&
      typeof item.displayName === "string" && item.displayName.length > 0 && item.status === "active");
}

export function isFacultyResourceList(value) {
  return !!value && typeof value === "object" && !Array.isArray(value) && Array.isArray(value.items) &&
    value.items.length <= 100 && value.items.every(item => item && typeof item === "object" &&
      Object.keys(item).every(key => ["_id", "tenantId", "resourceType", "resourceId", "displayName", "parentResourceType", "parentResourceId", "status", "createdAt", "updatedAt"].includes(key)) &&
      item.resourceType === "faculty" && ID(item.resourceId) && typeof item.displayName === "string" && item.status === "active");
}

export function isAcademicCourseCatalog(value) {
  return !!value && typeof value === "object" && !Array.isArray(value) && Array.isArray(value.items) &&
    value.items.length <= 100 && value.items.every(item => item && typeof item === "object" &&
      ID(item._id) && typeof item.code === "string" && typeof item.title === "string" &&
      typeof item.credits === "number" && Number.isFinite(item.credits) && item.credits > 0 &&
      item.status === "active");
}

export function isCurriculumList(value, programId) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).some(key => !["programId", "items"].includes(key)) ||
      value.programId !== programId || !Array.isArray(value.items) || value.items.length > 100) return false;
  const versions = new Set();
  const ids = new Set();
  return value.items.every(item => {
    if (!item || typeof item !== "object" || Array.isArray(item) ||
        Object.keys(item).some(key => !["_id", "programId", "version", "title", "description", "effectiveFrom", "effectiveTo", "requirements", "status", "updatedBy", "createdAt", "updatedAt", "publishedAt", "publishedBy", "retiredAt", "retiredBy", "retirementReason"].includes(key)) ||
        !ID(item._id) || ids.has(item._id) || item.programId !== programId ||
        !Number.isInteger(item.version) || item.version < 1 || versions.has(item.version) ||
        typeof item.title !== "string" || item.title.length < 2 ||
        !ISO_DATE(item.effectiveFrom) ||
        (item.effectiveTo !== undefined && item.effectiveTo !== null &&
          (!ISO_DATE(item.effectiveTo) || item.effectiveTo < item.effectiveFrom)) ||
        (item.publishedAt !== undefined && !ISO(item.publishedAt)) ||
        (item.retiredAt !== undefined && !ISO(item.retiredAt)) ||
        !["draft", "published", "retired"].includes(item.status) ||
        !ISO(item.createdAt) || !ISO(item.updatedAt) || !Array.isArray(item.requirements) ||
        item.requirements.length < 1 || item.requirements.length > 500) return false;
    ids.add(item._id); versions.add(item.version);
    const courses = new Set();
    return item.requirements.every(req => {
      if (!req || typeof req !== "object" || Array.isArray(req) ||
          Object.keys(req).some(key => !["courseId", "requirementType", "credits", "groupCode"].includes(key)) ||
          !ID(req.courseId) || courses.has(req.courseId) ||
          !["required", "elective"].includes(req.requirementType) ||
          typeof req.credits !== "number" || !Number.isFinite(req.credits) || req.credits <= 0 ||
          (req.requirementType === "required" ? req.groupCode !== undefined :
            typeof req.groupCode !== "string" || !/^[A-Z0-9_-]{2,32}$/.test(req.groupCode))) return false;
      courses.add(req.courseId);
      return true;
    });
  });
}


export function isCurriculumMutationResult(value, programId, expected, curriculumId, status) {
  if (!isCurriculumList({ programId, items: [value] }, programId)) return false;
  if (curriculumId !== undefined && value._id !== curriculumId) return false;
  if (status !== undefined && value.status !== status) return false;
  if (!expected || typeof expected !== "object" || Array.isArray(expected)) return false;
  return Object.entries(expected).every(([key, expectedValue]) => {
    if (key === "requirements") {
      return Array.isArray(expectedValue) && Array.isArray(value.requirements) &&
        expectedValue.length === value.requirements.length &&
        expectedValue.every((item, index) => {
          const actual = value.requirements[index];
          return !!actual && ["courseId", "requirementType", "credits", "groupCode"]
            .every(field => Object.is(actual[field], item[field]));
        });
    }
    return Object.is(value[key], expectedValue);
  });
}
