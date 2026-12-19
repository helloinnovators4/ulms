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

 
## Additional verifier hardening — 2026-12-19

- Reject JOSE critical-header extensions and RFC 7797 unencoded-payload mode because this verifier only implements compact RS256 JWS.
- Require exactly one matching JWKS key ID; duplicate matching IDs fail closed rather than selecting the first key.
- Require RSA modulus length of at least 2048 bits and public exponent 65537.
- Reject public JWKS entries containing RSA private-key parameters.
- Require a non-empty OIDC subject and non-empty issuer, client-ID and nonce expectations before verification.
- Regression tests now cover all of the above, including duplicate key IDs, weak RSA keys, exposed private-key parameters and missing verifier configuration.
- The verifier implementation is aligned across both repositories (identical executable code; repository-specific explanatory comments remain). Test harnesses follow each repository's native runner: Vitest in the original repository and Node's test runner in the development repository.
- Latest exact-head CI/security runs were triggered on both repositories. At the latest check, workflow execution was still pending/in progress; no successful final CI or CodeQL conclusion is claimed here.

Workstream 02 remains **IN PROGRESS**. MFA, recovery, provisioning/deprovisioning, refresh-token rotation and revocation, complete tenant-membership lifecycle, backend authorization enforcement and live authenticated acceptance remain open.
