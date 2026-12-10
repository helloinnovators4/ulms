import type { WorkspaceItem } from './WorkspaceNavigation';
import { FeedbackPanel, PageHeader, SectionCard, StatusBadge } from './ui/Primitives';

export function PlannedWorkspace({ item }: { item: WorkspaceItem }) {
  const statusVariant = item.status === 'FOUNDATION ONLY' ? 'warning' : 'info';
  return (
    <main className="mac-shell planned-workspace">
      <PageHeader
        eyebrow={`ULMS WORKSPACE · ${item.code}`}
        title={item.label}
        description={item.description}
        status={<StatusBadge variant={statusVariant}>{item.status}</StatusBadge>}
      />
      <SectionCard title="Workspace delivery status">
        <FeedbackPanel
          kind="empty"
          title="Not yet accepted as complete"
          message="This destination is included in the complete ULMS navigation and delivery catalogue. Its production workflows, connected data and acceptance evidence are still being implemented. No live institutional records or operational actions are simulated here."
        />
        <div className="planned-boundary">
          <strong>Implementation boundary</strong>
          <p>Only repository-backed screens and verified API workflows are presented as operational. This page is a transparent workspace entry point, not a substitute for the module implementation.</p>
        </div>
      </SectionCard>
      <SectionCard title="Scope">
        <p className="mac-muted">{item.description}</p>
        <p className="mac-footnote">Module delivery is tracked independently in the canonical ULMS Module Delivery Register.</p>
      </SectionCard>
    </main>
  );
}
