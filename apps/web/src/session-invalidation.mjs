const SESSION_INVALIDATION_KEY = 'ulms.session.invalidated';

/** Broadcast logout/expiry without persisting credentials or identity data. */
export function announceSessionInvalidation(storage) {
  try {
    const targetStorage = storage ?? globalThis.window.localStorage;
    targetStorage.setItem(SESSION_INVALIDATION_KEY, `${Date.now()}:${Math.random()}`);
  } catch {
    // Storage may be unavailable; the current tab still completes local cleanup.
  }
}

/** Listen only to other tabs; storage events do not fire in the writing tab. */
export function subscribeToSessionInvalidation(onInvalidated, target = globalThis.window) {
  const handler = (event) => {
    if (event.key === SESSION_INVALIDATION_KEY && event.newValue !== null) onInvalidated();
  };
  target.addEventListener('storage', handler);
  return () => target.removeEventListener('storage', handler);
}
