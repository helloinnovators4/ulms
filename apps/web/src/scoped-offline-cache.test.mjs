import { test } from "vitest";
import assert from "node:assert/strict";
import { bindScopedOfflineCacheLifecycle, createScopedOfflineCache, createIndexedDbOfflineStorage } from "./scoped-offline-cache.mjs";

function memoryStorage() {
  const entries = new Map();
  return {
    entries,
    async get(key) { return entries.get(key) ?? null; },
    async put(entry) { entries.set(entry.key, structuredClone(entry)); },
    async delete(key) { entries.delete(key); },
    async deleteScope(scope) {
      let count = 0;
      for (const [key, value] of entries) if (value.scope === scope) { entries.delete(key); count += 1; }
      return count;
    },
    async listAll() { return [...entries.values()]; }
  };
}

const base = { tenantId: "tenant-a", subjectId: "user-1", kind: "published-learning-content", recordId: "course-101" };

test("stores approved offline content within a tenant and user partition", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  await cache.put({ ...base, payload: { title: "Course overview", sections: ["Week 1"] } });
  assert.deepEqual(await cache.get(base), { title: "Course overview", sections: ["Week 1"] });
  assert.equal(await cache.get({ ...base, subjectId: "user-2" }), null);
  assert.equal(await cache.get({ ...base, tenantId: "tenant-b" }), null);
});

test("rejects unapproved kinds, invalid scope identifiers and sensitive payload fields", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  await assert.rejects(cache.put({ ...base, kind: "student-grades", payload: { grade: "A" } }), /OFFLINE_RECORD_ID_OR_KIND_INVALID/);
  await assert.rejects(cache.put({ ...base, tenantId: "../tenant", payload: { title: "x" } }), /OFFLINE_SCOPE_INVALID/);
  await assert.rejects(cache.put({ ...base, payload: { title: "x", accessToken: "do-not-cache" } }), /OFFLINE_SENSITIVE_FIELD_REJECTED/);
  await assert.rejects(cache.put({ ...base, payload: ["not", "an", "object"] }), /OFFLINE_PAYLOAD_INVALID/);
});

test("rejects email addresses and phone-like contact data inside otherwise allowed text fields", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  await assert.rejects(
    cache.put({ ...base, payload: { title: "Contact: person@example.test" } }),
    /OFFLINE_SENSITIVE_TEXT_REJECTED/
  );
  await assert.rejects(
    cache.put({ ...base, payload: { description: "Call +31 6 1234 5678" } }),
    /OFFLINE_SENSITIVE_TEXT_REJECTED/
  );
  await assert.rejects(
    cache.put({ ...base, payload: { title: "Private contact: 0612345678" } }),
    /OFFLINE_SENSITIVE_TEXT_REJECTED/
  );
  await assert.doesNotReject(
    cache.put({ ...base, payload: { title: "Course overview", description: "Study materials for term 1." } })
  );
});

test("enforces bounded expiry and deletes stale entries on read", async () => {
  const storage = memoryStorage();
  let now = 1000;
  const cache = createScopedOfflineCache({ storage, now: () => now });
  await assert.rejects(cache.put({ ...base, payload: { title: "x" }, ttlMs: 8 * 24 * 60 * 60 * 1000 }), /OFFLINE_TTL_INVALID/);
  await cache.put({ ...base, payload: { title: "x" }, ttlMs: 100 });
  now = 1100;
  assert.equal(await cache.get(base), null);
  assert.equal(storage.entries.size, 0);
});

test("purges only the requested tenant-user scope", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  await cache.put({ ...base, payload: { title: "A" } });
  await cache.put({ ...base, subjectId: "user-2", payload: { title: "B" } });
  assert.equal(await cache.clearScope({ tenantId: base.tenantId, subjectId: base.subjectId }), 1);
  assert.deepEqual(await cache.get({ ...base, subjectId: "user-2" }), { title: "B" });
  assert.equal(storage.entries.size, 1);
});

test("purges expired entries without affecting valid records", async () => {
  const storage = memoryStorage();
  let now = 1000;
  const cache = createScopedOfflineCache({ storage, now: () => now });
  await cache.put({ ...base, recordId: "old", payload: { title: "old" }, ttlMs: 50 });
  await cache.put({ ...base, recordId: "fresh", payload: { title: "fresh" }, ttlMs: 500 });
  now = 1050;
  assert.equal(await cache.purgeExpired(), 1);
  assert.equal(storage.entries.size, 1);
});

