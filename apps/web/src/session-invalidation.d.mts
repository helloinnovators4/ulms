export function announceSessionInvalidation(storage?: Pick<Storage, 'setItem'>): void;
export function subscribeToSessionInvalidation(onInvalidated: () => void, target?: Pick<Window, 'addEventListener' | 'removeEventListener'>): () => void;
