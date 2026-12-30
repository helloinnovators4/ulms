/**
 * Classifies authentication failures without treating authorization denial as
 * proof that a user's session has expired.
 *
 * A 401 invalidates the local bearer session and requires a fresh sign-in.
 * A 403 keeps the session intact so users can continue with permitted work.
 */
export function classifyAuthFailure(status) {
  if (status === 401) return "session-expired";
  if (status === 403) return "forbidden";
  return null;
}
