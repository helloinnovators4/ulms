import type { WorkspaceId } from "./WorkspaceNavigation";

export const STUDENT_PORTAL_DESTINATIONS: Array<{ id: WorkspaceId; label: string; detail: string; readiness: "partial" | "planned" }> = [
  { id: "student-results", label: "My released results", detail: "Official results released to the signed-in student identity.", readiness: "partial" },
  { id: "student-records", label: "Enrolment & student records", detail: "Student self-registration and identity-bound academic records.", readiness: "partial" },
  { id: "learning-content", label: "My learning", detail: "Learning materials and course learning activities.", readiness: "planned" },
  { id: "assessments", label: "Assessments", detail: "Assessment instructions, submissions and feedback.", readiness: "planned" },
  { id: "timetable-attendance", label: "Timetable & attendance", detail: "Class schedules, attendance and correction requests.", readiness: "planned" },
  { id: "finance", label: "Student finance", detail: "Fees, invoices, receipts, scholarships and payment history.", readiness: "planned" },
  { id: "library", label: "Library services", detail: "Catalogue, loans, renewals and digital resources.", readiness: "planned" },
  { id: "communications", label: "Notices & messages", detail: "Institution announcements and direct communication.", readiness: "planned" },
  { id: "student-services", label: "Student support", detail: "Service requests, support cases and referrals.", readiness: "planned" },
  { id: "notifications", label: "Notifications", detail: "Authenticated notification preferences and messages.", readiness: "planned" },
];

export function StudentPortalWorkspace({ onNavigate }: { onNavigate: (workspace: WorkspaceId) => void }) {
  return (
    <section className="workspace-stack" aria-label="Student portal">
      <header className="panel">
        <p className="eyebrow">LEARNER SELF-SERVICE</p>
        <h1>Student portal</h1>
        <p>Access academic records and student services from one learner-facing workspace. Each destination states its current integration readiness.</p>
      </header>
      <div className="workspace-shortcut-grid">
        {STUDENT_PORTAL_DESTINATIONS.map(destination => (
          <button type="button" className="workspace-shortcut" key={destination.id} onClick={() => onNavigate(destination.id)}>
            <span>{destination.label}</span>
            <small>{destination.detail}</small>
            <b>{destination.readiness === "partial" ? "Partially connected" : "Planned · not yet operational"}</b>
          </button>
        ))}
      </div>
      <p className="inline-note">Planned destinations are navigation placeholders only. They do not imply an available backend workflow or fabricate student, finance or library data.</p>
    </section>
  );
}
