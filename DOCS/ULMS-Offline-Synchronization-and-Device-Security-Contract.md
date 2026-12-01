# ULMS Offline Synchronization and Device Security Contract

**Status:** Architecture and security baseline; implementation authorization and institutional policy decisions remain OPEN  
**Workstream:** OFFLINE-001 / DEVICE-001  
**Authority:** Canonical requirement DOC-120, ULMS PWA static-shell boundary, tenant-isolation model, authorization model and academic-record integrity rules  
**Non-goal:** This contract does not enable offline writes, authenticated-data caching, or device bridge access.

## 1. Current verified state

The web application has a static-shell PWA only: a generated manifest/service worker, precached static build assets, no Workbox runtime caching strategies, API/auth navigation-fallback exclusions, prompt-based updates, and a production-build verifier. This does not provide IndexedDB persistence, offline mutations, background sync, offline grades/attendance, or a Device SDK. Keep the service-worker runtime cache empty until the controls in this contract are implemented and independently accepted.

## 2. Security invariants

1. **Server authority:** The server remains authoritative for identity, membership, tenant scope, authorization, academic state, workflow transitions, timestamps, and audit evidence.
2. **No offline privilege:** Offline data never grants access, extends a session, or proves current membership/permission. Every synchronization request is authenticated and authorized again by the server using current policy.
3. **Tenant/account isolation:** Every local record and queued operation is partitioned by tenant, subject, membership and local session generation. Never infer or accept a tenant partition from an untrusted payload without comparing it to the currently authenticated server context.
4. **No credential persistence:** Do not persist bearer access tokens, refresh tokens, OIDC authorization codes, PKCE verifiers, or session cookies in IndexedDB, Cache Storage, localStorage, or queued operation envelopes.
5. **Minimal offline data:** Default is no authenticated personal or academic data offline. Each offline data class and action requires explicit institution policy, purpose, retention, and risk approval before implementation.
6. **No silent academic overwrite:** Grades, assessment outcomes, attendance, official results, identity links, finance transactions, approvals, and other authoritative records must not use last-write-wins or client-clock ordering. Offline edits cannot finalize an official record without server validation and the existing approval/audit workflow.
7. **At-least-once delivery:** Network retries may deliver a mutation more than once. Exactly-once transport is not assumed; server-side idempotency and durable deduplication are mandatory for any approved queued mutation.
8. **Audit at acceptance:** A client-generated local event is not institutional audit evidence. The server creates authoritative audit evidence only after validating and accepting a mutation.
9. **Fail closed:** Unknown schema, expired authorization context, invalid signatures, tenant mismatch, revoked device, unsupported client version, ambiguous conflict, or incomplete cleanup prevents synchronization and/or access as appropriate.

## 3. Offline data classification and default disposition

| Data/action class | Default offline disposition | Conditions before any enablement |
|---|---|---|
| Application shell, versioned JS/CSS/fonts/icons | Allowed by current static PWA cache | Public static build artifacts only; never embed tenant secrets or user data |
| Public institutional content | Not enabled | Institution approves classification, copyright/licence, publication state, expiry and takedown behavior |
| Authenticated course materials | Prohibited by default | Per-tenant policy, resource-level entitlement, bounded TTL, storage threat assessment, revocation and deletion acceptance |
| Personal profile, identity, membership, contact details | Prohibited | Explicit data minimization and institutional privacy/security approval; no credential material |
| Grades, results, transcripts, assessment submissions | Prohibited for local cache and offline finalization | Any future draft-only exception requires a domain-specific workflow, clear provisional state, server validation, moderation and immutable audit |
| Attendance, examination attempts, official records | Prohibited for offline finalization | Domain-specific signed/verified capture and reconciliation design; server decides acceptance and conflict handling |
| Finance, payment, payroll, sensitive HR or health-related records | Prohibited | Separate approved threat model and legal/privacy assessment; never place payment credentials in offline storage |
| Reversible low-risk user preferences | Candidate for a first offline-write increment | User/tenant scoping, schema versioning, expiry, idempotent sync and explicit logout/account-switch cleanup |
| Device commands, hardware data, local bridge operations | Prohibited until DEVICE-001 acceptance | Pairing, device identity, capability grants, revocation, secure transport and replay protection |

