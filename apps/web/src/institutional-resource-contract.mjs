export const INSTITUTIONAL_RESOURCE_TYPES = Object.freeze([
  "student", "enrollment", "staff", "course_offering",
  "academic_program", "organization", "department", "faculty"
]);

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

export function isInstitutionalResource(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value) &&
    typeof value._id === "string" && IDENTIFIER.test(value._id) &&
    INSTITUTIONAL_RESOURCE_TYPES.includes(value.resourceType) &&
    typeof value.resourceId === "string" && IDENTIFIER.test(value.resourceId) &&
    typeof value.displayName === "string" && value.displayName.length > 0 &&
    (value.status === "active" || value.status === "archived") &&
    typeof value.tenantId === "string" && IDENTIFIER.test(value.tenantId) &&
    typeof value.createdAt === "string" && Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === "string" && Number.isFinite(Date.parse(value.updatedAt)) &&
    (value.parentResourceType === undefined || INSTITUTIONAL_RESOURCE_TYPES.includes(value.parentResourceType)) &&
    (value.parentResourceId === undefined || (typeof value.parentResourceId === "string" && IDENTIFIER.test(value.parentResourceId))) &&
    ((value.parentResourceType === undefined) === (value.parentResourceId === undefined)) &&
    value.studentResourceId === undefined &&
    !Object.prototype.hasOwnProperty.call(value, "createdBy"));
}

export function isInstitutionalResourceList(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value) &&
    Number.isInteger(value.limit) && value.limit >= 1 && value.limit <= 100 &&
    Array.isArray(value.items) && value.items.length <= value.limit &&
    value.items.every(isInstitutionalResource) &&
    new Set(value.items.map(item => item._id)).size === value.items.length);
}

export function buildInstitutionalResourcePayload(input) {
  const resourceType = typeof input?.resourceType === "string" ? input.resourceType : "";
  const resourceId = typeof input?.resourceId === "string" ? input.resourceId.trim() : "";
  const displayName = typeof input?.displayName === "string" ? input.displayName.trim() : "";
  const parentResourceType = typeof input?.parentResourceType === "string" ? input.parentResourceType : "";
  const parentResourceId = typeof input?.parentResourceId === "string" ? input.parentResourceId.trim() : "";
  const studentResourceId = typeof input?.studentResourceId === "string" ? input.studentResourceId.trim() : "";
  if (!INSTITUTIONAL_RESOURCE_TYPES.includes(resourceType)) throw new Error("RESOURCE_TYPE_INVALID");
  if (!IDENTIFIER.test(resourceId)) throw new Error("RESOURCE_ID_INVALID");
  if (!displayName || displayName.length > 200) throw new Error("RESOURCE_NAME_INVALID");
  if (Boolean(parentResourceType) !== Boolean(parentResourceId)) throw new Error("RESOURCE_PARENT_INCOMPLETE");
  if (parentResourceType && !INSTITUTIONAL_RESOURCE_TYPES.includes(parentResourceType)) throw new Error("RESOURCE_PARENT_TYPE_INVALID");
  if (parentResourceId && !IDENTIFIER.test(parentResourceId)) throw new Error("RESOURCE_PARENT_ID_INVALID");
  if (parentResourceId === resourceId && parentResourceType === resourceType) throw new Error("RESOURCE_SELF_PARENT");
  if (input?.studentResourceId !== undefined) {
    if (resourceType !== "enrollment") throw new Error("RESOURCE_STUDENT_LINK_TYPE_INVALID");
    if (!IDENTIFIER.test(studentResourceId)) throw new Error("RESOURCE_STUDENT_LINK_INVALID");
  }
  return {
    resourceType, resourceId, displayName,
    ...(parentResourceType ? { parentResourceType, parentResourceId } : {}),
    ...(input?.studentResourceId !== undefined ? { studentResourceId } : {})
  };
}


export function isInstitutionalResourceMutationResult(value, expected) {
  if (!isInstitutionalResource(value) || !expected || typeof expected !== "object" || Array.isArray(expected)) return false;
  return Object.entries(expected).every(([key, expectedValue]) => Object.is(value[key], expectedValue));
}

export function isInstitutionalResourceArchiveResult(value, resourceType, resourceId) {
  return !!value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === 4 &&
    Object.keys(value).every(key => ["resourceType", "resourceId", "status", "updatedAt"].includes(key)) &&
    value.resourceType === resourceType && value.resourceId === resourceId &&
    value.status === "archived" && typeof value.updatedAt === "string" &&
    Number.isFinite(Date.parse(value.updatedAt)) && new Date(value.updatedAt).toISOString() === value.updatedAt;
}
