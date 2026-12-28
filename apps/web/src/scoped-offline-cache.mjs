const ALLOWED_KINDS = new Set([
  "published-course-catalog",
  "published-learning-content",
  "published-academic-calendar"
]);
const MAX_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_PAYLOAD_BYTES = 256 * 1024;
const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const SENSITIVE_FIELD = /(password|secret|token|authorization|cookie|session|credential|private.?key|access.?key|refresh.?token|student|person|email|phone|address|grade|score|attendance|payment|invoice|financial)/i;
const SENSITIVE_TEXT = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?\d[\s().-]*){10,}/i;
const MAX_PAYLOAD_NODES = 5000;
const MAX_PAYLOAD_DEPTH = 16;
const MAX_OBJECT_FIELDS = 200;
const MAX_ARRAY_ITEMS = 2000;

function validScopeId(value) {
  return typeof value === "string" && SAFE_ID.test(value);
}

function scopeKey(tenantId, subjectId) {
  if (!validScopeId(tenantId) || !validScopeId(subjectId)) {
    throw new TypeError("OFFLINE_SCOPE_INVALID");
  }
  return encodeURIComponent(tenantId) + "::" + encodeURIComponent(subjectId);
}

function recordKey(scope, kind, recordId) {
  if (!ALLOWED_KINDS.has(kind) || !validScopeId(recordId)) {
    throw new TypeError("OFFLINE_RECORD_ID_OR_KIND_INVALID");
  }
  return [scope, kind, recordId].map(encodeURIComponent).join("|");
}

function isValidStoredEntry(entry, timestamp) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry) ||
      !Number.isSafeInteger(timestamp) ||
      !validScopeId(entry.tenantId) || !validScopeId(entry.subjectId) ||
      !ALLOWED_KINDS.has(entry.kind) || !validScopeId(entry.recordId) ||
      !Number.isSafeInteger(entry.createdAt) || entry.createdAt > timestamp ||
      !Number.isSafeInteger(entry.expiresAt) || entry.expiresAt <= timestamp ||
      entry.expiresAt <= entry.createdAt || entry.expiresAt - entry.createdAt > MAX_TTL_MS) {
    return false;
  }
  try {
    const expectedScope = scopeKey(entry.tenantId, entry.subjectId);
    return entry.scope === expectedScope &&
      entry.key === recordKey(expectedScope, entry.kind, entry.recordId) &&
      (assertSafePayload(entry.payload), true);
  } catch {
    return false;
  }
}

function snapshotOwnDataRecord(value, allowedKeys) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowedKeys.includes(key)) || keys.length !== allowedKeys.length) return null;
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, "value")) return null;
      result[key] = descriptor.value;
    }
    return result;
  } catch { return null; }
}

function snapshotInputRecord(value, requiredKeys, optionalKeys = []) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" ||
        (!requiredKeys.includes(key) && !optionalKeys.includes(key))) ||
        requiredKeys.some(key => !keys.includes(key))) return null;
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || descriptor.enumerable !== true ||
          !Object.prototype.hasOwnProperty.call(descriptor, "value")) return null;
      result[key] = descriptor.value;
    }
    return result;
  } catch { return null; }
}

function assertSafePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new TypeError("OFFLINE_PAYLOAD_INVALID");
  const seen = new WeakSet();
  const budget = { nodes: 0, bytes: 0 };
  const consumeText = value => {
    budget.bytes += new TextEncoder().encode(value).byteLength;
    if (budget.bytes > MAX_PAYLOAD_BYTES) throw new TypeError("OFFLINE_PAYLOAD_TOO_LARGE");
  };
  const visit = (value, depth) => {
    budget.nodes += 1;
    if (budget.nodes > MAX_PAYLOAD_NODES || depth > MAX_PAYLOAD_DEPTH) throw new TypeError("OFFLINE_PAYLOAD_RESOURCE_LIMIT");
    if (value === null || typeof value === "boolean") return value;
    if (typeof value === "string") {
      if (SENSITIVE_TEXT.test(value)) throw new TypeError("OFFLINE_SENSITIVE_TEXT_REJECTED");
      consumeText(value);
      return value;
    }
    if (typeof value === "number") {
      if (!Number.isFinite(value)) throw new TypeError("OFFLINE_PAYLOAD_INVALID");
      return value;
    }
    if (!value || typeof value !== "object") throw new TypeError("OFFLINE_PAYLOAD_INVALID");
    if (seen.has(value)) throw new TypeError("OFFLINE_PAYLOAD_INVALID");
    seen.add(value);
    try {
      if (Array.isArray(value)) {
        if (Object.getPrototypeOf(value) !== Array.prototype) throw new TypeError("OFFLINE_PAYLOAD_INVALID");
        const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
        const length = lengthDescriptor?.value;
        if (!Number.isSafeInteger(length) || length < 0 || length > MAX_ARRAY_ITEMS) throw new TypeError("OFFLINE_PAYLOAD_RESOURCE_LIMIT");
        const keys = Reflect.ownKeys(value);
        if (keys.length !== length + 1 || keys.some(key => key !== "length" &&
            (typeof key !== "string" || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= length))) {
          throw new TypeError("OFFLINE_PAYLOAD_INVALID");
        }
        const result = [];
        for (let index = 0; index < length; index += 1) {
          const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
          if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
            throw new TypeError("OFFLINE_PAYLOAD_INVALID");
          }
          result.push(visit(descriptor.value, depth + 1));
        }
        return result;
      }
      const prototype = Object.getPrototypeOf(value);
      if (prototype !== Object.prototype && prototype !== null) throw new TypeError("OFFLINE_PAYLOAD_INVALID");
      const keys = Reflect.ownKeys(value);
      if (keys.length > MAX_OBJECT_FIELDS) throw new TypeError("OFFLINE_PAYLOAD_RESOURCE_LIMIT");
      const result = Object.create(null);
      for (const key of keys) {
        if (typeof key !== "string" || key === "__proto__" || key === "prototype" || key === "constructor" || SENSITIVE_FIELD.test(key)) {
          throw new TypeError(SENSITIVE_FIELD.test(String(key)) ? "OFFLINE_SENSITIVE_FIELD_REJECTED" : "OFFLINE_PAYLOAD_INVALID");
        }
        consumeText(key);
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
          throw new TypeError("OFFLINE_PAYLOAD_INVALID");
        }
        result[key] = visit(descriptor.value, depth + 1);
      }
      return result;
    } catch (error) {
      if (error instanceof TypeError) throw error;
      throw new TypeError("OFFLINE_PAYLOAD_INVALID");
    }
  };
  const safe = visit(payload, 0);
  const json = JSON.stringify(safe);
  if (typeof json !== "string" || new TextEncoder().encode(json).byteLength > MAX_PAYLOAD_BYTES) throw new TypeError("OFFLINE_PAYLOAD_TOO_LARGE");
  return JSON.parse(json);
}

