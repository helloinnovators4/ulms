export function getWorkspaceTabKeyboardTarget(openTabs, current, key) {
  if (!Array.isArray(openTabs) || openTabs.length === 0) return undefined;
  const index = openTabs.indexOf(current);
  if (index < 0) return undefined;
  if (key === "Home") return openTabs[0];
  if (key === "End") return openTabs[openTabs.length - 1];
  if (key === "ArrowRight") return openTabs[(index + 1) % openTabs.length];
  if (key === "ArrowLeft") return openTabs[(index - 1 + openTabs.length) % openTabs.length];
  return undefined;
}
