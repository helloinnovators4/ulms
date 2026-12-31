export const STUDENT_DESTINATIONS = Object.freeze([
  { view: "learning", label: "My learning", detail: "Enrolled learning spaces, assignment submissions and instructor feedback.", readiness: "partial" },
  { view: "assessment", label: "Assessments & grades", detail: "Student assignments, submissions and instructor feedback; broader assessment and gradebook-linked results remain pending.", readiness: "partial" },
  { view: "records", label: "Academic records", detail: "Released results are available in this workspace; transcripts and progression services are pending.", readiness: "partial" },
  { view: "timetableAttendance", label: "Timetable & attendance", detail: "Class schedules, attendance records and correction requests.", readiness: "planned" },
  { view: "finance", label: "Student finance", detail: "Fees, invoices, receipts, scholarships and payment history.", readiness: "planned" },
  { view: "library", label: "Library services", detail: "Catalogue search, loans, renewals, reservations and digital resources.", readiness: "planned" },
  { view: "communications", label: "Notices & messages", detail: "Institution announcements, direct messages and notification preferences.", readiness: "planned" },
  { view: "studentServices", label: "Student support", detail: "Service requests, support cases and referrals.", readiness: "planned" }
]);

// Student-facing navigation is an explicit allowlist. Never derive an
// application route directly from a caller-supplied destination string.
const STUDENT_NAVIGATION = Object.freeze({
  learning: Object.freeze({ type: "workspace", target: "learning-content" }),
  assessment: Object.freeze({ type: "workspace", target: "assessments" }),
  records: Object.freeze({ type: "anchor", target: "#student-released-results" }),
  timetableAttendance: Object.freeze({ type: "workspace", target: "timetable-attendance" }),
  finance: Object.freeze({ type: "workspace", target: "finance" }),
  library: Object.freeze({ type: "workspace", target: "library" }),
  communications: Object.freeze({ type: "workspace", target: "communications" }),
  studentServices: Object.freeze({ type: "workspace", target: "student-services" })
});

export function getStudentDestinationNavigation(destination) {
  if (!destination || typeof destination !== "object" || Array.isArray(destination) ||
      typeof destination.view !== "string" ||
      !Object.hasOwn(STUDENT_NAVIGATION, destination.view)) {
    return null;
  }
  return STUDENT_NAVIGATION[destination.view];
}