export function createScopedOfflineCache({ storage, now = () => Date.now() }) {
  if (!storage || !["get", "put", "delete", "deleteScope", "listAll"].every(name => typeof storage[name] === "function")) {
    throw new TypeError("OFFLINE_STORAGE_ADAPTER_INVALID");
  }

  return {
    async put(input) {
      const snapshot = snapshotInputRecord(input, ["tenantId", "subjectId", "kind", "recordId", "payload"], ["ttlMs"]);
      if (!snapshot) throw new TypeError("OFFLINE_INPUT_INVALID");
      const { tenantId, subjectId, kind, recordId, payload } = snapshot;
      const ttlMs = snapshot.ttlMs === undefined ? 60 * 60 * 1000 : snapshot.ttlMs;
      const scope = scopeKey(tenantId, subjectId);
      const key = recordKey(scope, kind, recordId);
      const timestamp = now();
      if (!Number.isSafeInteger(timestamp) || !Number.isSafeInteger(ttlMs) || ttlMs < 1 || ttlMs > MAX_TTL_MS || !Number.isSafeInteger(timestamp + ttlMs)) {
        throw new TypeError("OFFLINE_TTL_INVALID");
      }
      const safePayload = assertSafePayload(payload);
      const entry = { key, scope, tenantId, subjectId, kind, recordId, createdAt: timestamp, expiresAt: timestamp + ttlMs, payload: safePayload };
      await storage.put(entry);
      return { key, expiresAt: entry.expiresAt };
    },

    async get(input) {
      const snapshot = snapshotInputRecord(input, ["tenantId", "subjectId", "kind", "recordId"]);
      if (!snapshot) throw new TypeError("OFFLINE_INPUT_INVALID");
      const { tenantId, subjectId, kind, recordId } = snapshot;
      const scope = scopeKey(tenantId, subjectId);
      const key = recordKey(scope, kind, recordId);
      const rawEntry = await storage.get(key);
      if (!rawEntry) return null;
      const entry = snapshotOwnDataRecord(rawEntry, ["key", "scope", "tenantId", "subjectId", "kind", "recordId", "createdAt", "expiresAt", "payload"]);
      const timestamp = now();
      if (!entry || !isValidStoredEntry(entry, timestamp) || entry.scope !== scope ||
          entry.tenantId !== tenantId || entry.subjectId !== subjectId ||
          entry.kind !== kind || entry.recordId !== recordId || entry.key !== key) {
        await storage.delete(key);
        return null;
      }
      return assertSafePayload(entry.payload);
    },

    async delete(input) {
      const snapshot = snapshotInputRecord(input, ["tenantId", "subjectId", "kind", "recordId"]);
      if (!snapshot) throw new TypeError("OFFLINE_INPUT_INVALID");
      const { tenantId, subjectId, kind, recordId } = snapshot;
      const scope = scopeKey(tenantId, subjectId);
      const key = recordKey(scope, kind, recordId);
      const existing = await storage.get(key);
      if (!existing) return false;
      await storage.delete(key);
      return true;
    },

    async list(input) {
      const snapshot = snapshotInputRecord(input, ["tenantId", "subjectId", "kind"]);
      if (!snapshot) throw new TypeError("OFFLINE_INPUT_INVALID");
      const { tenantId, subjectId, kind } = snapshot;
      const scope = scopeKey(tenantId, subjectId);
      if (!ALLOWED_KINDS.has(kind)) throw new TypeError("OFFLINE_RECORD_ID_OR_KIND_INVALID");
      await this.purgeExpired();
      const timestamp = now();
      const entries = await storage.listAll();
      const records = [];
      for (const rawEntry of entries) {
        const entry = snapshotOwnDataRecord(rawEntry, ["key", "scope", "tenantId", "subjectId", "kind", "recordId", "createdAt", "expiresAt", "payload"]);
        if (!entry || !isValidStoredEntry(entry, timestamp) || entry.scope !== scope ||
            entry.tenantId !== tenantId || entry.subjectId !== subjectId || entry.kind !== kind) continue;
        records.push({
          recordId: entry.recordId,
          payload: assertSafePayload(entry.payload),
          expiresAt: entry.expiresAt
        });
      }
      return records.sort((left, right) => left.recordId.localeCompare(right.recordId));
    },

    async clearScope(input) {
      const snapshot = snapshotInputRecord(input, ["tenantId", "subjectId"]);
      if (!snapshot) throw new TypeError("OFFLINE_INPUT_INVALID");
      return storage.deleteScope(scopeKey(snapshot.tenantId, snapshot.subjectId));
    },

    async purgeExpired() {
      const timestamp = now();
      const entries = await storage.listAll();
      let removed = 0;
      for (const rawEntry of entries) {
        const entry = snapshotOwnDataRecord(rawEntry, ["key", "scope", "tenantId", "subjectId", "kind", "recordId", "createdAt", "expiresAt", "payload"]);
        if (!entry || !isValidStoredEntry(entry, timestamp)) {
          if (entry && typeof entry.key === "string") await storage.delete(entry.key);
          else if (rawEntry && typeof rawEntry === "object") {
            try {
              const descriptor = Object.getOwnPropertyDescriptor(rawEntry, "key");
              if (descriptor && Object.prototype.hasOwnProperty.call(descriptor, "value") && typeof descriptor.value === "string") await storage.delete(descriptor.value);
            } catch { /* malformed entry has no safely readable deletion key */ }
          }
          removed += 1;
        }
      }
      return removed;
    }
  };
}

