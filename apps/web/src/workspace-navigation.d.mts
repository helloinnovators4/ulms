export type WorkspaceNavigationItem = { id: string; label: string; icon: string; api?: boolean };
export type WorkspaceNavigationGroup<T extends WorkspaceNavigationItem = WorkspaceNavigationItem> = { title: string; items: T[] };
export function filterWorkspaceGroups<T extends WorkspaceNavigationItem>(
  groups: readonly WorkspaceNavigationGroup<T>[],
  query?: string
): WorkspaceNavigationGroup<T>[];
