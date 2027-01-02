import { workspaceGroups, type WorkspaceId } from './WorkspaceNavigation';

export function UniversityDashboard({ onNavigate }: { onNavigate: (id: WorkspaceId) => void }) {
  const all = workspaceGroups.flatMap(group => group.items);
  const foundation = all.filter(item => item.status === 'FOUNDATION ONLY').length;
  const planned = all.filter(item => item.status === 'NOT STARTED').length;
  const groups = workspaceGroups.filter(group => group.label !== 'University overview');
  const featured = [
    { id: 'module-catalog' as const, label: '91-module catalogue', detail: 'Programme scope and delivery tracking' },
    { id: 'mac' as const, label: 'Master Admin Console', detail: 'Privileged platform governance' },
    { id: 'mad' as const, label: 'Master Admin Dashboard', detail: 'Platform operations visibility' },
    { id: 'ai-education' as const, label: 'AI education ecosystem', detail: 'Ten connected education products' },
    { id: 'admissions' as const, label: 'Admissions & applicants', detail: 'Applicant intake and decisions' },
    { id: 'student-records' as const, label: 'Student records', detail: 'Registrar and enrolment workflows' },
  ];
  return <main className="mac-shell ulms-dashboard">
    <header className="dashboard-heading">
      <div><p className="eyebrow">ULMS · University platform</p><h1>University dashboard</h1>
      <p className="mac-muted">A connected view of academic delivery, university operations and platform services.</p></div>
      <button type="button" onClick={() => onNavigate('module-catalog')}>View 91-module programme</button>
    </header>
    <section className="dashboard-stats" aria-label="Programme summary">
      <article><span>Programme workspaces</span><strong>{all.length}</strong><small>Across {groups.length} ecosystem domains</small></article>
      <article><span>Foundation classified</span><strong>{foundation}</strong><small>Not yet live-accepted as complete</small></article>
      <article><span>Planned</span><strong>{planned}</strong><small>Implementation not started</small></article>
      <article><span>Live accepted</span><strong>0</strong><small>Requires recorded acceptance evidence</small></article>
    </section>
    <div className="dashboard-columns">
      <section className="mac-panel"><div className="mac-section-heading"><div><p className="eyebrow">Delivery overview</p><h2>Module readiness classification</h2></div></div>
        <div className="dashboard-readiness"><div className="dashboard-ring" style={{ background: `conic-gradient(#4b739e 0 ${all.length ? (foundation / all.length) * 100 : 0}%, #d4dfeb ${all.length ? (foundation / all.length) * 100 : 0}% 100%)` }} role="img" aria-label={`${foundation} foundation and ${planned} planned workspaces`}><strong>{all.length}</strong><span>workspaces</span></div>
          <div className="dashboard-legend"><p><i className="foundation-dot"/>Foundation classified <strong>{foundation}</strong></p><p><i className="planned-dot"/>Planned <strong>{planned}</strong></p><p><i className="pending-dot"/>Live accepted <strong>0</strong></p></div></div>
        <p className="mac-footnote">These are catalogue classifications, not claims of functional completion. Acceptance requires verified end-to-end evidence.</p>
      </section>
      <section className="mac-panel"><p className="eyebrow">Institutional communications</p><h2>Announcements</h2><p className="mac-muted">No announcement feed is connected to this dashboard yet. Notices will appear here when the authenticated communications service is available.</p></section>
    </div>
    <section className="mac-panel"><div className="mac-section-heading"><div><p className="eyebrow">Explore the ecosystem</p><h2>Key ULMS workspaces</h2></div></div>
      <div className="dashboard-feature-grid">{featured.map(item => <button type="button" className="dashboard-feature" key={item.id} onClick={() => onNavigate(item.id)}><strong>{item.label}</strong><span>{item.detail}</span><small>Open workspace →</small></button>)}</div>
    </section>
    <div className="dashboard-columns">
      <section className="mac-panel"><p className="eyebrow">Recent activity</p><h2>Activity stream</h2><p className="mac-muted">No authenticated activity events are available. The dashboard does not invent activity records.</p></section>
      <section className="mac-panel"><p className="eyebrow">Platform status</p><h2>Service readiness</h2><p className="mac-muted">Operational health is reported in the Master Admin Dashboard using live backend health and authorized platform metrics.</p><button type="button" onClick={() => onNavigate('mad')}>Open platform operations</button></section>
    </div>
    <section className="mac-panel"><div className="mac-section-heading"><div><p className="eyebrow">Quick actions</p><h2>Go to a service</h2></div></div>
      <div className="dashboard-quick-actions">{[['mac','Manage demo data'],['policies','Authorization policies'],['tenant','Tenant test workspace'],['mad','Platform operations'],['hosting','Hosting & deployment'],['ai-education','AI education']].map(([id,label]) => <button key={id} type="button" onClick={() => onNavigate(id as WorkspaceId)}>{label}</button>)}</div>
    </section>
    <footer className="dashboard-footer">ULMS · Autonomous university platform · Workspace availability does not imply module completion.</footer>
  </main>;
}
