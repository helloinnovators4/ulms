export function getWorkspaceTabKeyboardTarget<T extends string>(
  openTabs: readonly T[],
  current: T,
  key: string
): T | undefined;

export function getWorkspaceTabCloseFocusTarget<T extends string>(
  openTabs: readonly T[],
  active: T,
  closing: T
): T | undefined;
