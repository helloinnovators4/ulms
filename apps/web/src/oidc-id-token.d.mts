export type OidcIdTokenExpectation = {
  issuer: string;
  clientId: string;
  nonce: string;
};
export type OidcJwksProvider = { jwks_uri?: string };
export function verifyIdToken(
  idToken: string,
  provider: OidcJwksProvider,
  expected: OidcIdTokenExpectation
): Promise<void>;
