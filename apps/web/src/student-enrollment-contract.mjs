import { isCourseOfferingList } from "./course-offering-contract.mjs";
const ID = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
const ISO = value => typeof value === "string" && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;

export function isStudentOfferingList(value) {
  return isCourseOfferingList(value) && value.items.every(item => item.status === "active");
}

export function isMyEnrollmentList(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      Object.keys(value).some(key => !["items", "limit"].includes(key)) ||
      !Array.isArray(value.items) || value.items.length > 100 ||
      !Number.isInteger(value.limit) || value.limit !== 100) return false;
  const ids = new Set();
  return value.items.every(item => {
    if (!item || typeof item !== "object" || Array.isArray(item) ||
        Object.keys(item).some(key => !["resourceId", "displayName", "parentResourceType", "parentResourceId", "status", "createdAt", "updatedAt"].includes(key)) ||
        !ID(item.resourceId) || ids.has(item.resourceId) ||
        typeof item.displayName !== "string" || item.displayName.length < 1 || item.displayName.length > 200 ||
        item.parentResourceType !== "course_offering" || !ID(item.parentResourceId) ||
        !["active", "archived"].includes(item.status) || !ISO(item.createdAt) || !ISO(item.updatedAt) ||
        Object.hasOwn(item, "studentResourceId") || Object.hasOwn(item, "tenantId") || Object.hasOwn(item, "createdBy")) return false;
    ids.add(item.resourceId);
    return true;
  });
}

export function isStudentEnrollment(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).every(key => ["resourceId", "displayName", "parentResourceType", "parentResourceId", "status", "createdAt", "updatedAt"].includes(key)) &&
    ID(value.resourceId) && typeof value.displayName === "string" && value.displayName.length >= 1 && value.displayName.length <= 200 &&
    value.parentResourceType === "course_offering" && ID(value.parentResourceId) &&
    ["active", "archived"].includes(value.status) && ISO(value.createdAt) && ISO(value.updatedAt));
}
