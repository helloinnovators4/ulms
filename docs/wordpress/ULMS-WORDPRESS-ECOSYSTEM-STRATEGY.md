# ULMS WordPress Ecosystem Strategy and Global Technical Research

**Status:** Research and architecture direction; not a release or conformance claim  
**Product:** ULMS University Gateway  
**Positioning:** One Connected University Ecosystem

## 1. Executive decision

Build one WordPress plugin with two complementary modes:

1. **Standalone university publishing and engagement:** works on a normal WordPress installation without a ULMS backend. It provides university-oriented content types, blocks, shortcodes and public publishing workflows.
2. **Connected institutional gateway:** securely connects a university website to a ULMS tenant and exposes only approved, tenant-scoped services.

These are two modes of the same plugin, sharing a stable domain model, admin experience, security foundation and release process.

WordPress is the public presentation and content edge. ULMS remains authoritative for institutional identity, admissions applications, student records, enrolments, teaching operations, grades/results, finance, permissions and audit records. WordPress must never connect directly to the ULMS MongoDB database.

## 2. Global market and competitor investigation

The WordPress education market already has mature course-authoring and course-commerce plugins. ULMS should not enter as a generic clone.

| Product / category | Publicly documented strengths | Strategic implication |
|---|---|---|
| Tutor LMS | Course authoring, quizzes, reports and online-course marketplace | Avoid competing feature-for-feature on course selling as the initial differentiator. |
| LifterLMS | Courses, lessons, quizzes, learner progress, memberships, certificates and extensions | Course delivery is mature; ULMS should offer an institution-wide gateway and source-of-truth architecture. |
| LearnDash | Course/lesson/topic/quiz authoring, learner progress, certificates and reports | Do not promise a complete WordPress-native LMS unless separately funded and architected. |
| Edwiser Bridge | WordPress–Moodle integration, course/user synchronization and commerce workflows | Integration is a proven category; ULMS can differentiate through broader university operations, tenant isolation and higher-education standards. |
| Moodle web services | Formal external web-service framework for external applications | Treat Moodle as a potential interoperability peer, not the only backend ULMS can connect to. |

The competitive opportunity is **a university website gateway into a wider institutional operating system**, with an independently useful standalone mode. This is a strategic differentiation hypothesis, not a claim that no competitor offers similar individual features.

## 3. Standards and interoperability direction

### 3.1 LTI 1.3 and LTI Advantage

LTI 1.3 is a platform-to-tool integration standard built around OpenID Connect and OAuth 2.0. LTI Advantage adds services for deeper integrations, including assignment/grade and roster-related use cases depending on selected services and conformance profile.

ULMS direction:
- Choose platform and/or tool roles deliberately; do not assume the WordPress plugin is automatically both.
- Keep registration, deployment, client identifiers, key sets, redirect URIs, nonce/state, message validation, issuer/audience checks and service scopes explicit.
- Separate LTI launches from ordinary WordPress login and from ULMS institutional OIDC account linking.
- Test replay, key rotation, invalid issuer/audience, expired tokens, nonce, state, deployment and role claims.
- Do not claim LTI Advantage conformance without the relevant 1EdTech conformance testing/certification process.

### 3.2 Edu-API

Edu-API 1.0 defines a higher-education vocabulary and REST exchange approach for institutional entities including persons, organizations, academic sessions, course offerings and enrolments. Its REST security model requires OAuth 2.0 client credentials.

ULMS direction:
- Map ULMS domain entities to Edu-API models through an explicit adapter, not by renaming internal database fields.
- Use pseudonymous interoperability identifiers; do not put personally identifying data into sourcedId values.
- Treat ULMS as provider for data it owns and as consumer only where another institution-approved source is authoritative.
- Implement read scopes, tenant filters, paging, dateLastModified reconciliation, idempotency and audit.
- Keep Edu-API distinct from LTI: Edu-API exchanges institutional data; LTI launches and integrates learning tools.

### 3.3 Other interoperability targets

Evaluate OneRoster where K–12 or mixed education partners require it; SCIM where institutional provisioning is required; OpenID Connect for identity federation; and standards-based calendar feeds for public events. Do not claim conformance before implementation and testing.

## 4. Recommended product architecture

### 4.1 WordPress plugin layers

