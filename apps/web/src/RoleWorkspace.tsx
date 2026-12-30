import { useMemo, useState } from "react";
import { ROLE_WORKSPACES, filterRoleWorkspaceGroups, type RoleWorkspaceRoute, type RoleWorkspaceView } from "./role-workspaces.mjs";

export default function RoleWorkspace({ view, onNavigate }: { view: RoleWorkspaceView; onNavigate: (route: RoleWorkspaceRoute) => void }) {
  const role = ROLE_WORKSPACES[view];
  const [query, setQuery] = useState("");
  const [capability, setCapability] = useState<"all" | "connected" | "partial" | "console" | "workspace">("all");
  const filteredGroups = useMemo(() => filterRoleWorkspaceGroups(role.groups, query, capability), [role.groups, query, capability]);
  const visibleCount = filteredGroups.reduce((total, group) => total + group.items.length, 0);
  return (
    <div className="workspace-stack">
      <section className="panel">
        <p className="eyebrow">ROLE WORKSPACE</p>
        <div className="panel-head"><div><h2>{role.title}</h2><p>{role.description}</p></div></div>
        <div className="inline-note">Destinations enforce their own tenant scope and server-side authorization. Capability labels distinguish API-backed entry points, partial integrations and workspaces awaiting domain APIs.</div>
      </section>
      <section className="panel role-discovery" aria-label="Find role workspace destinations">
        <div className="role-discovery-controls">
          <label>Search destinations<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search academic, finance, tenant…" aria-controls="role-workspace-results" /></label>
          <label>Capability<select value={capability} onChange={event => setCapability(event.target.value as "all" | "connected" | "partial" | "console" | "workspace")}><option value="all">All destinations</option><option value="connected">API-backed entry points</option><option value="partial">Partially connected</option><option value="console">Console UI · API pending</option><option value="workspace">Workspace · API pending</option></select></label>
          <span className="role-result-count" role="status" aria-live="polite">{visibleCount} of {role.groups.reduce((total, group) => total + group.items.length, 0)} destinations</span>
          {(query || capability !== "all") && <button type="button" className="btn secondary" onClick={() => { setQuery(""); setCapability("all"); }}>Clear filters</button>}
        </div>
      </section>
      <div id="role-workspace-results">
      {filteredGroups.map(group => (
        <section className="panel" key={group.id} aria-labelledby={"role-group-" + group.id}>
          <div className="panel-head"><div><h2 id={"role-group-" + group.id}>{group.title}</h2><p>{group.description}</p></div></div>
          <div className="workspace-shortcut-grid">
            {group.items.map(item => (
              <button type="button" className="workspace-shortcut" key={item.id} onClick={() => onNavigate(item.id)}>
                <span>{item.label}</span>
                <small>{item.description}</small>
                <small className={"faculty-capability " + (item.status === "connected" ? "connected" : String(item.status) === "partial" ? "partial" : item.status === "console" ? "console" : "")}>
                  {item.status === "connected" ? "API-backed entry point" : String(item.status) === "partial" ? "Partially connected" : item.status === "console" ? "Console UI present · platform API pending" : "Workspace foundation · domain API pending"}
                </small>
                <b aria-hidden="true">→</b>
              </button>
            ))}
          </div>
        </section>
      ))}
      {filteredGroups.length === 0 && <section className="panel empty role-empty"><h2>No matching destinations</h2><p>Try a different search term or capability filter.</p><button type="button" className="btn secondary" onClick={() => { setQuery(""); setCapability("all"); }}>Clear filters</button></section>}
      </div>
    </div>
  );
}