export function createIndexedDbOfflineStorage({
  indexedDBFactory = globalThis.indexedDB,
  keyRange = globalThis.IDBKeyRange,
  databaseName = "ulms-approved-offline-cache"
} = {}) {
  if (!indexedDBFactory || !keyRange || typeof databaseName !== "string" || !databaseName) {
    throw new TypeError("OFFLINE_INDEXEDDB_UNAVAILABLE");
  }
  let databasePromise;
  const database = () => {
    if (!databasePromise) {
      let connectionPromise;
      const attempt = new Promise((resolve, reject) => {
        const request = indexedDBFactory.open(databaseName, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains("entries")) {
            const store = db.createObjectStore("entries", { keyPath: "key" });
            store.createIndex("scope", "scope", { unique: false });
            store.createIndex("expiresAt", "expiresAt", { unique: false });
          }
        };
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => {
            try { db.close(); }
            finally {
              if (databasePromise === connectionPromise) databasePromise = undefined;
            }
          };
          resolve(db);
        };
        request.onerror = () => reject(request.error || new Error("OFFLINE_DATABASE_OPEN_FAILED"));
      });
      // Recover from transient open failures and invalidate connections on version changes.
      connectionPromise = attempt.catch(error => {
        if (databasePromise === connectionPromise) databasePromise = undefined;
        throw error;
      });
      databasePromise = connectionPromise;
    }
    return databasePromise;
  };
  const run = async (mode, operation) => {
    const db = await database();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("entries", mode);
      const store = transaction.objectStore("entries");
      let result;
      try { result = operation(store); }
      catch (error) { reject(error); return; }
      transaction.oncomplete = () => resolve(result?.result);
      transaction.onerror = () => reject(transaction.error || new Error("OFFLINE_DATABASE_TRANSACTION_FAILED"));
      transaction.onabort = () => reject(transaction.error || new Error("OFFLINE_DATABASE_TRANSACTION_ABORTED"));
    });
  };
  return {
    get: key => run("readonly", store => store.get(key)),
    put: entry => run("readwrite", store => store.put(entry)),
    delete: key => run("readwrite", store => store.delete(key)),
    listAll: async () => {
      const result = await run("readonly", store => store.getAll());
      return Array.isArray(result) ? result : [];
    },
    deleteScope: async scope => {
      const db = await database();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction("entries", "readwrite");
        const request = transaction.objectStore("entries").index("scope").openKeyCursor(keyRange.only(scope));
        let removed = 0;
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) return;
          transaction.objectStore("entries").delete(cursor.primaryKey);
          removed += 1;
          cursor.continue();
        };
        transaction.oncomplete = () => resolve(removed);
        transaction.onerror = () => reject(transaction.error || new Error("OFFLINE_SCOPE_PURGE_FAILED"));
        transaction.onabort = () => reject(transaction.error || new Error("OFFLINE_SCOPE_PURGE_ABORTED"));
      });
    }
  };
}


/**
 * Bind cache cleanup to authenticated context lifecycle events.
 * getScope must read the application's trusted, already-verified tenant and subject.
 * This helper never infers identity from URL, local storage or cached records.
 */
export function bindScopedOfflineCacheLifecycle({
  cache,
  getScope,
  eventTarget = globalThis.window,
  onError = () => {}
}) {
  if (!cache || typeof cache.clearScope !== "function" ||
      typeof getScope !== "function" ||
      !eventTarget || typeof eventTarget.addEventListener !== "function" ||
      typeof eventTarget.removeEventListener !== "function" ||
      typeof onError !== "function") {
    throw new TypeError("OFFLINE_LIFECYCLE_BINDING_INVALID");
  }

  const readScope = () => {
    try {
      const value = getScope();
      const scope = snapshotOwnDataRecord(value, ["tenantId", "subjectId"]);
      if (!scope) return null;
      scopeKey(scope.tenantId, scope.subjectId);
      return { tenantId: scope.tenantId, subjectId: scope.subjectId };
    } catch (error) {
      onError(error);
      return null;
    }
  };

  let activeScope = readScope();
  let pending = Promise.resolve();
  let disposed = false;

  const enqueueClear = scope => {
    if (!scope) return;
    pending = pending.then(() => cache.clearScope(scope)).catch(error => {
      onError(error);
    });
  };

  const handleTenantChange = () => {
    if (disposed) return;
    const previous = activeScope;
    const next = readScope();
    activeScope = next;
    if (previous && (!next || previous.tenantId !== next.tenantId || previous.subjectId !== next.subjectId)) {
      enqueueClear(previous);
    }
  };

  const handleSessionExpired = () => {
    if (disposed) return;
    const previous = activeScope;
    activeScope = null;
    enqueueClear(previous);
  };

  eventTarget.addEventListener("ulms:tenant-context-changed", handleTenantChange);
  eventTarget.addEventListener("ulms:session-expired", handleSessionExpired);

  return {
    flush: () => pending,
    dispose() {
      if (disposed) return pending;
      disposed = true;
      eventTarget.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      eventTarget.removeEventListener("ulms:session-expired", handleSessionExpired);
      return pending;
    }
  };
}
