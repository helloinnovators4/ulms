import { useRef, type KeyboardEvent } from 'react';
import { findWorkspace, type WorkspaceId } from './WorkspaceNavigation';
import { getWorkspaceTabKeyboardTarget, getWorkspaceTabCloseFocusTarget } from './workspace-tab-keyboard.mjs';

export function WorkspaceTabs<T extends string = WorkspaceId>({
  openTabs,
  active,
  onSelect,
  onClose,
  labelFor,
  panelId = 'workspace-tabpanel',
}: {
  openTabs: T[];
  active: T;
  labelFor?: (id: T) => string;
  onSelect: (id: T) => void;
  onClose: (id: T) => void;
  panelId?: string;
}) {
  const tabRefs = useRef(new Map<T, HTMLButtonElement>());
  return (
    <div className="workspace-tabbar" aria-label="Open workspaces">
      <div className="workspace-tabs" role="tablist" aria-label="Open workspace tabs">
        {openTabs.map(id => {
          const item = findWorkspace(id as WorkspaceId);
          const selected = active === id;
          const label = labelFor ? labelFor(id) : item?.label ?? String(id);
          const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
            const next = getWorkspaceTabKeyboardTarget(openTabs as WorkspaceId[], id as WorkspaceId, event.key) as T;
            if (next === undefined) return;
            event.preventDefault();
            onSelect(next);
            tabRefs.current.get(next)?.focus();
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
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onKeyDown={handleKeyDown}
                onClick={() => onSelect(id)}
              >
                {label}
              </button>
              {openTabs.length > 1 && (
                <button
                  type="button"
                  className="workspace-tab-close"
                  aria-label={`Close ${label}`}
                  title={`Close ${label}`}
                  onClick={() => {
                    const focusTarget = getWorkspaceTabCloseFocusTarget(openTabs as WorkspaceId[], active as WorkspaceId, id as WorkspaceId) as T | undefined;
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