test("keeps delimiter-containing tenant and user IDs in distinct partitions", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  const first = { tenantId: "tenant::part", subjectId: "user", kind: base.kind, recordId: "same" };
  const second = { tenantId: "tenant", subjectId: "part::user", kind: base.kind, recordId: "same" };
  await cache.put({ ...first, payload: { title: "first" } });
  await cache.put({ ...second, payload: { title: "second" } });
  assert.deepEqual(await cache.get(first), { title: "first" });
  assert.deepEqual(await cache.get(second), { title: "second" });
  assert.equal(storage.entries.size, 2);
});


test("context lifecycle binding purges the previous tenant scope after a verified tenant switch", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  await cache.put({ ...base, payload: { title: "tenant A" } });
  await cache.put({ ...base, tenantId: "tenant-b", payload: { title: "tenant B" } });
  let scope = { tenantId: "tenant-a", subjectId: "user-1" };
  const listeners = new Map();
  const eventTarget = {
    addEventListener(name, listener) { listeners.set(name, listener); },
    removeEventListener(name, listener) { if (listeners.get(name) === listener) listeners.delete(name); }
  };
  const binding = bindScopedOfflineCacheLifecycle({ cache, getScope: () => scope, eventTarget });
  scope = { tenantId: "tenant-b", subjectId: "user-1" };
  listeners.get("ulms:tenant-context-changed")();
  await binding.flush();
  assert.equal(await cache.get(base), null);
  assert.deepEqual(await cache.get({ ...base, tenantId: "tenant-b" }), { title: "tenant B" });
  await binding.dispose();
  assert.equal(listeners.size, 0);
});

test("context lifecycle binding clears the active scope on session expiry and is idempotently disposable", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  await cache.put({ ...base, payload: { title: "private cached content" } });
  const listeners = new Map();
  const eventTarget = {
    addEventListener(name, listener) { listeners.set(name, listener); },
    removeEventListener(name, listener) { if (listeners.get(name) === listener) listeners.delete(name); }
  };
  const binding = bindScopedOfflineCacheLifecycle({
    cache, getScope: () => ({ tenantId: base.tenantId, subjectId: base.subjectId }), eventTarget
  });
  listeners.get("ulms:session-expired")();
  await binding.flush();
  assert.equal(await cache.get(base), null);
  await binding.dispose();
  await binding.dispose();
  assert.equal(listeners.size, 0);
});

test("context lifecycle binding rejects missing trusted scope and reports scope lookup failures", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  const listeners = new Map();
  const errors = [];
  const eventTarget = {
    addEventListener(name, listener) { listeners.set(name, listener); },
    removeEventListener(name) { listeners.delete(name); }
  };
  const binding = bindScopedOfflineCacheLifecycle({
    cache, getScope: () => { throw new Error("identity unavailable"); }, eventTarget,
    onError: error => errors.push(error.message)
  });
  listeners.get("ulms:session-expired")();
  await binding.flush();
  assert.deepEqual(errors, ["identity unavailable"]);
  await binding.dispose();
  assert.throws(() => bindScopedOfflineCacheLifecycle({ cache, getScope: () => null, eventTarget: {} }), /OFFLINE_LIFECYCLE_BINDING_INVALID/);
});

test("deletes corrupted stored entries on read, including scope, TTL and sensitive payload tampering", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  await cache.put({ ...base, payload: { title: "safe" } });
  const [key, entry] = [...storage.entries.entries()][0];
  entry.payload = { accessToken: "tampered" };
  storage.entries.set(key, entry);
  assert.equal(await cache.get(base), null);
  assert.equal(storage.entries.size, 0);
});

test("purges malformed entries as well as expired entries", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  await cache.put({ ...base, payload: { title: "safe" } });
  const [key, entry] = [...storage.entries.entries()][0];
  entry.expiresAt = entry.createdAt + 8 * 24 * 60 * 60 * 1000;
  storage.entries.set(key, entry);
  assert.equal(await cache.purgeExpired(), 1);
  assert.equal(storage.entries.size, 0);
});


test("rejects payload getters without invoking them before serialization", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  let calls = 0;
  const payload = {};
  Object.defineProperty(payload, "title", { enumerable: true, get() { calls += 1; return "hostile"; } });
  await assert.rejects(cache.put({ ...base, payload }), /OFFLINE_PAYLOAD_INVALID/);
  assert.equal(calls, 0);
});

test("rejects payload symbols, hidden fields, unsafe prototypes, sparse arrays and extra array properties", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  const hidden = { title: "course" };
  Object.defineProperty(hidden, "hidden", { value: "x", enumerable: false });
  const symbol = { title: "course" }; symbol[Symbol("extra")] = "x";
  const sparse = []; sparse.length = 2; sparse[1] = "gap";
  const extra = ["course"]; extra.metadata = "x";
  const inherited = Object.assign(Object.create({ inherited: true }), { title: "course" });
  for (const payload of [hidden, symbol, sparse, extra, inherited]) {
    await assert.rejects(cache.put({ ...base, payload }), /OFFLINE_PAYLOAD_INVALID/);
  }
});

