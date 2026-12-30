export type WorkspacePreferences = { density: "comfortable" | "compact"; reduceMotion: boolean };
export const DEFAULT_WORKSPACE_PREFERENCES: Readonly<WorkspacePreferences>;
export function normalizeWorkspacePreferences(value: unknown): WorkspacePreferences;
export function readWorkspacePreferences(storage: Pick<Storage, "getItem">): WorkspacePreferences;
export function writeWorkspacePreferences(storage: Pick<Storage, "setItem">, value: unknown): boolean;
export function applyWorkspacePreferences(root: { dataset?: DOMStringMap } | null | undefined, value: unknown): void;