No category beyond the static application shell is enabled by this document.

## 4. Local persistence boundary

Before IndexedDB is introduced, define a versioned schema and an explicit owner for every object store. At minimum, any future record must carry:

- schema version and record type;
- tenant ID, authenticated subject ID and membership ID;
- local session-generation identifier (rotated at sign-in/account switch);
- server resource ID and server revision/ETag where applicable;
- creation/expiry metadata, with client timestamps treated as advisory only;
- data classification and purpose;
- integrity metadata for mutation envelopes.

Partitioning is a defense-in-depth measure, not authorization. Every read/write must check the active tenant/subject/membership/session generation. A missing or mismatched partition fails closed. Never place secrets or bearer credentials in object-store keys or values.

Browser storage is not a trusted hardware vault. Encryption at rest is not guaranteed by IndexedDB or WebCrypto alone: a same-origin script compromise/XSS may access plaintext or invoke a non-extractable key. Any encryption design must document key provenance, lifecycle, origin compromise limits, supported-browser behavior and recovery. Do not claim device-bound encryption unless a verified platform keystore is used. Storage quota eviction, private-browsing restrictions, user clearing, browser crashes and device loss are expected failure modes.

## 5. Mutation envelope and synchronization state machine

Any future approved queue item must be a bounded, schema-versioned envelope with at least:

- globally unique operation ID and server-enforced idempotency key;
- tenant, subject, membership and session-generation binding;
- domain, resource ID, action and payload schema version;
- expected server revision/ETag or explicit create precondition;
- canonical payload hash and bounded payload;
- client-created timestamp for display/diagnostics only (never ordering authority);
- expiry and policy/version context.

Do not persist an access token in the envelope. At send time, acquire a currently valid authenticated session and let the API re-resolve membership and permissions. The server must reject an envelope whose tenant/subject/membership does not match the authenticated context, whose resource is outside the tenant, whose operation is expired, or whose action is no longer authorized.

Required states: `QUEUED`, `SENDING`, `ACCEPTED`, `CONFLICT`, `REJECTED`, `NEEDS_AUTHENTICATION`, `EXPIRED`, and `CANCELLED`. State transitions must be persisted transactionally with the local queue update. A network failure returns to retryable queued state with bounded exponential backoff and jitter; user-visible status must distinguish waiting, retrying, conflict, rejected and accepted. A client must never display an operation as accepted before receiving a server acceptance response.

## 6. Idempotency, ordering and conflict resolution

- The API must atomically bind an idempotency key to the authenticated tenant, subject, domain action and canonical payload hash.
- Reuse of a key with a different payload or scope is rejected; a retry with the same key and payload returns the original outcome.
- Server-side deduplication retention must exceed the maximum client queue lifetime and be documented.
- Ordering is per resource/domain aggregate, not based on untrusted device clocks.
- A stale expected revision returns a typed conflict; do not silently overwrite.
- Domain owners must define merge semantics. If no safe deterministic merge exists, require an authorized human resolution with both versions preserved.
- Academic records, finance, identity, permissions and privileged actions require domain-specific workflows and cannot use generic last-write-wins.
- Revocation, account suspension, tenant closure, role change or policy change must invalidate queued operations as appropriate and trigger reauthorization.

## 7. Logout, account switch, revocation and recovery

Before any authenticated offline storage is enabled, implement and test:

1. Stop new queue writes and synchronization for the departing session.
2. Cancel or mark in-flight operations as uncertain; query the server by idempotency key before any retry.
3. Clear all tenant/subject/membership/session-generation stores, derived caches, service-worker messages and local indexes for the departing context.
4. Rotate the local session generation on the next sign-in; never reopen a previous account's namespace by user-controlled selection.
5. Clear state on logout, account switch, membership revocation, tenant suspension/closure, device revocation and detected authorization expiry.
6. If cleanup fails or storage remains inaccessible, block access to protected offline content and report cleanup as incomplete; do not claim secure erasure.
7. Handle browser storage eviction, quota exhaustion, corruption, schema migration failure, clock rollback, app upgrade/rollback, device loss and backup/restore as explicit recovery cases.

