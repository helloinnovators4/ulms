import { useMemo, useState } from "react";
import { FACULTY_WORKSPACE_GROUPS, filterFacultyWorkspaceGroups, type FacultyWorkspaceRoute } from "./faculty-workspace.mjs";

export default function FacultyWorkspace({ onNavigate }: { onNavigate: (view: FacultyWorkspaceRoute) => void }) {
  const [query, setQuery] = useState("");
  const [capability, setCapability] = useState<"all" | "connected" | "partial" | "workspace">("all");
  const filteredGroups = useMemo(() => filterFacultyWorkspaceGroups(FACULTY_WORKSPACE_GROUPS, query, capability), [query, capability]);
  const visibleCount = filteredGroups.reduce((total, group) => total + group.items.length, 0);
  return (
    <div className="workspace-stack">
      <section className="panel">
        <p className="eyebrow">ROLE WORKSPACE</p>
        <div className="panel-head">
          <div><h2>Faculty workspace</h2><p>Teaching, assessment and academic responsibilities in one navigable workspace.</p></div>
          <span className="pill"><i />Faculty role workspace</span>
        </div>
        <div className="inline-note">Each destination applies its own tenant scope and server-side permission checks. A navigation link does not grant access or imply that an underlying workflow is implemented.</div>
      </section>
      <section className="panel faculty-discovery" aria-label="Find faculty workspace destinations">
        <div className="faculty-discovery-controls">
          <label>Search destinations<input type="search" aria-label="Search faculty workspace destinations" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search teaching, Gradebook, records…" aria-controls="faculty-workspace-results" /></label>
          <label>Capability<select aria-label="Filter faculty destinations by capability" value={capability} onChange={event => setCapability(event.target.value as "all" | "connected" | "partial" | "workspace")}><option value="all">All destinations</option><option value="connected">API-backed entry points</option><option value="partial">Partially connected</option><option value="workspace">API pending</option></select></label>
          <span className="faculty-result-count" role="status" aria-live="polite">{visibleCount} of {FACULTY_WORKSPACE_GROUPS.reduce((total, group) => total + group.items.length, 0)} destinations</span>
          {(query || capability !== "all") && <button type="button" className="btn secondary" onClick={() => { setQuery(""); setCapability("all"); }}>Clear filters</button>}
        </div>
      </section>
      <div id="faculty-workspace-results">
      {filteredGroups.map(group => (
        <section className="panel" key={group.id} aria-labelledby={"faculty-group-" + group.id}>
          <div className="panel-head"><div><h2 id={"faculty-group-" + group.id}>{group.title}</h2><p>{group.description}</p></div></div>
          <div className="workspace-shortcut-grid">
            {group.items.map(item => (
              <button type="button" className="workspace-shortcut" key={item.id} onClick={() => onNavigate(item.id)}>
                <span>{item.label}</span>
                <small>{item.description}</small>
                <small className={"faculty-capability " + (item.status === "connected" ? "connected" : String(item.status) === "partial" ? "partial" : "")}>
                  {item.status === "connected" ? "API-backed entry point" : String(item.status) === "partial" ? "Partially connected · additional domain workflows pending" : "Workspace foundation · domain API pending"}
                </small>
                <b aria-hidden="true">→</b>
              </button>
            ))}
          </div>
        </section>
      ))}
      {filteredGroups.length === 0 && <section className="panel empty faculty-empty"><h2>No matching destinations</h2><p>Try a different search term or select “All destinations”.</p><button type="button" className="btn secondary" onClick={() => { setQuery(""); setCapability("all"); }}>Clear filters</button></section>}
      </div>
    </div>
  );
}
