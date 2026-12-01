# Implementation Phase 24 — OIDC Web Session Provider

**Status:** IMPLEMENTED FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 23 MAC demo-data console shell and the existing API-side OIDC/JWKS bearer verifier.
**Merge evidence:** PR [#34](https://github.com/helloinnovators4/ulms/pull/34), merge commit `6ceda318aeb1ae7737913af8a0291e6abffb9611`; CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083) passed docs:check, lint, typecheck, tests and build.

## Delivered in this phase

1. Adds a browser OIDC session provider using Authorization Code flow with PKCE S256 and a public client; no client secret is shipped to the browser.
2. Discovers authorization, token and JWKS endpoints from the configured issuer and rejects issuer mismatches or non-HTTPS production endpoints.
3. Generates and checks one-time state, PKCE verifier/challenge and nonce values; transient flow values are held only in session storage and cleared after callback processing.
4. Validates the ID-token RS256 signature against the issuer's published JWKS and validates issuer, audience/authorized party, expiry, not-before and nonce claims.
5. Keeps the API access token in React memory only; it is not placed in local storage, session storage, cookies or URL state.
6. Connects the session token to the existing MAC demo-data console and provides explicit sign-in/sign-out controls.
7. Adds public Vite configuration keys to `apps/web/.env.example`; the identity provider must register the exact redirect URI and issue an API-audience access token accepted by the backend verifier.

## Security and integration boundaries

- Authorization Code + PKCE is used; implicit and resource-owner-password flows are not implemented.
- Browser configuration contains only a public client ID. No client secret is accepted or stored.
- State, verifier and nonce are short-lived session-storage values; access and ID tokens are never persisted by the application.
- ID-token signature and required claims are checked before the access token reaches the MAC console.
- The API remains authoritative for access-token signature/issuer/audience validation, MFA freshness, platform-admin grants, permission checks, independent approvals and audit persistence.
- A valid OIDC login does not itself grant MAC permissions.
- Local sign-out clears the in-memory token and transient flow values; upstream identity-provider SSO logout and refresh-token rotation are not implemented.
- No production issuer/client registration or live IdP/MongoDB acceptance is claimed.

## Acceptance requirements

- Web typecheck, lint, unit tests and production build passed in CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083).
- Missing OIDC configuration fails closed and displays a configuration-required state.
- Callback state mismatch, missing verifier/nonce, issuer mismatch, invalid ID-token signature, wrong audience, expired/not-yet-valid token and nonce mismatch are rejected.
- The access token is held in memory only and is cleared on sign-out.
- Unauthenticated MAC requests remain suppressed; authenticated API requests use the bearer header.
- Existing MAC approval separation and backend authorization/audit tests remain green.

## Explicit non-deliverables

Complete MAC navigation, broader platform-administration workflows, MAD dashboard, tenant fixture consumer integration, upstream SSO logout, refresh-token lifecycle, production identity-provider registration, live MongoDB/IdP acceptance and production deployment remain outstanding. DOC-070 remains FOUNDATION ONLY; no functional module is counted complete by this phase.


## Signing-algorithm compatibility

The browser verifier currently accepts RS256 ID tokens only. The API bearer verifier accepts RS256 or ES256 JWT access tokens for the API audience. This is an intentional record of the current separate token-class contracts, not a claim that every OIDC provider is compatible. See the [OIDC Token Compatibility Contract](ULMS-OIDC-Token-Compatibility-Contract.md) for provider registration and live acceptance requirements.


## OIDC callback correlation hardening — PR #184

PR [#184](https://github.com/helloinnovators4/ulms/pull/184) ensures that authorization error callbacks are correlated to the initiating browser transaction using the saved state, PKCE verifier, nonce, and issuer. One-time transaction values are cleared before configuration validation so malformed configuration cannot leave stale callback secrets in session storage. Regression tests cover mismatched state on provider-error callbacks and cleanup when configuration is invalid. The change merged as `2750280a285886468a8e654f419982f9515f79da` after all six CI gates passed in [run 46568933275](https://github.com/helloinnovators4/ulms/actions/runs/46568933275).

The current browser ID-token and API access-token algorithm/audience contract is documented in [ULMS OIDC Token Compatibility Contract](ULMS-OIDC-Token-Compatibility-Contract.md). Live identity-provider interoperability remains open.
