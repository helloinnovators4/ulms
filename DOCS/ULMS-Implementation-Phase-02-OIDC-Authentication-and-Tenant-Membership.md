# Implementation Phase 02 — OIDC Authentication and Tenant Membership

**Status:** Code implemented; CI passed on commit `d254064f570aaffb53c8d0ca7cd8cab21ad2bcb4` in [run 46177603189](https://github.com/helloinnovators4/ulms/actions/runs/46177603189).  
**Identity-provider decision:** Provider-neutral OIDC/JWT configuration. No specific identity provider, tenant, client, issuer, or credential has been selected or provisioned.  
**Prerequisite:** Phase 01 tenant-safe MongoDB foundation.

## 1. Delivered

- Add a configurable JWT verification service using issuer, audience, and JWKS endpoint configuration.
- Verify asymmetric JWT signatures using an allowlist of RS256 and ES256; reject unsigned, symmetric, or otherwise unsupported algorithms.
- Enforce configured issuer and API audience, token expiry, non-empty subject, and a valid exp claim.
- Apply a five-second clock tolerance and JWKS caching, request rate limiting, and a five-second key-fetch timeout.
- Support signing-key rotation through JWKS key lookup by kid.
- Require HTTPS for issuer and JWKS endpoints in production; allow HTTP only for localhost development.
- Add a deny-by-default bearer authentication guard. It clears any previous request identity before verification and populates request.user only from verified claims.
- Remove the superseded HS256-only guard and its tests to prevent competing authentication mechanisms.
- Remove the standalone tenant-filter helper superseded by the restricted MongoDB tenant-scoped collection boundary.
- Treat X-Tenant-ID as a requested tenant, not proof of access.
- Add active membership lookup in tenant_memberships, verifying tenant and actor predicates, status, membership identifier, role ID structure, and optional validity dates. Phase 04 isolates this as a read-only pre-context lookup.
- Deny ambiguous duplicate active membership records instead of selecting one arbitrarily.
- Populate tenant, membership, and role context only after active membership verification; Phase 04 binds these values into a request-scoped TenantRequestContext.
- Register the verifier, authentication guard, membership service, and tenant context guard in NestJS.
- Add unit tests for missing/malformed bearer tokens, failed verification, missing OIDC configuration, HTTPS enforcement, tenant membership, validity windows, and tenant-context selection.

## 2. Required deployment configuration

| Variable | Required | Meaning |
|---|---|---|
| OIDC_ISSUER | Yes for protected routes | Exact issuer URI expected in JWT iss |
| OIDC_AUDIENCE | Yes for protected routes | API audience expected in JWT aud |
| OIDC_JWKS_URI | Yes for protected routes | HTTPS JSON Web Key Set endpoint |
| NODE_ENV | Yes | Production disables localhost HTTP exceptions |

The institution must select and provision an identity provider, register the ULMS API audience/client, configure issuer and JWKS endpoints, establish key rotation and token policies, and securely deploy the variables. No identity provider is configured by this code alone.

## 3. Tenant membership contract

The initial membership lookup expects documents in the tenant-scoped tenant_memberships collection with:

- tenantId — explicitly included in the dedicated pre-context membership-selection query alongside the verified actor ID and ACTIVE status.
- actorId — verified JWT subject.
- membershipId — stable membership identifier.
- status — ACTIVE, SUSPENDED, or REVOKED.
- roleIds — array of role identifiers; an empty array is valid and grants no roles.
- Optional validFrom and validUntil BSON dates.

The request's X-Tenant-ID is only a selection request. Phase 04 implements the lookup as a dedicated read-only query scoped to the requested tenant and verified actor; it limits candidates to two and rejects duplicate active memberships. Suspended, revoked, absent, malformed, not-yet-valid, and expired memberships are rejected.

## 4. Critical limitations

- No login, logout, refresh-token, password, MFA, account recovery, or session-revocation endpoints are implemented.
- No provider has been selected or configured; protected routes fail closed until configuration exists.
- The guards are registered but are not applied globally and no tenant-owned routes are enabled in this phase.
- RBAC/ABAC policy evaluation, permission matrices, resource-level authorization, privileged access, and separation of duties remain outstanding. A membership role ID is context, not authorization.
- Phase 05 implements strict `tenant_memberships` schema validation, versioned migration history, tenant-local membership uniqueness, and lookup indexes. The migration is explicit (`pnpm db:migrate`) and is not run automatically at API startup. Tenant provisioning workflows, invitation lifecycle, administrative review, and schemas/migrations for other domains remain outstanding.
- JWT revocation/introspection and provider-specific access-token semantics require an explicit identity-provider decision and threat review.
- The tests are unit tests with mocked verification/membership dependencies. They do not prove real issuer interoperability, JWKS rotation against a live provider, database membership integration, or end-to-end security.

Do not expose tenant-owned API routes until a real OIDC provider is configured, identity verification and membership lookup are integration-tested, and deny-by-default RBAC/ABAC is implemented.

## 5. Verification

GitHub Actions run 46177603189 passed install, documentation integrity, lint, typecheck, tests, and build. A real test issuer and MongoDB replica-set integration environment are still required for end-to-end verification.

**Acceptance status:** Authentication and membership boundary code present; CI and live-provider/database verification pending. Not production-ready.


## Signing-algorithm and token-class compatibility

The repository-observed distinction between browser ID-token validation and API JWT access-token validation is recorded in the [OIDC Token Compatibility Contract](ULMS-OIDC-Token-Compatibility-Contract.md). Browser ID tokens are currently RS256-only and audience-bound to the public web client; API bearer JWT access tokens accept RS256 or ES256 and are audience-bound to the API. These token classes must not be interchanged. Provider selection and live issuer/JWKS interoperability remain open.
