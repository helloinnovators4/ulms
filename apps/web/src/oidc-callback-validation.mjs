const MAX_PENDING_AGE_MS = 10 * 60 * 1000;

export function validatePendingAuthorization(rawPending, returnedState, issuer, now = Date.now()) {
  if (typeof rawPending !== "string" || typeof returnedState !== "string" || !returnedState ||
      typeof issuer !== "string" || !issuer) {
    throw new Error("OIDC state validation failed.");
  }
  let pending;
  try {
    pending = JSON.parse(rawPending);
  } catch {
    throw new Error("OIDC state validation failed.");
  }
  if (!pending || typeof pending !== "object" || typeof pending.state !== "string" ||
      typeof pending.verifier !== "string" || pending.verifier.length < 43 || pending.verifier.length > 128 ||
      typeof pending.nonce !== "string" || pending.nonce.length < 32 || pending.nonce.length > 128 ||
      pending.issuer !== issuer || !Number.isSafeInteger(pending.createdAt) ||
      pending.state !== returnedState || now - pending.createdAt < 0 ||
      now - pending.createdAt > MAX_PENDING_AGE_MS) {
    throw new Error("OIDC state validation failed.");
  }
  return pending;
}
