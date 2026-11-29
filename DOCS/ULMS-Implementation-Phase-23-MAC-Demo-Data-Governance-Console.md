# Implementation Phase 23 — MAC Demo Data Governance Console

**Status:** IMPLEMENTED UI FOUNDATION — MERGED INTO MAIN  
**Date:** 2026-11-29  
**Dependency:** Phase 21 MAC management API and Phase 22 standard fixture catalog, merged into `main`.\n**Merge evidence:** PR [#31](https://github.com/helloinnovators4/ulms/pull/31), merge commit `4432fd0776553ab2a288321458b12e27dc3234d3`; CI run [46238780992](https://github.com/helloinnovators4/ulms/actions/runs/46238780992) passed docs:check, lint, typecheck, tests and build.

## Delivered in this phase branch

1. Adds a responsive React MAC demo-data governance console and mounts it as the web application shell.
2. Loads only the metadata inventory through the existing authenticated MAC API.
3. Loads the standard synthetic fixture manifest and displays its four fictional demo-only records.
4. Requests an independent approval for fixture creation and each dataset lifecycle mutation.
5. Separates approval decision from execution; the UI does not execute a mutation until the API confirms approval.
6. Supports enable/disable, hide/unhide and permanent removal through the existing separately approved API operations.
7. Refreshes inventory after successful execution and shows explicit success, denial and failure states.
8. Passes bearer credentials only as an in-memory `accessToken` prop supplied by a future OIDC session provider. The component does not request, store or persist credentials.
9. Adds web tests for unauthenticated behavior, bearer forwarding, fixture preview, two-person approval and approved creation.

## Security and integration boundaries

- No unauthenticated inventory or mutation requests are sent.
- No access token is collected in a form, local storage, session storage, or browser persistence.
- The backend remains the sole authority for OIDC validation, MFA, permission checks, independent approval, production fail-closed behavior and immutable audit.
- The UI cannot bypass the approval API or write directly to MongoDB.
- The current web root has no OIDC session provider; the console displays a sign-in integration-required state until a verified access token is injected.
- A single administrator cannot self-approve where the backend's independent-actor policy forbids it.
- Datasets are created disabled and hidden; visibility and enablement are separate approved operations.
- No data is seeded at application startup.

## Acceptance requirements

- Web typecheck, lint, unit tests and production build pass.
- No bearer token is stored by the component.
- Without an injected token, no API request is made.
- With a token, inventory and fixture-template requests use the bearer header.
- Creation and lifecycle actions require an approval ID and a separately recorded approved decision.
- Rejected or denied operations are not reported as successful.
- Backend authorization and audit tests remain green.
- Current-head CI passed before merge.

## Explicit non-deliverables

No OIDC login/PKCE/session provider, production identity-provider configuration, complete MAC navigation or other platform-administration workflows, MAD dashboard, production deployment, or live IdP/MongoDB acceptance is claimed. DOC-070 remains FOUNDATION ONLY until its full approved scope and acceptance are delivered.
