import { useRef, type KeyboardEvent } from 'react';
import { findWorkspace, type WorkspaceId } from './WorkspaceNavigation';
import { getWorkspaceTabKeyboardTarget } from './workspace-tab-keyboard.mjs';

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
  const tabRefs = useRef(new Map<WorkspaceId, HTMLButtonElement>());

  return (
    <div className="workspace-tabbar" aria-label="Open workspaces">
      <div className="workspace-tabs" role="tablist" aria-label="Open workspace tabs">
        {openTabs.map(id => {
          const item = findWorkspace(id);
          const selected = active === id;
          const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
            const next = getWorkspaceTabKeyboardTarget(openTabs, id, event.key);
            if (next === undefined) return;
            event.preventDefault();
            onSelect(next);
            tabRefs.current.get(next)?.focus();
          };
          const handleClose = () => {
            const index = openTabs.indexOf(id);
            const next = active === id
              ? openTabs[index + 1] ?? openTabs[index - 1]
              : active;
            onClose(id);
            if (next !== undefined && next !== id) tabRefs.current.get(next)?.focus();
          };

          return (
            <div className={selected ? 'workspace-tab is-active' : 'workspace-tab'} key={id}>
              <button
                ref={node => {
                  if (node) tabRefs.current.set(id, node);
                  else tabRefs.current.delete(id);
                }}
                type="button"
                role="tab"
                id={`workspace-tab-${id}`}
                aria-selected={selected}
                aria-controls="workspace-tabpanel"
                tabIndex={selected ? 0 : -1}
                onKeyDown={handleKeyDown}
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
                  onClick={handleClose}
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