1. Core bootstrap: dependency checks, activation/deactivation, migrations, feature registration, health diagnostics and uninstall policy.
2. Standalone university content: announcements, academic programmes, departments/faculties, events, university identity and public catalogue content.
3. Presentation: dynamic Gutenberg blocks, shortcodes, accessible templates and theme-compatible output.
4. Connection manager: API base URL, institution/tenant identifier, health checks, integration status, connection test and clear failure states.
5. Identity adapter: OIDC account linking initially; full SSO only after a separately designed, tested and documented identity-broker flow.
6. API client: versioned allowlisted routes, TLS-only requests, bounded timeouts, response validation, safe retries and structured error mapping.
7. Credential provider interface: server-side secret manager or broker; never expose credentials in browser markup, REST responses, block attributes, JavaScript localization or logs.
8. Domain adapters: announcements, public catalogue, events, notifications, applicant/student self-service and lecturer services, enabled only when backend contracts and permissions exist.
9. Interoperability adapters: LTI 1.3, Edu-API and future standards as isolated modules.
10. Observability and privacy: opt-in diagnostics, redacted logs, health checks, data export/erase integration where applicable and explicit remote-data disclosures.

### 4.2 System-of-record boundary

| Data or capability | Authoritative system | WordPress responsibility |
|---|---|---|
| Public pages, news/editorial content, marketing | WordPress | Own and publish |
| Public programme descriptions and events | Institution-selected authority | Display a clearly labelled local copy or live ULMS feed; define ownership per field |
| Institutional identity | Institutional IdP / ULMS identity service | Initiate approved login/account-link flow; never infer ULMS permissions from WP roles |
| Admissions applications and status | ULMS | Present self-scoped workflows; do not duplicate authoritative records |
| Student profile, enrolment, grades/results | ULMS | Display only the authenticated user's permitted data |
| Lecturer teaching data | ULMS | Require trusted lecturer mapping and self-scoped APIs |
| Notifications and preferences | ULMS | Display inbox and manage preferences through authorized endpoints |
| Audit, tenant, permissions, finance | ULMS | Never become authoritative in WordPress |

### 4.3 Integration security

- Use HTTPS and validate the expected remote host.
- Validate configured URLs to mitigate SSRF; reject loopback, link-local, private-network and metadata-service targets unless explicitly supported through safe deployment configuration.
- Use least-privilege, tenant-bound service identities and short-lived credentials where available.
- Keep integration credentials server-side; rotate and revoke through the credential broker.
- Use WordPress capabilities for local admin authorization. A nonce mitigates CSRF but is not authentication or authorization.
- Sanitize and validate input; escape output in its final rendering context.
- Use permission callbacks for custom REST routes and verify object-level ownership/tenant membership on every sensitive operation.
- Never cache private user-specific data in shared page caches. Public cache keys must include tenant and representation dimensions.
- Apply bounded timeouts, response-size limits, rate limiting, circuit breakers and safe failure states.
- Redact tokens, PII and sensitive response bodies from logs.
- Require opt-in for optional telemetry and disclose all external data transfers.

## 5. WordPress platform and distribution requirements

### WordPress.org distribution

Prepare for the WordPress.org Plugin Directory; GitHub alone is not the public distribution channel.

Required work:
- GPL-compatible licensing for plugin code, assets and bundled dependencies; GPLv2-or-later is the recommended baseline.
- Human-readable source and transparent build instructions.
- Complete and accurate readme.txt, tested WordPress/PHP compatibility headers, stable release archive, screenshots and assets.
- No unauthorized external tracking, hidden service calls, injected public-site credits or third-party update mechanism.
- Clear disclosure of remote services, data collected, destinations, purpose, terms and privacy policy.
- No artificial feature gating of functionality built into the free plugin.
- No arbitrary code execution, remote executable payloads, plugin/theme installer behavior or obfuscated code.
- Manual directory review and ongoing support/maintenance after submission.

WordPress.org is a distribution and trust channel, not just a ZIP host. Do not submit until the plugin is complete, reviewed and release-tested.

### WordPress.com compatibility

