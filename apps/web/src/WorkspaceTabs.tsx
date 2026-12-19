import { findWorkspace, type WorkspaceId } from './WorkspaceNavigation';

export function WorkspaceTabs({
  openTabs,
  active,
  onSelect,
  onClose,
}: {
  openTabs: WorkspaceId[];
  active: WorkspaceId;
  onSelect: (id: WorkspaceId) => void;
  onClose: (id: WorkspaceId) => void;
}) {
  return (
    <div className="workspace-tabbar" aria-label="Open workspaces">
      <div className="workspace-tabs" role="tablist" aria-label="Open workspace tabs">
        {openTabs.map(id => {
          const item = findWorkspace(id);
          const selected = active === id;
          return (
            <div className={selected ? 'workspace-tab is-active' : 'workspace-tab'} key={id}>
              <button
                type="button"
                role="tab"
                id={`workspace-tab-${id}`}
                aria-selected={selected}
                aria-controls="workspace-tabpanel"
                tabIndex={selected ? 0 : -1}
                onClick={() => onSelect(id)}
              >
                {item.label}
              </button>
              {openTabs.length > 1 && (
                <button
                  type="button"
                  className="workspace-tab-close"
                  aria-label={`Close ${item.label}`}
                  title={`Close ${item.label}`}
                  onClick={() => {
                    const focusTarget = getWorkspaceTabCloseFocusTarget(openTabs, active, id);
                    onClose(id);
                    if (focusTarget !== undefined) tabRefs.current.get(focusTarget)?.focus();
                  }}
                >
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
