export const DEFAULT_WORKSPACE_PREFERENCES = Object.freeze({ density: "comfortable", reduceMotion: false });
const STORAGE_KEY = "ulms.workspace.preferences.v1";
export function normalizeWorkspacePreferences(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ...DEFAULT_WORKSPACE_PREFERENCES };
  return { density: value.density === "compact" ? "compact" : "comfortable", reduceMotion: value.reduceMotion === true };
}
export function readWorkspacePreferences(storage) {
  try { const raw = storage.getItem(STORAGE_KEY); return raw === null ? { ...DEFAULT_WORKSPACE_PREFERENCES } : normalizeWorkspacePreferences(JSON.parse(raw)); }
  catch { return { ...DEFAULT_WORKSPACE_PREFERENCES }; }
}
export function writeWorkspacePreferences(storage, value) {
  const normalized = normalizeWorkspacePreferences(value);
  try { storage.setItem(STORAGE_KEY, JSON.stringify(normalized)); return true; } catch { return false; }
}
export function applyWorkspacePreferences(root, value) {
  if (!root || !root.dataset) return;
  const normalized = normalizeWorkspacePreferences(value);
  root.dataset.ulmsDensity = normalized.density;
  root.dataset.ulmsMotion = normalized.reduceMotion ? "reduced" : "full";
}
