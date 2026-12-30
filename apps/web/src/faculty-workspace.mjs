export const FACULTY_WORKSPACE_GROUPS = Object.freeze([
  Object.freeze({
    id: "teaching",
    title: "Teaching & assessment",
    description: "Course delivery and assessment activities.",
    items: Object.freeze([
      Object.freeze({ id: "learning", label: "Learning spaces", description: "API-backed assignment publishing, student submissions, resubmissions and instructor feedback; broader course content, attendance and discussion workflows remain pending.", status: "partial" }),
      Object.freeze({ id: "assessment", label: "Assessment", description: "Gradebook assessment, marking, moderation and result publication are API-backed; assignment submissions and instructor feedback are available in Learning. Integrated assessment-to-gradebook linkage remains pending.", status: "partial" }),
      Object.freeze({ id: "gradebook", label: "Gradebook", description: "Assessment definitions and controlled opening.", status: "connected" })
    ])
  }),
  Object.freeze({
    id: "academic",
    title: "Academic responsibilities",
    description: "Academic structures and institutional communication.",
    items: Object.freeze([
      Object.freeze({ id: "calendar", label: "Academic calendars", description: "Published academic years and terms.", status: "connected" }),
      Object.freeze({ id: "organizations", label: "Academic organizations", description: "Faculty, school and department hierarchy.", status: "connected" }),
      Object.freeze({ id: "courses", label: "Courses & offerings", description: "Tenant-scoped course and course-offering lifecycle through the academic API.", status: "connected" }),
      Object.freeze({ id: "students", label: "Student records", description: "Authorized student record workspace.", status: "workspace" }),
      Object.freeze({ id: "staff", label: "Staff & faculty profiles", description: "Tenant-scoped staff profile read and optimistic update APIs are available by staff resource ID; directory search, identity-link provisioning, employment lifecycle, approvals and credential management remain pending.", status: "partial" }),
      Object.freeze({ id: "records", label: "Grades & transcripts", description: "Academic records and transcript services.", status: "workspace" }),
      Object.freeze({ id: "communications", label: "Communications", description: "Notices and institution messaging.", status: "workspace" })
    ])
  })
]);

export function getFacultyWorkspaceRoutes(groups = FACULTY_WORKSPACE_GROUPS) {
  return groups.flatMap(group => group.items.map(item => item.id));
}

export function filterFacultyWorkspaceGroups(groups = FACULTY_WORKSPACE_GROUPS, query = "", status = "all") {
  const normalized = typeof query === "string" ? query.trim().toLocaleLowerCase() : "";
  const allowedStatus = status === "connected" || status === "partial" || status === "workspace" ? status : "all";
  return groups.map(group => {
    const groupMatches = normalized && [group.title, group.description, group.id].some(value => value.toLocaleLowerCase().includes(normalized));
    const items = group.items.filter(item => {
      if (allowedStatus !== "all" && item.status !== allowedStatus) return false;
      if (!normalized || groupMatches) return true;
      return [item.id, item.label, item.description, item.status].some(value => value.toLocaleLowerCase().includes(normalized));
    });
    return { ...group, items };
  }).filter(group => group.items.length > 0);
}
