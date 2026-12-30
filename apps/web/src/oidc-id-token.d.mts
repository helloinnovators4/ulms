export interface OidcDiscoveryDocument { jwks_uri: string }
export interface OidcExpectedClaims { issuer: string; clientId: string; nonce: string }
export interface OidcJsonResponse { ok: boolean; json(): Promise<unknown> }
export type OidcFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<OidcJsonResponse>;
export function verifyIdToken(
  idToken: string,
  provider: OidcDiscoveryDocument,
  expected: OidcExpectedClaims,
  fetcher?: OidcFetch,
  cryptoApi?: Crypto
): Promise<void>;
