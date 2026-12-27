const ISO = value => typeof value === "string" && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const ID = value => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value);
const COURSE_STATUSES = ["draft", "active", "archived"];
const OFFERING_STATUSES = ["draft", "active", "closed", "completed", "cancelled"];

export function isAcademicCourseList(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      !Array.isArray(value.items) || value.items.length > 100 ||
      !Number.isInteger(value.limit) || value.limit < 1 || value.limit > 100) return false;
  const ids = new Set();
  return value.items.every(course => {
    if (!course || typeof course !== "object" || Array.isArray(course) ||
        !ID(course._id) || ids.has(course._id) || !ID(course.tenantId) ||
        typeof course.code !== "string" || !/^[A-Z0-9][A-Z0-9_-]{1,63}$/.test(course.code) ||
        typeof course.title !== "string" || course.title.trim().length < 2 ||
        typeof course.credits !== "number" || !Number.isFinite(course.credits) || course.credits <= 0 || course.credits > 60 ||
        !COURSE_STATUSES.includes(course.status) || !Number.isInteger(course.version) || course.version < 1 ||
        !ID(course.createdBy) || !ID(course.updatedBy) || !ISO(course.createdAt) || !ISO(course.updatedAt) ||
        (course.description !== undefined && (typeof course.description !== "string" || course.description.length > 2000)) ||
        (course.departmentId !== undefined && !ID(course.departmentId))) return false;
    ids.add(course._id);
    return true;
  });
}

export function isCourseOfferingList(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      !Array.isArray(value.items) || value.items.length > 100 ||
      !Number.isInteger(value.limit) || value.limit < 1 || value.limit > 100) return false;
  const ids = new Set();
  return value.items.every(offering => {
    if (!offering || typeof offering !== "object" || Array.isArray(offering) ||
        !ID(offering._id) || ids.has(offering._id) || !ID(offering.tenantId) ||
        (offering.code !== undefined && (typeof offering.code !== "string" || !/^[A-Z0-9][A-Z0-9_-]{1,63}$/.test(offering.code))) ||
        (offering.title !== undefined && (typeof offering.title !== "string" || offering.title.trim().length < 2)) ||
        (offering.courseId !== undefined && !ID(offering.courseId)) ||
        (offering.academicTermId !== undefined && (typeof offering.academicTermId !== "string" || offering.academicTermId.length < 3 || offering.academicTermId.length > 128)) ||
        (offering.organizationId !== undefined && !ID(offering.organizationId)) ||
        !OFFERING_STATUSES.includes(offering.status) ||
        (offering.gradebookGuardRevision !== undefined && (!Number.isSafeInteger(offering.gradebookGuardRevision) || offering.gradebookGuardRevision < 0)) ||
        (offering.maxEnrollment !== undefined && offering.maxEnrollment !== null && (!Number.isSafeInteger(offering.maxEnrollment) || offering.maxEnrollment < 1 || offering.maxEnrollment > 100000)) ||
        !ISO(offering.createdAt) || !ISO(offering.updatedAt)) return false;
    ids.add(offering._id);
    return true;
  });
}


function matchesExpected(record, expected) {
  return expected && typeof expected === "object" && !Array.isArray(expected) &&
    Object.entries(expected).every(([key, value]) => Object.is(record[key], value));
}

export function isAcademicCourseMutationResult(value, expected) {
  return isAcademicCourseList({ items: [value], limit: 1 }) && matchesExpected(value, expected);
}

export function isCourseOfferingMutationResult(value, expected) {
  return isCourseOfferingList({ items: [value], limit: 1 }) && matchesExpected(value, expected);
}

export function isCourseOfferingLifecycleResult(value, resourceId, status) {
  return isCourseOfferingList({ items: [value], limit: 1 }) &&
    value._id === resourceId && value.status === status;
}


export function isSingleTenantAcademicRegistryPair(courseList, offeringList) {
  if (!isAcademicCourseList(courseList) || !isCourseOfferingList(offeringList)) return false;
  const tenantIds = new Set([
    ...courseList.items.map(item => item.tenantId),
    ...offeringList.items.map(item => item.tenantId)
  ]);
  return tenantIds.size <= 1;
}
