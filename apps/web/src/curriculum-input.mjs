const DATE = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const fail = code => { throw new TypeError(code); };

export function buildCurriculumDraftPayload(input, activeCourses) {
  if (!input || typeof input !== "object" || Array.isArray(input)) fail("CURRICULUM_INPUT_INVALID");
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const effectiveFrom = input.effectiveFrom;
  const effectiveTo = typeof input.effectiveTo === "string" && input.effectiveTo.trim() ? input.effectiveTo.trim() : null;
  if (title.length < 2 || title.length > 160) fail("CURRICULUM_TITLE_INVALID");
  if (description.length > 2000) fail("CURRICULUM_DESCRIPTION_INVALID");
  if (!DATE(effectiveFrom) || (effectiveTo !== null && (!DATE(effectiveTo) || effectiveTo < effectiveFrom))) fail("CURRICULUM_DATE_RANGE_INVALID");
  if (!Array.isArray(activeCourses)) fail("CURRICULUM_COURSES_INVALID");
  if (!Array.isArray(input.requirements) || input.requirements.length < 1 || input.requirements.length > 500) fail("CURRICULUM_REQUIREMENTS_INVALID");

  const byId = new Map(activeCourses.filter(course => course && course.status === "active" &&
    typeof course._id === "string" && Number.isFinite(course.credits) && course.credits > 0).map(course => [course._id, course]));
  const seen = new Set();
  const requirements = input.requirements.map(item => {
    if (!item || typeof item !== "object" || Array.isArray(item)) fail("CURRICULUM_REQUIREMENT_INVALID");
    const courseId = typeof item.courseId === "string" ? item.courseId.trim() : "";
    const course = byId.get(courseId);
    if (!course || seen.has(courseId)) fail("CURRICULUM_COURSE_SELECTION_INVALID");
    if (item.requirementType !== "required" && item.requirementType !== "elective") fail("CURRICULUM_REQUIREMENT_TYPE_INVALID");
    seen.add(courseId);
    if (item.requirementType === "required") return { courseId, requirementType: "required", credits: course.credits };
    const groupCode = typeof item.groupCode === "string" ? item.groupCode.trim().toUpperCase() : "";
    if (!/^[A-Z0-9_-]{2,32}$/.test(groupCode)) fail("CURRICULUM_ELECTIVE_GROUP_INVALID");
    return { courseId, requirementType: "elective", credits: course.credits, groupCode };
  });

  return { title, description, effectiveFrom, effectiveTo, requirements };
}
