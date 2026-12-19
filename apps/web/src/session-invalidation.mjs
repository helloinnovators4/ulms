const SESSION_INVALIDATION_KEY = 'ulms.session.invalidated';

/** Broadcast logout/expiry without persisting credentials or identity data. */
export function announceSessionInvalidation(storage?: Pick<Storage, 'setItem'>): void {
  try {
    const targetStorage = storage ?? window.localStorage;
    targetStorage.setItem(SESSION_INVALIDATION_KEY, `${Date.now()}:${Math.random()}`);
  } catch {
    // Storage may be unavailable; the current tab still completes local cleanup.
  }
}

/** Listen only to other tabs; storage events do not fire in the writing tab. */
export function subscribeToSessionInvalidation(
  onInvalidated: () => void,
  target: Pick<Window, 'addEventListener' | 'removeEventListener'> = window,
): () => void {
  const handler = (event: Event) => {
    const storageEvent = event as StorageEvent;
    if (storageEvent.key === SESSION_INVALIDATION_KEY && storageEvent.newValue !== null) onInvalidated();
  };
  target.addEventListener('storage', handler);
  return () => target.removeEventListener('storage', handler);
}
