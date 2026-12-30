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

export function getStudentDestinationNavigation(destination) {
  if (destination.view === "records") {
    return Object.freeze({ type: "anchor", target: "#student-released-results" });
  }
  return Object.freeze({
    type: "workspace",
    target: destination.view === "assessment" ? "learning" : destination.view
  });
}