Browser deletion is best-effort and cannot guarantee forensic erasure from operating-system/browser backups. Product copy must state the actual guarantee.

## 8. Device SDK and Local Device Bridge trust boundary

Treat every local bridge, browser extension, USB/Bluetooth/NFC device and SDK client as untrusted. Before enabling a bridge:

- establish a documented device identity and institution-authorized enrollment/pairing ceremony;
- bind a device public key to tenant, owner, capabilities, expiry and revocation status;
- require explicit, least-privilege capability grants per operation;
- authenticate local transport and defend against DNS rebinding, origin confusion, cross-site requests and unauthorized local network access;
- use challenge/response nonces, expiry and replay detection for commands;
- sign/version device messages and reject unknown schema or firmware/client versions;
- keep device credentials separate from user bearer tokens and rotate/revoke them independently;
- record authoritative server audit after command validation/acceptance;
- provide lost-device revocation and key-compromise response;
- document supported hardware, OS/browser matrix and physical threat assumptions.

No bridge may bypass API authorization, tenant context, approval workflow or audit controls.

## 9. Required acceptance matrix

| Test area | Required evidence |
|---|---|
| Tenant/account partition | Two tenants and two accounts on one browser cannot read, mutate, replay or infer one another's records |
| Authorization freshness | Role removal, membership revocation, tenant suspension and token expiry block queued operations |
| Replay/idempotency | Duplicate delivery creates one accepted state transition; altered payload under same key is rejected |
| Conflict | Stale revisions produce typed conflict; academic/financial/identity records never silently overwrite |
| Logout/account switch | Queue stopped, scoped data cleared, old session generation rejected, cleanup failure blocks protected offline access |
| Storage failure | Quota, eviction, corruption, migration failure and browser restart recover without falsely claiming accepted writes |
| XSS/storage compromise | Threat model demonstrates limits; no credentials persisted; sensitive data minimization and CSP controls verified |
| Service worker | Browser Cache Storage inspection confirms no authenticated API data, tokens, HTML account pages or private responses are cached |
| Device lifecycle | Pair, authorize, least-privilege operation, replay rejection, revoke, lost-device recovery and audit are tested |
| Academic integrity | Offline drafts remain provisional; server validation, moderation, approval and release rules remain authoritative |

## 10. Decisions required before implementation

The authorized product/security/institutional owners must decide:

- which institutions, user roles, devices and workflows are in scope;
- exact offline data classes and actions, purpose and lawful basis;
- retention/expiry, storage quota, and deletion expectations;
- whether encryption is required and the acceptable browser/platform key-management model;
- supported browsers, operating systems, device types and minimum versions;
- queue lifetime, retry budget, sync cadence and user-visible conflict ownership;
- per-domain conflict rules and whether any academic workflow permits provisional capture;
- device enrollment authority, capability catalogue, revocation and incident response;
- accessibility and operational support for prolonged offline use.

Do not infer these decisions from the generic DOC-120 requirements.

## 11. Delivery gates

- **Gate A — static shell:** implemented; generated build artifacts verified; real-browser PWA acceptance OPEN.
- **Gate B — local non-sensitive state:** DECISION REQUIRED; start only with a narrowly approved preference/settings use case and cleanup tests.
- **Gate C — authenticated read-only data:** BLOCKED pending data-classification, encryption/storage, revocation, expiry and Cache Storage decisions.
- **Gate D — queued mutations:** BLOCKED pending server idempotency, per-domain revision/conflict contract, queue lifecycle and authorization-freshness tests.
- **Gate E — academic/financial/identity writes:** BLOCKED pending separate domain-specific approval and integrity workflows; never generic sync.
- **Gate F — Device SDK/Local Bridge:** BLOCKED pending device identity, pairing, capability, transport, replay and revocation architecture.

**Acceptance status:** This contract closes a design-definition gap only. It does not implement offline data storage, offline writes, background synchronization, or device connectivity. OFFLINE-001 and DEVICE-001 remain OPEN.