WordPress.com currently permits plugin installation on paid plans (Personal, Premium, Business and Commerce); Free sites do not permit third-party plugin installation. Therefore:
- Keep the plugin compatible with WordPress core and managed WordPress hosting.
- Do not make a paid WordPress.com upgrade part of installation.
- The current ULMS WordPress.com Free portal cannot install the plugin unless its plan changes; continue development on local, self-hosted or plugin-enabled staging environments.
- Do not change the user's plan or publish the portal as part of development.

### Multisite

WordPress Multisite is a network of site instances with separate per-site content tables and a shared user table. It is not equivalent to ULMS multi-tenancy.

Design for:
- Per-site configuration and tenant binding by default.
- Explicit network activation behavior and super-admin-only network settings.
- No accidental cross-site credential sharing.
- Separate cache namespaces, scheduled jobs, content ownership and uninstall behavior.
- Tests for site switching, network activation, tenant mismatch, shared users, domain mapping and deactivation.
- One WordPress site per campus/institution may be the simplest first deployment; network-wide federation can follow after isolation is proven.

## 6. Product roadmap and workstreams

### Track A — Standalone university toolkit
- University identity/settings.
- Announcements, programmes, departments and events.
- Gutenberg blocks and shortcodes.
- Structured fields, taxonomies, accessibility, localization and import/export.
- Optional editorial workflows and reusable page patterns.
- Public content schemas and stable REST endpoints.

### Track B — ULMS connected gateway
- Secure connection manager and health checks.
- Tenant-bound public catalogue and announcement feed.
- Institutional identity linking and explicit SSO roadmap.
- Applicant and student self-service with strict self-scope.
- Lecturer portal after trusted mapping and lecturer APIs.
- Notification inbox and preferences; delivery providers remain in ULMS.
- Admin dashboards limited to approved institutional API scopes.

### Track C — Interoperability
- LTI 1.3 Core and selected Advantage services.
- Edu-API provider/consumer adapters.
- SCIM provisioning where required.
- OneRoster where target institutions require it.
- Documented API versioning, mappings, conformance fixtures and certification plan.

### Track D — Enterprise operations
- Multisite/multi-campus isolation.
- Backup, recovery, diagnostics and safe migrations.
- Performance budgets and page-cache correctness.
- Compatibility matrix for supported PHP, WordPress, hosting and themes.
- Accessibility and localization.
- Security review, dependency inventory and software bill of materials.
- Release automation, rollback and support playbooks.

### Track E — Commercial and ecosystem readiness
- Free core plugin with meaningful standalone utility.
- Optional paid support, hosting and managed services outside directory plugin's built-in functionality restrictions.
- Enterprise deployment support and integration services.
- Partner documentation and sandbox environments.
- Public roadmap, security policy, vulnerability disclosure and support SLA.
- No artificial gating or telemetry without consent.

## 7. Current implementation inventory and gaps

The current repository branch already contains:
- Standalone content types for announcements, programmes, departments and events.
- Taxonomies, structured metadata, five dynamic Gutenberg blocks and public-content shortcodes.
- OIDC institutional account linking (not full SSO).
- Connected API client and student/applicant self-scoped integration foundations.
- Authenticated notification inbox and preferences UI.
- Versioned tenant-scoped public-announcements backend API.
- WordPress public-announcements shortcode with server-side credential-provider interface, escaped output and public-only caching.

Still required before a connected institutional deployment:
- Real secret-manager-backed provider and least-privilege public-feed service identity.
- Confirmed permission catalog/identity provisioning for the public-read scope.
- Lecturer subject mapping and lecturer-scoped backend contracts.
- Complete LTI 1.3 / LTI Advantage implementation and conformance testing.
- Edu-API adapter and contract/conformance tests.
- Multisite/multi-campus isolation tests.
- Actual email/push notification delivery provider integrations.
- Security, accessibility, compatibility and load testing.
- WordPress.org review readiness and release archive verification.
- End-to-end tests against an authorized institutional IdP and a real staging deployment.

The current branch is development work and must not be described as WordPress.org approved, LTI/Edu-API conformant, production-ready or activated until those gates are evidenced.

## 8. Acceptance gates

