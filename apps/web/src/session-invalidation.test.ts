import { afterEach, describe, expect, it, vi } from 'vitest';
import { announceSessionInvalidation, subscribeToSessionInvalidation } from './session-invalidation.mjs';

describe('cross-tab session invalidation', () => {
  afterEach(() => vi.restoreAllMocks());

  it('broadcasts only a non-credential invalidation marker', () => {
    const setItem = vi.fn();
    announceSessionInvalidation({ setItem });
    expect(setItem).toHaveBeenCalledOnce();
    expect(setItem.mock.calls[0][0]).toBe('ulms.session.invalidated');
    expect(setItem.mock.calls[0][1]).toMatch(/^\d+:\d+\.\d+$/);
  });

  it('invalidates only on a matching non-empty storage event and unregisters', () => {
    const listeners = new Map<string, EventListener>();
    const target = {
      addEventListener: vi.fn((name: string, handler: EventListener) => listeners.set(name, handler)),
      removeEventListener: vi.fn((name: string, handler: EventListener) => {
        if (listeners.get(name) === handler) listeners.delete(name);
      }),
    };
    const onInvalidated = vi.fn();
    const stop = subscribeToSessionInvalidation(onInvalidated, target as unknown as Window);
    const handler = listeners.get('storage');
    expect(handler).toBeDefined();
    handler?.({ key: 'unrelated', newValue: '1' } as StorageEvent);
    handler?.({ key: 'ulms.session.invalidated', newValue: null } as StorageEvent);
    expect(onInvalidated).not.toHaveBeenCalled();
    handler?.({ key: 'ulms.session.invalidated', newValue: 'timestamp:nonce' } as StorageEvent);
    expect(onInvalidated).toHaveBeenCalledOnce();
    stop();
    expect(listeners.has('storage')).toBe(false);
  });

  it('does not interrupt local sign-out when browser storage is unavailable', () => {
    expect(() => announceSessionInvalidation({ setItem: () => { throw new Error('blocked'); } })).not.toThrow();
  });
});
