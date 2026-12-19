export type OidcIdTokenExpectation = { issuer: string; clientId: string; nonce: string };
export function verifyIdToken(
  idToken: string,
  provider: { jwks_uri: string },
  expected: OidcIdTokenExpectation,
  fetcher?: (input: RequestInfo | URL, init?: RequestInit) => Promise<{ ok: boolean; json: () => Promise<unknown> }>,
  cryptoApi?: Crypto
): Promise<void>;