A feature is complete only when:
1. Its backend contract, authorization scope and tenant boundary are documented.
2. Its WordPress UI has accessible loading, empty, success, error and unauthorized states.
3. Inputs are validated, outputs escaped and secrets redacted.
4. Unit, integration and negative security tests pass.
5. Compatibility and performance checks pass.
6. Documentation, privacy disclosure and migration/uninstall behavior are updated.
7. CI passes on the supported matrix.
8. Real external integration tests are performed where credentials and provider access exist.

A release is not activated merely because code is committed or CI passes. Staging deployment, real integrations, recovery checks and end-to-end university workflows must pass first.

## 9. Research references

- WordPress Plugin Developer Handbook: https://developer.wordpress.org/plugins/
- WordPress.org detailed plugin guidelines: https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/
- WordPress.org common review issues: https://developer.wordpress.org/plugins/wordpress-org/common-issues/
- WordPress Plugin Check: https://wordpress.org/plugins/plugin-check/
- WordPress REST API handbook: https://developer.wordpress.org/rest-api/
- WordPress REST API authentication: https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/
- WordPress nonce security: https://developer.wordpress.org/apis/security/nonces/
- WordPress sanitization: https://developer.wordpress.org/apis/security/sanitizing/
- WordPress Multisite handbook: https://developer.wordpress.org/advanced-administration/multisite/
- WordPress.com plugin installation plans: https://wordpress.com/support/plugins/install-a-plugin/
- 1EdTech LTI standards portal: https://standards.1edtech.org/lti/
- 1EdTech LTI Advantage implementation guide: https://standards.1edtech.org/lti/guides/implementation_guide/implementation-guide
- 1EdTech Edu-API v1.0 specification: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- 1EdTech Security Framework: https://www.1edtech.org/standards/security-framework
- Moodle external web services: https://docs.moodle.org/dev/Web_services
- Tutor LMS: https://wordpress.org/plugins/tutor/
- LifterLMS: https://wordpress.org/plugins/lifterlms/
- Edwiser Bridge: https://wordpress.org/plugins/edwiser-bridge/
- LearnDash overview: https://docs.nexcess.com/software/learndash/introducing-learndash/

Research reviewed 26 December 2026. Competitor capabilities and WordPress.com plan availability may change; verify again before public launch.


---

## 10. Expanded global competitive assessment (27 December 2026)

### 10.1 Competitive categories and positioning

The competitive set must be assessed by category. A course-authoring LMS, a WordPress-to-Moodle bridge, an identity/SSO connector and a university-wide gateway do not solve the same problem. Feature-count comparisons across these categories are misleading.

| Competitor/category | Established strengths to respect | ULMS differentiation opportunity | Important caveat |
|---|---|---|---|
| Tutor LMS | Course authoring, quizzes, assignments, instructor/student dashboards, certificates and course commerce | Institution-wide identity, admissions and student-service gateway connected to authoritative ULMS records | Do not claim ULMS replaces its course-authoring experience unless a separate learning-delivery scope is implemented |
| LifterLMS | Courses, memberships, learner progress, certificates, ecommerce and extension ecosystem | Connect WordPress to a multi-domain university platform rather than duplicate all course/membership functions | LifterLMS is extensible; compare real integrations, not only marketing pages |
| LearnDash | Structured courses, lessons, topics, quizzes, progress, certificates and reporting | University lifecycle and tenant-authoritative service integration | It is a mature LMS product, not a direct equivalent to an institutional gateway |
| Edwiser Bridge | WordPress–Moodle integration, user/course synchronization and commerce workflows | Multi-domain ULMS service integration, university-owned system-of-record boundaries and standards adapters | It is a direct integration comparator; verify supported synchronization directions and paid add-ons before procurement comparisons |
| miniOrange OAuth/OIDC SSO | Identity-provider connectivity, account mapping and role mapping | Extend authenticated access into ULMS-authorized academic and institutional services | Do not claim our OIDC account-linking implementation is full SSO or broader IdP coverage |
| Moodle web services | External service/API integration for Moodle | Treat Moodle as a possible peer/adapter target while ULMS remains independently extensible | Moodle is a platform/API ecosystem, not a WordPress plugin competitor |
| Native WordPress / Multisite | Publishing, content types, REST API, multisite site management | University-specific publishing toolkit plus ULMS tenant-bound connected mode | WordPress Multisite is not equivalent to ULMS multi-tenancy |

