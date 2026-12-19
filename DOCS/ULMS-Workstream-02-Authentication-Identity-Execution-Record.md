# ULMS Workstream 02 — Authentication and Identity execution record

**Scope:** OIDC discovery, authorization-code + PKCE, state/nonce handling, ID-token verification, access-token lifetime, authenticated session lifecycle and tenant membership context.

## Security hardening delivered in this increment

- Require exact OIDC issuer matching between configuration, discovery metadata and the signed ID-token issuer claim.
- Validate the ID-token signature using an explicitly identified RS256 RSA signing key from the issuer JWKS.
- Bound token and JWKS input sizes and reject malformed key sets, unsupported algorithms, unknown key IDs and unavailable JWKS.
- Validate audience shape and membership, require the correct authorized party for multiple audiences, and reject any present mismatched `azp`.
- Validate finite expiration, issued-at and not-before claims, plus the transaction nonce.
- Fetch discovery metadata, signing keys and tokens without credentials, with cache disabled and redirects rejected.
- Validate HTTPS endpoint URLs and reject credentials/fragments in issuer and endpoint URLs.
- Bound access-token length and lifetime; reject malformed token responses before creating an authenticated session.

## Repository parity

Both repositories carry the same strict ID-token verifier behavior. `helloinnovators4/ulms` adopts the already established verifier from `developulms/ulms`; the latter adds regression coverage for single-audience `azp` mismatch and malformed/future time claims. Both repositories must pass their own exact-head CI and security checks.

## Verification and remaining lifecycle work

- Unit/regression tests cover signature tampering, issuer, audience, nonce, expiration, authorized party, token time claims, unsupported algorithms, malformed JWKS and JWKS unavailability.
- CI is required before merge in each repository.
- This increment does not by itself complete MFA, account recovery, identity provisioning, session revocation across every client, tenant-membership lifecycle or live authenticated acceptance.
- Workstream 02 remains **IN PROGRESS** until every IAM module and shared completion gate has evidence.
