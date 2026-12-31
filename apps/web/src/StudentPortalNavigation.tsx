import { STUDENT_DESTINATIONS, getStudentDestinationNavigation } from "./student-portal-navigation.mjs";

export default function StudentPortalNavigation({ onNavigate }: { onNavigate: (view: string) => void }) {
  return (
    <section className="workspace-shortcut-section" aria-label="Student workspace destinations">
      <div className="panel-head">
        <div>
          <h2>Student services</h2>
          <p>Open the academic and campus services available from your student workspace.</p>
        </div>
      </div>
      <div className="workspace-shortcut-grid">
        {STUDENT_DESTINATIONS.map(destination => {
          const navigation = getStudentDestinationNavigation(destination);
          if (!navigation) return null;
          return navigation.type === "anchor" ? (
            <a className="workspace-shortcut" href={navigation.target} key={destination.view}>
              <span>{destination.label}</span>
              <small>{destination.detail}</small>
              <b>View released results</b>
            </a>
          ) : (
            <button type="button" className="workspace-shortcut" key={destination.view} onClick={() => onNavigate(navigation.target)}>
              <span>{destination.label}</span>
              <small>{destination.detail}</small>
              <b>{destination.readiness === "partial" ? "Partially connected" : "Coming as services are integrated"}</b>
            </button>
          );
        })}
      </div>
      <p className="inline-note">Readiness labels are explicit: destinations marked planned open their scoped workspace but do not imply that a backend workflow is available. Student assessment navigation opens the student Learning workspace, never the staff Gradebook. No sample student, financial or library data is fabricated.</p>
    </section>
  );
}
