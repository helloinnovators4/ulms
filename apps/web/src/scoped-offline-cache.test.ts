import { describe, expect, it } from 'vitest';
import {
  bindScopedOfflineCacheLifecycle,
  createScopedOfflineCache,
  createIndexedDbOfflineStorage,
} from './scoped-offline-cache.mjs';

function memoryStorage() {
  type StoredEntry = { key: string; scope: string; tenantId: string; subjectId: string; [key: string]: unknown };
  const entries = new Map<string, StoredEntry>();
  return {
    entries,
    async get(key: string) { return entries.get(key) ?? null; },
    async put(entry: unknown) { const stored = entry as StoredEntry; entries.set(stored.key, structuredClone(stored)); },
    async delete(key: string) { entries.delete(key); },
    async deleteScope(scope: string) {
      let count = 0;
      for (const [key, value] of entries) {
        if (value.scope === scope) { entries.delete(key); count += 1; }
      }
      return count;
    },
    async listAll() { return [...entries.values()]; },
  };
}

const base = {
  tenantId: 'tenant-a',
  subjectId: 'user-1',
  kind: 'published-learning-content' as const,
  recordId: 'course-101',
};

describe('scoped offline cache parity foundation', () => {
  it('isolates approved published content by tenant and authenticated subject', async () => {
    const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
    await cache.put({ ...base, payload: { title: 'Course overview', sections: ['Week 1'] } });
    expect(await cache.get(base)).toEqual({ title: 'Course overview', sections: ['Week 1'] });
    expect(await cache.get({ ...base, subjectId: 'user-2' })).toBeNull();
    expect(await cache.get({ ...base, tenantId: 'tenant-b' })).toBeNull();
  });

  it('rejects unapproved kinds, invalid scope identifiers and sensitive payload fields', async () => {
    const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
    await expect(cache.put({ ...base, kind: 'student-grades' as never, payload: { grade: 'A' } })).rejects.toThrow('OFFLINE_RECORD_ID_OR_KIND_INVALID');
    await expect(cache.put({ ...base, tenantId: '../tenant', payload: { title: 'x' } })).rejects.toThrow('OFFLINE_SCOPE_INVALID');
    await expect(cache.put({ ...base, payload: { title: 'x', accessToken: 'do-not-cache' } })).rejects.toThrow('OFFLINE_SENSITIVE_FIELD_REJECTED');
    await expect(cache.put({ ...base, payload: ['not', 'an', 'object'] as never })).rejects.toThrow('OFFLINE_PAYLOAD_INVALID');
  });

  it('rejects contact-like values inside otherwise allowed text fields', async () => {
    const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
    await expect(cache.put({ ...base, payload: { title: 'Contact: person@example.test' } })).rejects.toThrow('OFFLINE_SENSITIVE_TEXT_REJECTED');
    await expect(cache.put({ ...base, payload: { description: 'Call +31 6 1234 5678' } })).rejects.toThrow('OFFLINE_SENSITIVE_TEXT_REJECTED');
    await expect(cache.put({ ...base, payload: { title: 'Private contact: 0612345678' } })).rejects.toThrow('OFFLINE_SENSITIVE_TEXT_REJECTED');
    await expect(cache.put({ ...base, payload: { title: 'Course overview', description: 'Study materials for term 1.' } })).resolves.toBeDefined();
  });

  it('enforces bounded expiry and purges expired records', async () => {
    const storage = memoryStorage();
    let now = 1000;
    const cache = createScopedOfflineCache({ storage, now: () => now });
    await expect(cache.put({ ...base, payload: { title: 'x' }, ttlMs: 8 * 24 * 60 * 60 * 1000 })).rejects.toThrow('OFFLINE_TTL_INVALID');
    await cache.put({ ...base, payload: { title: 'x' }, ttlMs: 100 });
    now = 1100;
    expect(await cache.get(base)).toBeNull();
    expect(storage.entries.size).toBe(0);
  });

  it('rejects accessors and hostile proxy inputs without invoking getters', async () => {
    const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
    let calls = 0;
    const hostile: Record<string, unknown> = { ...base, payload: { title: 'safe' } };
    Object.defineProperty(hostile, 'tenantId', {
      enumerable: true,
      get() { calls += 1; return 'tenant-b'; },
    });
    await expect(cache.put(hostile as never)).rejects.toThrow('OFFLINE_INPUT_INVALID');
    const proxy = new Proxy({ ...base, payload: { title: 'safe' } }, {
      ownKeys() { throw new Error('blocked reflection'); },
    });
    await expect(cache.put(proxy as never)).rejects.toThrow('OFFLINE_INPUT_INVALID');
    expect(calls).toBe(0);
  });

  it('rejects accessor-backed and sparse arrays without invoking array getters', async () => {
    const cache = createScopedOfflineCache({ storage: memoryStorage(), now: () => 1000 });
    let calls = 0;
    const accessorArray: unknown[] = [];
    Object.defineProperty(accessorArray, '0', {
      enumerable: true,
      configurable: true,
      get() { calls += 1; return 'unsafe'; },
    });
    accessorArray.length = 1;
    await expect(cache.put({ ...base, payload: { sections: accessorArray } })).rejects.toThrow('OFFLINE_PAYLOAD_INVALID');
    const sparseArray = new Array(1);
    await expect(cache.put({ ...base, payload: { sections: sparseArray } })).rejects.toThrow('OFFLINE_PAYLOAD_INVALID');
    expect(calls).toBe(0);
  });

  it('snapshots caller identity before asynchronous storage can observe later mutation', async () => {
    let release!: () => void;
    const storage = memoryStorage();
    const originalPut = storage.put;
    storage.put = async (entry: unknown) => {
      await new Promise<void>(resolve => { release = resolve; });
      await originalPut(entry);
    };
    const cache = createScopedOfflineCache({ storage, now: () => 1000 });
    const input = { ...base, payload: { title: 'safe' } };
    const pending = cache.put(input);
    input.tenantId = 'tenant-b';
    input.subjectId = 'user-2';
    release();
    await pending;
    expect([...storage.entries.values()][0].tenantId).toBe('tenant-a');
    expect([...storage.entries.values()][0].subjectId).toBe('user-1');
  });

  it('clears only the previous verified scope after tenant context changes', async () => {
    const storage = memoryStorage();
    const cache = createScopedOfflineCache({ storage, now: () => 1000 });
    await cache.put({ ...base, payload: { title: 'tenant A' } });
    await cache.put({ ...base, tenantId: 'tenant-b', payload: { title: 'tenant B' } });
    let scope = { tenantId: 'tenant-a', subjectId: 'user-1' };
    const listeners = new Map<string, (event?: unknown) => void>();
    const eventTarget = {
      addEventListener(name: string, listener: EventListenerOrEventListenerObject) { listeners.set(name, listener as (event?: unknown) => void); },
      removeEventListener(name: string) { listeners.delete(name); },
    };
    const binding = bindScopedOfflineCacheLifecycle({ cache, getScope: () => scope, eventTarget });
    scope = { tenantId: 'tenant-b', subjectId: 'user-1' };
    listeners.get('ulms:tenant-context-changed')?.();
    await binding.flush();
    expect(await cache.get(base)).toBeNull();
    expect(await cache.get({ ...base, tenantId: 'tenant-b' })).toEqual({ title: 'tenant B' });
    await binding.dispose();
    expect(listeners.size).toBe(0);
  });

  it('retries IndexedDB database opening after a transient failure', async () => {
    let attempts = 0;
    const database = {
      transaction() {
        const transaction: { oncomplete?: (() => void) | null; objectStore(): { get(): { result: null } } } = {
          objectStore() { return { get() { return { result: null }; } }; }
        };
        queueMicrotask(() => transaction.oncomplete?.());
        return transaction;
      },
    };
    const indexedDBFactory = {
      open() {
        attempts += 1;
        const request: Record<string, unknown> & { onerror?: () => void; onsuccess?: () => void; error?: Error; result?: unknown } = {};
        queueMicrotask(() => {
          if (attempts === 1) {
            request.error = new Error('temporary storage failure');
            request.onerror?.();
          } else {
            request.result = database as unknown as IDBDatabase;
            request.onsuccess?.();
          }
        });
        return request;
      },
    } as unknown as IDBFactory;
    const storage = createIndexedDbOfflineStorage({ indexedDBFactory, keyRange: { only: (value: string) => value } as unknown as typeof IDBKeyRange });
    await expect(storage.get('offline-key')).rejects.toThrow('temporary storage failure');
    await expect(storage.get('offline-key')).resolves.toBeNull();
    expect(attempts).toBe(2);
  });

  it('reopens the IndexedDB connection after a version-change event', async () => {
    let attempts = 0;
    const connections: Array<{ closed: boolean; onversionchange?: () => void; close: () => void }> = [];
    const indexedDBFactory = {
      open() {
        attempts += 1;
        const database = {
          closed: false,
          close() { this.closed = true; },
          transaction() {
            const transaction: { oncomplete?: (() => void) | null; objectStore(): { get(): { result: null } } } = {
              objectStore() { return { get() { return { result: null }; } }; }
            };
            queueMicrotask(() => transaction.oncomplete?.());
            return transaction;
          },
        };
        connections.push(database);
        const request: { result?: IDBDatabase; onsuccess?: () => void; onerror?: () => void } = {};
        queueMicrotask(() => {
          request.result = database as unknown as IDBDatabase;
          request.onsuccess?.();
        });
        return request;
      },
    } as unknown as IDBFactory;
    const storage = createIndexedDbOfflineStorage({ indexedDBFactory, keyRange: { only: (value: string) => value } as unknown as typeof IDBKeyRange });
    await expect(storage.get('offline-key')).resolves.toBeNull();
    expect(attempts).toBe(1);
    connections[0].onversionchange?.();
    expect(connections[0].closed).toBe(true);
    await expect(storage.get('offline-key')).resolves.toBeNull();
    expect(attempts).toBe(2);
  });

});
