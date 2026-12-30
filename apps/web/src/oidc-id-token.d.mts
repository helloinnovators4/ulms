export interface OidcDiscoveryDocument { jwks_uri: string }
export interface OidcExpectedClaims { issuer: string; clientId: string; nonce: string }
export function verifyIdToken(
  idToken: string,
  provider: OidcDiscoveryDocument,
  expected: OidcExpectedClaims,
  fetcher?: typeof fetch,
  cryptoApi?: Crypto
): Promise<void>;
