export function addWorkspaceTab(openTabs, next) {
  return openTabs.includes(next) ? openTabs : [...openTabs, next];
}

export function closeWorkspaceTab(openTabs, active, closing) {
  if (!openTabs.includes(closing) || openTabs.length <= 1) {
    return { openTabs, active };
  }
  const remaining = openTabs.filter(id => id !== closing);
  if (active !== closing) return { openTabs: remaining, active };
  const next = remaining[Math.min(openTabs.indexOf(closing), remaining.length - 1)];
  return { openTabs: remaining, active: next };
}
