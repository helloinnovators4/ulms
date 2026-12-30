export function addWorkspaceTab<T>(openTabs: T[], next: T): T[];
export function closeWorkspaceTab<T>(openTabs: T[], active: T, closing: T): { openTabs: T[]; active: T };