test("rejects personal, academic and financial data fields in offline cache payloads", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  for (const payload of [{ studentName: "Ada" }, { gradeScore: 90 }, { attendanceStatus: "present" }, { invoiceAmount: 100 }, { contactEmail: "person@example.test" }]) {
    await assert.rejects(cache.put({ ...base, payload }), /OFFLINE_SENSITIVE_FIELD_REJECTED/);
  }
});

test("rejects hostile proxy reflection at payload and trusted-scope boundaries", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  const payload = new Proxy({ title: "safe" }, { ownKeys() { throw new Error("blocked"); } });
  await assert.rejects(cache.put({ ...base, payload }), /OFFLINE_PAYLOAD_INVALID/);
  const listeners = new Map();
  const target = { addEventListener(name, fn) { listeners.set(name, fn); }, removeEventListener(name) { listeners.delete(name); } };
  const hostileScope = new Proxy({ tenantId: "tenant-a", subjectId: "user-1" }, { ownKeys() { throw new Error("blocked"); } });
  const binding = bindScopedOfflineCacheLifecycle({ cache, getScope: () => hostileScope, eventTarget: target });
  assert.equal(listeners.size, 2);
  await binding.dispose();
});

test("rejects accessor-backed trusted tenant and subject scope without invoking getters", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  const listeners = new Map();
  const target = { addEventListener(name, fn) { listeners.set(name, fn); }, removeEventListener(name) { listeners.delete(name); } };
  let calls = 0;
  const hostileScope = {};
  Object.defineProperty(hostileScope, "tenantId", { enumerable: true, get() { calls += 1; return "tenant-a"; } });
  Object.defineProperty(hostileScope, "subjectId", { enumerable: true, value: "user-1" });
  const binding = bindScopedOfflineCacheLifecycle({ cache, getScope: () => hostileScope, eventTarget: target });
  assert.equal(calls, 0);
  await binding.dispose();
});


test("stored-entry getters are rejected without invocation during read and maintenance purge", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  await cache.put({ ...base, recordId: "read-entry", payload: { title: "safe" } });
  const readEntry = [...storage.entries.values()].find(entry => entry.recordId === "read-entry");
  let getterCalls = 0;
  Object.defineProperty(readEntry, "tenantId", { enumerable: true, get() { getterCalls += 1; return "tenant-a"; } });
  assert.equal(await cache.get({ ...base, recordId: "read-entry" }), null);
  assert.equal(getterCalls, 0);

  await cache.put({ ...base, recordId: "purge-entry", payload: { title: "safe" } });
  const purgeEntry = [...storage.entries.values()].find(entry => entry.recordId === "purge-entry");
  Object.defineProperty(purgeEntry, "createdAt", { enumerable: true, get() { getterCalls += 1; return 1000; } });
  assert.equal(await cache.purgeExpired(), 1);
  assert.equal(getterCalls, 0);
});


test("lists and deletes only records in the verified tenant, subject and approved content kind", async () => {
  const storage = memoryStorage();
  const cache = createScopedOfflineCache({ storage, now: () => 1000 });
  await cache.put({ ...base, recordId: "course-b", payload: { title: "B" } });
  await cache.put({ ...base, recordId: "course-a", payload: { title: "A" } });
  await cache.put({ ...base, subjectId: "user-2", recordId: "other-user", payload: { title: "Other" } });
  await cache.put({ ...base, kind: "published-academic-calendar", recordId: "calendar", payload: { title: "Calendar" } });

  assert.deepEqual(await cache.list({ tenantId: "tenant-a", subjectId: "user-1", kind: base.kind }), [
    { recordId: "course-a", payload: { title: "A" }, expiresAt: 3_601_000 },
    { recordId: "course-b", payload: { title: "B" }, expiresAt: 3_601_000 }
  ]);
  assert.equal(await cache.delete({ ...base, recordId: "course-a" }), true);
  assert.equal(await cache.delete({ ...base, recordId: "missing" }), false);
  assert.deepEqual((await cache.list({ tenantId: "tenant-a", subjectId: "user-1", kind: base.kind })).map(row => row.recordId), ["course-b"]);
  assert.deepEqual(await cache.get({ ...base, subjectId: "user-2", recordId: "other-user" }), { title: "Other" });
});

