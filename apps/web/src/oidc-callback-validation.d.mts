export type PendingAuthorizationState = {
  state: string;
  verifier: string;
  createdAt: number;
  nonce: string;
  issuer: string;
};
export function validatePendingAuthorization(
  rawPending: string | null,
  returnedState: string | null,
  issuer: string,
  now?: number
): PendingAuthorizationState;