**Positioning statement:** ULMS University Gateway aims to make WordPress a university's public publishing and service-access edge for a broader institutional technology ecosystem. Its defensible advantage is the combination of standalone university publishing, tenant-aware connection to an authoritative university platform, and independently versioned interoperability adapters—not a claim that no competitor offers any of these individual features.

### 10.2 Product modes and architecture

Maintain two integrated product modes:

1. **Standalone University Mode:** university identity/presentation, announcements, academic programmes, faculties/departments, events, public catalogue content, Gutenberg blocks, shortcodes and editorial workflows. It remains useful without a ULMS backend.
2. **Connected ULMS Mode:** institution-authorized identity linking and self-scoped student/applicant services, plus additional domains only when backend contracts and permissions are implemented.

WordPress owns editorial content selected by the institution. ULMS remains authoritative for identity membership, admissions decisions/applications, enrolments, student records, results, finance, teaching assignments, permissions and audit. Never connect the plugin directly to MongoDB or infer ULMS authority from WordPress roles.

### 10.3 Capability comparison: evidence-based status

| Capability | Repository evidence/status | Release interpretation |
|---|---|---|
| Standalone announcements/programmes/departments/events | Implemented on `feature/ulms-wp-standalone-modules` | Feature-branch implementation; not yet a released plugin |
| Five dynamic Gutenberg blocks and shortcodes | Documented in the standalone feature branch | Verify editor/runtime/accessibility behavior in CI |
| OIDC Authorization Code + PKCE S256 account linking | Implemented in connected-gateway branch | Account linking is not equivalent to full institutional SSO |
| RS256/JWKS validation and issuer/subject binding | Implemented and covered by synthetic tests | Real institutional IdP registration and end-to-end validation remain required |
| Encrypted short-lived access-token storage | Implemented | Refresh-token rotation and provider-initiated/single logout remain gaps |
| Tenant memberships selected from ULMS session | Implemented | Negative cross-tenant and revoked-membership acceptance tests remain required |
| Student self-service profile, enrolments, eligible offerings and released results | Implemented against self-scoped backend methods | Must be validated against a real tenant and permissions |
| Applicant intake/application submission and own application history | Implemented against backend validation | Admissions review/decision and document workflows remain gaps |
| Notification inbox/read state/preferences | UI and API integration code present | Delivery channels and exact-head Plugin Check acceptance still require validation |
| Lecturer/staff self-service | Not implemented | Requires trusted subject-to-lecturer mapping and self-scoped backend APIs |
| LTI 1.3 / LTI Advantage | Research and architecture direction only | Not implemented or conformant |
| Edu-API | Research and architecture direction only | Not implemented or conformant |
| SCIM / OneRoster | Evaluation targets | Not implemented or conformant |
| Multisite/multi-campus tenant isolation | Design requirements documented | Acceptance tests and supported deployment behavior not yet proven |
| Production IdP, staging deployment and university acceptance | Not evidenced | Must remain release blockers until completed |

Status labels must be used consistently: **planned**, **in progress**, **implemented on a branch**, **merged**, **CI-verified at an exact commit**, **staging-verified**, and **production-accepted** are distinct states. Never aggregate them into a single "complete" count.

### 10.4 Global interoperability strategy

Implement standards as separate adapters with separate security profiles:

- **OpenID Connect/OAuth 2.0:** institutional identity federation and API authorization. Keep WordPress account linking distinct from an IdP acting as a complete SSO broker.
- **LTI 1.3 Core:** learning-tool launch and platform/tool interoperability. Select roles deliberately and validate issuer, audience, deployment, state, nonce, key rotation, replay resistance and service scopes.
- **LTI Advantage:** add only the services required by target institutions (for example deep linking, assignment/grade services and roster services); pursue relevant 1EdTech conformance evidence before claiming compatibility.
- **Edu-API 1.0:** higher-education entity and REST data exchange. Use explicit ULMS domain mappings, tenant filters, least-privilege OAuth client credentials, paging, incremental reconciliation, pseudonymous identifiers and audit.
- **SCIM:** evaluate for institution-managed identity provisioning and lifecycle.
- **OneRoster:** evaluate where K–12 or mixed education partners require it.
- **Calendar interoperability:** use stable iCalendar-compatible feeds where institutions need calendar subscriptions.

