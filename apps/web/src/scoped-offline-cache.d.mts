export type OfflineCacheScope = { tenantId: string; subjectId: string };
export type OfflineCacheEntry = {
  tenantId: string; subjectId: string;
  kind: "published-course-catalog" | "published-learning-content" | "published-academic-calendar";
  recordId: string; payload: Record<string, unknown>; ttlMs?: number;
};
export type OfflineStorageAdapter = {
  get(key: string): Promise<unknown>;
  put(entry: unknown): Promise<unknown>;
  delete(key: string): Promise<unknown>;
  deleteScope(scope: string): Promise<number>;
  listAll(): Promise<unknown[]>;
};
export type ScopedOfflineCache = {
  put(entry: OfflineCacheEntry): Promise<{ key: string; expiresAt: number }>;
  get(scope: OfflineCacheScope & { kind: OfflineCacheEntry["kind"]; recordId: string }): Promise<Record<string, unknown> | null>;
  delete(scope: OfflineCacheScope & { kind: OfflineCacheEntry["kind"]; recordId: string }): Promise<boolean>;
  list(scope: OfflineCacheScope & { kind: OfflineCacheEntry["kind"] }): Promise<Array<{ recordId: string; payload: Record<string, unknown>; expiresAt: number }>>;
  clearScope(scope: OfflineCacheScope): Promise<number>;
  purgeExpired(): Promise<number>;
};
export function createScopedOfflineCache(options: { storage: OfflineStorageAdapter; now?: () => number }): ScopedOfflineCache;
export function createIndexedDbOfflineStorage(options?: {
  indexedDBFactory?: IDBFactory;
  keyRange?: typeof IDBKeyRange;
  databaseName?: string;
}): OfflineStorageAdapter;
export function bindScopedOfflineCacheLifecycle(options: {
  cache: Pick<ScopedOfflineCache, "clearScope">;
  getScope: () => OfflineCacheScope | null;
  eventTarget?: Pick<Window, "addEventListener" | "removeEventListener">;
  onError?: (error: unknown) => void;
}): { flush(): Promise<unknown>; dispose(): Promise<unknown> };
