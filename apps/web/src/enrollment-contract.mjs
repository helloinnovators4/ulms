const ID = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
const ISO = value => typeof value === "string" && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;

function isList(value) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Array.isArray(value.items) && value.items.length <= 100 && Number.isInteger(value.limit) &&
    value.limit >= 1 && value.limit <= 100;
}

export function isActiveStudentList(value) {
  return isList(value) && value.items.every(item => item && typeof item === "object" && !Array.isArray(item) &&
    Object.keys(item).every(key => ["_id", "tenantId", "resourceType", "resourceId", "displayName", "parentResourceType", "parentResourceId", "status", "createdAt", "updatedAt"].includes(key)) &&
    item.resourceType === "student" && ID(item.resourceId) && typeof item.displayName === "string" &&
    item.displayName.length > 0 && item.status === "active" && ISO(item.updatedAt) &&
    !Object.hasOwn(item, "studentResourceId") && !Object.hasOwn(item, "createdBy"));
}

export function isActiveCourseOfferingList(value) {
  return isList(value) && value.items.every(item => item && typeof item === "object" && !Array.isArray(item) &&
    Object.keys(item).every(key => ["_id", "tenantId", "code", "title", "courseId", "academicTermId", "organizationId", "status", "gradebookGuardRevision", "createdAt", "updatedAt"].includes(key)) &&
    ID(item._id) && typeof item.code === "string" && typeof item.title === "string" &&
    ID(item.courseId) && typeof item.academicTermId === "string" && ID(item.organizationId) &&
    item.status === "active" && Number.isInteger(item.gradebookGuardRevision) && item.gradebookGuardRevision >= 0 && ISO(item.updatedAt));
}

export function isEnrollmentResourceList(value, offeringId) {
  return isList(value) && value.items.every(item => item && typeof item === "object" && !Array.isArray(item) &&
    Object.keys(item).every(key => ["_id", "tenantId", "resourceType", "resourceId", "displayName", "parentResourceType", "parentResourceId", "status", "createdAt", "updatedAt"].includes(key)) &&
    item.resourceType === "enrollment" && ID(item.resourceId) &&
    item.parentResourceType === "course_offering" && item.parentResourceId === offeringId &&
    typeof item.displayName === "string" && item.displayName.length > 0 &&
    item.status === "active" && ISO(item.updatedAt) &&
    !Object.hasOwn(item, "studentResourceId") && !Object.hasOwn(item, "createdBy"));
}

export function isEnrollmentArchiveResult(value, resourceId) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).every(key => ["resourceType", "resourceId", "status", "updatedAt"].includes(key)) &&
    value.resourceType === "enrollment" && value.resourceId === resourceId &&
    value.status === "archived" && ISO(value.updatedAt);
}