LTI and Edu-API are complementary, not interchangeable: LTI integrates learning tools; Edu-API exchanges institutional data. Do not expose one generic endpoint that conflates their trust models.

### 10.5 Security, privacy and enterprise quality requirements

- Every sensitive request must be authorized by ULMS using the authenticated subject, tenant membership and domain permission; client-supplied tenant identifiers are selectors, never proof of access.
- Bind WordPress identity links to exact issuer/subject pairs; do not link by email alone.
- Keep secrets server-side behind a credential-provider/broker interface; do not store long-lived client secrets in ordinary WordPress options.
- Validate API destinations against SSRF, DNS rebinding and redirect risks; require TLS verification and bounded timeouts/response sizes.
- Use explicit input allowlists and scalar/type validation; escape at output context; reject unknown preference categories/channels.
- Never put private student/applicant data in shared caches, public REST routes, analytics payloads or unredacted logs.
- Test logout, unlink, account deletion, privacy export/erase, revocation, key rotation, expired credentials and tenant-membership changes.
- Test multisite site switching, shared WordPress users, tenant mismatch, network activation, deactivation and per-site cache isolation.
- Maintain supported WordPress/PHP matrices, dependency inventory/SBOM, accessibility checks, localization, performance budgets, backup/recovery and rollback.
- Treat WordPress Plugin Check and WordPress.org review as release gates, not as substitutes for penetration testing or institutional acceptance.

### 10.6 Immediate repository audit findings (27 December 2026)

The inspected PR history records two independent blockers against the exact head of `feature/ulms-wp-event-range-validation` (`eaacfc0cf0bd3d15483c15e0f246decccc088ecc`), from workflow run `52003778584`:

1. The Node smoke suite failed at parse time with `SyntaxError: Invalid regular expression flags` in the notification-preferences route assertion. A parse-time failure means no smoke tests execute.
2. WordPress Plugin Check reported `WordPress.Security.ValidatedSanitizedInput.InputNotSanitized` for `$_POST['preferences']` in `handle_save_notification_preferences` (reported at installed-plugin line 1130).

These must be fixed and re-run on the exact new head. The existing source on the standalone feature branch already uses a literal `includes('/notifications/preferences/me')` assertion, but the event-range PR head and its exact workflow source must be checked independently; never assume a fix on a sibling branch fixes a stacked PR.

