# ULMS OIDC Token Compatibility Contract

**Status:** Repository-observed compatibility baseline; identity-provider approval and live interoperability testing remain OPEN  
**Scope:** Browser OpenID Connect ID-token validation and API bearer JWT access-token validation  
**Authority:** Current verifier implementations in Phase 02 and Phase 24; this document records their actual contract and does not select an identity provider.

## 1. Token classes are not interchangeable

| Token class | Consumer | Required audience | Current accepted signing algorithms | Validation purpose |
|---|---|---|---|---|
| OIDC ID token | Browser OIDC session provider | Configured web client ID | RS256 only | Proves the authentication event to the public browser client; validates issuer, audience/authorized party, signature, expiry, issued-at, not-before when present, and nonce |
| JWT access token | ULMS API bearer verifier | Configured API audience (`OIDC_AUDIENCE`) | RS256 or ES256 | Authorizes the API to accept a bearer identity after issuer, audience, signature, expiry, subject, and multi-audience authorized-party checks |

An ID token must not be substituted for an API access token. The API verifier is intended for a JWT access token whose audience is the API audience. Opaque access tokens are not accepted by the current API verifier.

## 2. Browser ID-token contract

The current browser implementation:

- Uses Authorization Code flow with PKCE S256 and a public client; no client secret is shipped.
- Requires the ID-token JOSE header to specify `alg=RS256` and a non-empty `kid`.
- Selects a published JWKS key with matching `kid`, RSA key type, signing use when specified, RS256 algorithm when specified, and verify key operation when specified.
- Verifies RSASSA-PKCS1-v1_5 with SHA-256 using WebCrypto.
- Requires exact configured issuer, client ID in `aud`, matching `azp` when multiple audiences exist, future `exp`, `iat` no more than 60 seconds in the future, valid `nbf` when present, and the transaction nonce.
- Holds the access token in React memory only and clears the local session on sign-out or expiry.

## 3. API access-token contract

The API verifier:

- Requires `OIDC_ISSUER`, `OIDC_AUDIENCE`, and `OIDC_JWKS_URI`.
- Requires HTTPS issuer and JWKS endpoints in production; localhost HTTP is permitted only outside production when both configured hosts are localhost.
- Retrieves signing keys by `kid` from the configured JWKS endpoint with caching, rate limiting, and a five-second fetch timeout.
- Allows only RS256 and ES256; unsigned, symmetric, and other algorithms are rejected.
- Requires exact issuer and API audience, non-empty `sub`, and finite numeric `exp`; uses five seconds of clock tolerance.
- Requires `azp` to equal the configured API audience when the token contains multiple audiences.
- Fails closed when required configuration is absent or JWKS is unavailable.

## 4. Provider registration requirements

A provider proposed for ULMS must demonstrate all of the following before approval:

1. Authorization Code + PKCE S256 for the browser public client.
2. RS256-signed ID tokens with stable key IDs and a discoverable JWKS endpoint.
3. JWT access tokens intended for the configured API audience, signed using RS256 or ES256.
4. Issuer consistency between discovery metadata, ID tokens, API access tokens, and API configuration.
5. Key rotation that safely overlaps old and new public keys long enough for token validity and verifier cache behavior.
6. Correct audience and authorized-party claims for both token classes.
7. Documented token lifetime, clock synchronization, revocation/introspection behavior, and emergency key-compromise procedure.
8. Live integration evidence for successful login, API authorization, invalid issuer/audience/nonce, unsupported algorithms, expired tokens, key rotation, JWKS outage, and sign-out/expiry behavior.

If a candidate provider cannot issue both the required RS256 ID token and an API-audience JWT access token with an allowed API signing algorithm, it is incompatible with the current implementation unless an approved architecture change updates the code, tests, threat model, and this contract together.

## 5. Configuration consistency

- `VITE_OIDC_ISSUER` and `OIDC_ISSUER` must identify the same issuer.
- Browser discovery obtains the JWKS URI from provider metadata. `OIDC_JWKS_URI` must resolve to the corresponding trusted issuer key set used for API access-token verification.
- `VITE_OIDC_CLIENT_ID` is the public browser client ID and is not the API audience.
- `OIDC_AUDIENCE` is the API resource audience and is not automatically the browser client ID.
- Redirect URI registration must exactly match `VITE_OIDC_REDIRECT_URI` (or the current application origin when omitted).
- All production issuer, discovery, token, and JWKS endpoints must use HTTPS.

## 6. Explicit limitations and acceptance gates

No identity provider, issuer, client, API audience, signing key, or production credential has been selected or provisioned. Unit tests and green CI do not prove interoperability with a real provider. Live provider integration, key rotation, API audience enforcement, token revocation strategy, and MFA/session lifecycle acceptance remain open. The browser currently accepts RS256 ID tokens only; ES256 support in the API verifier does not imply ES256 browser ID-token support.

**Acceptance status:** Compatibility baseline documented from source; provider decision and live acceptance OPEN. Not production-ready.
