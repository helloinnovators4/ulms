import type { WorkspaceItem } from './WorkspaceNavigation';

export function PlannedWorkspace({ item }: { item: WorkspaceItem }) {
  return (
    <main className="mac-shell planned-workspace">
      <header className="mac-header">
        <div>
          <p className="eyebrow">ULMS WORKSPACE · {item.code}</p>
          <h1>{item.label}</h1>
          <p className="copy">{item.description}</p>
        </div>
        <span className="mac-status-pill">{item.status}</span>
      </header>
      <section className="mac-panel" aria-labelledby="workspace-delivery-heading">
        <div className="mac-section-heading">
          <h2 id="workspace-delivery-heading">Workspace delivery status</h2>
          <span className="mac-count">Not yet accepted as complete</span>
        </div>
        <p className="mac-muted">
          This destination is included in the complete ULMS navigation and delivery catalogue. Its production workflows,
          connected data and acceptance evidence are still being implemented. No live institutional records or
          operational actions are simulated here.
        </p>
        <div className="planned-boundary">
          <strong>Implementation boundary</strong>
          <p>Only repository-backed screens and verified API workflows are presented as operational. This page is a
            transparent workspace entry point, not a substitute for the module implementation.</p>
        </div>
      </section>
      <section className="mac-panel">
        <h2>Scope</h2>
        <p className="mac-muted">{item.description}</p>
        <p className="mac-footnote">Module delivery is tracked independently in the canonical ULMS Module Delivery Register.</p>
      </section>
    </main>
  );
}