A separate event-date validation PR (#1172) adds rejection of orphaned and reversed event ranges. Its date-range code is useful, but the PR is not merge-ready while the above exact-head smoke and Plugin Check blockers remain.

### 10.7 Parallel engineering work programme

Run these tracks concurrently, with explicit dependency gates and no duplicate implementation:

| Workstream | Scope | Completion evidence |
|---|---|---|
| WP-01 Release/CI hardening | Fix smoke parse failures, PHP lint, WordPress runtime and Plugin Check | Green exact-head CI matrix and retained logs |
| WP-02 Input/security hardening | Notification preference allowlists, nonce/capability checks, SSRF, cache, token and privacy controls | Unit tests plus negative security tests |
| WP-03 Standalone publishing | Content schemas, blocks, shortcodes, validation, editorial UX, accessibility and localization | WordPress runtime and editor tests |
| WP-04 Identity federation | Real IdP setup, issuer/audience/resource verification, key rotation, logout/revocation | End-to-end staging IdP tests |
| WP-05 Student services | Profile, enrolments, offerings, results and account lifecycle | Self-scope and cross-tenant integration tests |
| WP-06 Admissions | Application submission/history, supporting documents and review/decision contracts | Domain integration and authorization tests |
| WP-07 Lecturer/staff | Trusted identity mapping, teaching assignments, attendance/timetable and role-specific UI | Backend contract plus self-scope tests |
| WP-08 Notifications | Inbox/read state/preferences plus delivery-provider ownership in ULMS | API, preference validation and delivery integration tests |
| WP-09 Public data integration | Public announcements/catalogue feeds and least-privilege credential broker | Secret-manager-backed integration and cache tests |
| WP-10 LTI | LTI 1.3 core and selected Advantage services | Conformance fixtures and 1EdTech validation evidence |
| WP-11 Edu-API | Domain mappings, OAuth client credentials, tenant filters and synchronization | Contract/conformance tests |
| WP-12 Enterprise WordPress | Multisite, multi-campus, theme/hosting compatibility and migrations | Deployment matrix and isolation tests |
| WP-13 Accessibility/localization | Keyboard, screen-reader, contrast, language and RTL support | Automated and manual accessibility acceptance |
| WP-14 Operations/distribution | Readme, licensing, SBOM, release archive, rollback, vulnerability disclosure | Reproducible release and directory-readiness review |
| WP-15 Observability/performance | Redacted diagnostics, health states, budgets and safe retries | Load/chaos tests and privacy review |
| WP-16 Documentation/product | Requirements traceability, API contracts, admin guides and competitor revalidation | Docs/code/test parity and versioned research |

Parallel work must respect dependencies: WP-04 identity and WP-02 authorization are prerequisites for private connected services; WP-07 requires trusted backend mapping; WP-10/WP-11 require separate standards adapters; WP-12 must not be declared complete until tenant isolation is proven.

### 10.8 Competitive scorecard and honest claims

Use a repeatable scorecard for each competitor and release candidate:

- Functional scope and depth (not just feature presence).
- Higher-education domain coverage.
- API and standards interoperability.
- Tenant and institutional data isolation.
- Identity federation and account lifecycle.
- Accessibility and localization.
- WordPress core/PHP/theme/hosting compatibility.
- Security, privacy and distribution compliance.
- Performance, operational support and upgrade safety.
- Documentation, developer experience and extension ecosystem.
- Evidence quality: vendor documentation, source code, reproducible tests, independent review and real deployment.

Do not publish an unqualified "better than all competitors" claim. Use a dated, sourced comparison and clearly distinguish observed facts from ULMS roadmap hypotheses.

### 10.9 Primary global references

- Tutor LMS: https://wordpress.org/plugins/tutor/
- LifterLMS: https://wordpress.org/plugins/lifterlms/
- LearnDash: https://www.learndash.com/
- Edwiser Bridge: https://wordpress.org/plugins/edwiser-bridge/
- miniOrange WordPress OAuth/OIDC: https://plugins.miniorange.com/wordpress-sso
- Moodle web services: https://docs.moodle.org/dev/Web_services
- WordPress Plugin Handbook: https://developer.wordpress.org/plugins/
- WordPress Plugin Check: https://wordpress.org/plugins/plugin-check/
- 1EdTech standards: https://www.1edtech.org/standards
- LTI standards: https://standards.1edtech.org/lti/
- Edu-API: https://standards.1edtech.org/edu-api/specifications/standards/v1p0/
- OpenID Connect Core: https://openid.net/specs/openid-connect-core-1_0.html
- OAuth 2.0 Security Best Current Practice: https://www.rfc-editor.org/rfc/rfc9700
- SCIM specifications: https://www.rfc-editor.org/rfc/rfc7644
- OneRoster: https://www.1edtech.org/standards/oneroster

Research snapshot: 27 December 2026. Competitor features, pricing, plan restrictions and standards versions change; revalidate primary vendor documentation and test current releases before procurement or public claims.


## 10.10 Follow-up implementation record (27 December 2026)

- The notification-preferences handler on `feature/ulms-wp-standalone-modules` was hardened in commit `120b38c7477e2912e8a477bbbb79092f3ec62fd1`: posted preference data is now rebuilt from explicit category/channel allowlists, each value is type-checked and passed through `sanitize_text_field`, and only the literal enabled value is accepted. The mandatory system in-app channel remains enabled.
- A smoke assertion covering this allowlist was added in commit `9e1a2c8f57e99593b5896214802a24d9ced137c3`.
- PR #1167 now points to that exact head. Its ULMS WP Plugin CI run `52084011596` was pending at the last check; the separate announcements API CI run `52084011647` was queued. This is not yet a passing CI claim.
- The previous failed run `52003778584` remains a valid historical failure for its exact commit. The smoke-test route assertion is now expressed as a string-includes check on the standalone branch; the notification-preferences sanitization was hardened in the two commits above.
- PR #1172's head branch remains a separate stacked branch. Its source/log mismatch must be reconciled before treating the fix on PR #1167's base branch as a fix to PR #1172. Keep PR #1172 open until its date-range change is either rebased/ported and validated or explicitly superseded.