test("public cache methods snapshot trusted scope inputs and reject accessors without invoking them", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  let getterCalls = 0;
  const hostileScope = input => {
    const value = { ...input };
    Object.defineProperty(value, "tenantId", {
      enumerable: true,
      get() { getterCalls += 1; throw new Error("scope getter must not execute"); }
    });
    return value;
  };
  await assert.rejects(cache.put(hostileScope({
    tenantId: base.tenantId, subjectId: base.subjectId, kind: base.kind,
    recordId: base.recordId, payload: { title: "x" }
  })), /OFFLINE_INPUT_INVALID/);
  await assert.rejects(cache.get(hostileScope({
    tenantId: base.tenantId, subjectId: base.subjectId, kind: base.kind, recordId: base.recordId
  })), /OFFLINE_INPUT_INVALID/);
  await assert.rejects(cache.delete(hostileScope({
    tenantId: base.tenantId, subjectId: base.subjectId, kind: base.kind, recordId: base.recordId
  })), /OFFLINE_INPUT_INVALID/);
  await assert.rejects(cache.list(hostileScope({
    tenantId: base.tenantId, subjectId: base.subjectId, kind: base.kind
  })), /OFFLINE_INPUT_INVALID/);
  await assert.rejects(cache.clearScope(hostileScope({
    tenantId: base.tenantId, subjectId: base.subjectId
  })), /OFFLINE_INPUT_INVALID/);
  assert.equal(getterCalls, 0);
});

test("public cache input snapshots reject symbols, hidden fields, extra keys and hostile prototypes", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  const symbolInput = { ...base, payload: { title: "x" }, [Symbol("extra")]: true };
  const hiddenInput = { ...base, payload: { title: "x" } };
  Object.defineProperty(hiddenInput, "hidden", { value: true, enumerable: false });
  const extraInput = { ...base, payload: { title: "x" }, unexpected: true };
  const inheritedInput = Object.assign(Object.create({ tenantId: base.tenantId }), {
    subjectId: base.subjectId, kind: base.kind, recordId: base.recordId, payload: { title: "x" }
  });
  for (const input of [symbolInput, hiddenInput, extraInput, inheritedInput]) {
    await assert.rejects(cache.put(input), /OFFLINE_INPUT_INVALID/);
  }
});

test("public cache input snapshots fail closed when proxy reflection traps throw", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  const valid = { ...base, payload: { title: "x" } };
  const hostileProxies = [
    new Proxy(valid, { getPrototypeOf() { throw new Error("prototype trap"); } }),
    new Proxy(valid, { ownKeys() { throw new Error("keys trap"); } }),
    new Proxy(valid, { getOwnPropertyDescriptor() { throw new Error("descriptor trap"); } })
  ];
  for (const input of hostileProxies) {
    await assert.rejects(cache.put(input), /OFFLINE_INPUT_INVALID/);
  }
});

test("public cache writes retain the original tenant and subject when caller input mutates after invocation", async () => {
  const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
  const input = { ...base, payload: { title: "stable scope" } };
  const pending = cache.put(input);
  input.tenantId = "tenant-b";
  input.subjectId = "user-2";
  await pending;
  assert.deepEqual(await cache.get(base), { title: "stable scope" });
  assert.equal(await cache.get({ ...base, tenantId: "tenant-b", subjectId: "user-2" }), null);
});


test("retries IndexedDB database opening after a transient failure", async () => {
  let attempts = 0;
  const database = {
    transaction() {
      const transaction = { objectStore() { return { get() { return { result: null }; } }; } };
      queueMicrotask(() => transaction.oncomplete?.());
      return transaction;
    }
  };
  const indexedDBFactory = {
    open() {
      attempts += 1;
      const request = {};
      queueMicrotask(() => {
        if (attempts === 1) {
          request.error = new Error("temporary storage failure");
          request.onerror?.();
        } else {
          request.result = database;
          request.onsuccess?.();
        }
      });
      return request;
    }
  };
  const storage = createIndexedDbOfflineStorage({ indexedDBFactory, keyRange: { only: value => value } });
  await assert.rejects(storage.get("offline-key"), /temporary storage failure/);
  assert.equal(await storage.get("offline-key"), null);
  assert.equal(attempts, 2);
});


test("reopens the IndexedDB connection after a version-change event", async () => {
  let attempts = 0;
  const connections = [];
  const indexedDBFactory = {
    open() {
      attempts += 1;
      const database = {
        closed: false,
        close() { this.closed = true; },
        transaction() {
          const transaction = { objectStore() { return { get() { return { result: null }; } }; } };
          queueMicrotask(() => transaction.oncomplete?.());
          return transaction;
        }
      };
      connections.push(database);
      const request = {};
      queueMicrotask(() => {
        request.result = database;
        request.onsuccess?.();
      });
      return request;
    }
  };
  const storage = createIndexedDbOfflineStorage({ indexedDBFactory, keyRange: { only: value => value } });
  assert.equal(await storage.get("offline-key"), null);
  assert.equal(attempts, 1);
  connections[0].onversionchange();
  assert.equal(connections[0].closed, true);
  assert.equal(await storage.get("offline-key"), null);
  assert.equal(attempts, 2);
});
