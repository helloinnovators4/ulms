export type OidcIdTokenExpectation = { issuer: string; clientId: string; nonce: string };
export function verifyIdToken(
  idToken: string,
  provider: { jwks_uri: string },
  expected: OidcIdTokenExpectation,
  fetcher?: typeof fetch,
  cryptoApi?: Crypto
): Promise<void>;
