# ULMS 16-workstream frontend execution register

**Execution baseline:** 2026-12-24 audit refresh  
**Canonical module catalogue and primary delivery repository:** `developulms/ulms`  
**Companion/recovered repository:** `helloinnovators4/ulms`  
**Scope:** Whole-project frontend and operational lifecycle across the 16 agreed workstreams.

This register coordinates frontend execution; it does not replace the atomic module catalogue. The current canonical catalogue checkpoint (2026-12-24) contains 91 unique atomic module IDs across 16 workstreams: **91 In progress, 0 Planned, 0 fully implemented and verified, and 0 production-accepted**. The earlier 2026-12-19 snapshot of 12 In progress and 79 Planned is retained only as historical context and is not the current programme count. The canonical catalogue is maintained at `developulms/ulms/docs/modules/catalog.md` and mirrored at `helloinnovators4/ulms/DOCS/ULMS-91-Module-Catalog.md`; matching catalogues establish scope/status parity only, not implementation or runtime parity. Workstream rows below describe frontend execution state and must not be mistaken for whole-module completion. Roadmap labels are not completion evidence.

## Execution order and operational scope

| Order | Workstream | Required operational scope | Execution status |
|---:|---|---|---|
| 01 | Application Shell | Responsive approved multi-card/multi-tab shell; role- and tenant-aware navigation; deep links/history; accessible loading, empty, error and unavailable states; consistent session/tenant isolation; module-to-workspace traceability. | IN PROGRESS — tab strip implemented; exact-head CI, CodeQL, dependency audit and repository governance passed; live acceptance pending |
| 02 | Authentication and Identity | OIDC sign-in/callback, issuer/audience validation, session discovery, tenant membership selection, logout/revocation, expiry and cross-tab invalidation, MFA/step-up, recovery and identity provisioning; fail closed without trusted identity/tenant context. | PLANNED — assess and operationalize |
| 03 | Master Admin Console (MAC) | Privileged tenant/platform configuration, environment control, policy/grant administration, demo-data governance, integrations and deployment controls; fresh privileged authorization, separation of duties and immutable audit evidence. | IN PROGRESS — audited read-only grant inventory workspace added; full privileged control-plane lifecycle remains open |
| 04 | Master Admin Dashboard (MAD) | Authenticated read-only platform overview, tenant/service health, resource utilization, financial aggregates, operational alerts and drill-down; authoritative authorized metrics only, never client estimates or fixtures. | IN PROGRESS — session-safe authenticated request lifecycle merged in both repositories; authoritative metrics and live acceptance remain open |
| 05 | Admissions | Intake configuration, applicant self-service, application/document review, eligibility, reviewer decisions, offers and audited/idempotent admissions-to-student/identity/membership handoff. | IN PROGRESS — tenant-scoped admissions workspace/API and schema adaptation merged in original repository; ABAC policy activation, outbox delivery and live acceptance remain open |
| 06 | Academic Administration | Organization hierarchy, calendars/terms/policies, programme/curriculum versions, course catalogue, offerings, cohorts, enrolment, timetable and attendance dependencies; lifecycle, concurrency and tenant boundaries. | IN PROGRESS — academic administration workspace UI merged in original repository; API/schema parity, ABAC, outbox, timetable/attendance and live acceptance remain open |
| 07 | Gradebook and Results | Assessment setup, enrolment roster, grading schemes, score entry, moderation, immutable result snapshots, controlled release/revocation, student result history and transcript/progression integration. | PARTIAL — substantial Gradebook/released-results slices; transcripts/progression remain open |
| 08 | Learning and Assessment | Course learning spaces, content/resources, activities, assignments, submissions/resubmissions, feedback, discussions, attendance and assessment-to-gradebook linkage. | PARTIAL — assignment/submission/feedback slice exists; broader learning operations open |
| 09 | Finance | Fees, billing schedules, invoices, payment-provider orchestration, receipts, refunds, holds, ledgers, reconciliation and financial reporting with idempotent audited transactions. | PLANNED — operational lifecycle not verified |
| 10 | Library | Catalogue/search, holdings, circulation, loans/returns, reservations, renewals, fines and learner/staff account integration. | PLANNED — operational lifecycle not verified |
| 11 | Student Services | Student portal/lifecycle, academic records, support/cases, advising, timetable/attendance, service requests and links to finance, library and communications. | PARTIAL — released-results and registration slices; full service workflows open |
| 12 | Staff and Faculty | Staff/faculty profiles, appointments, roles, workload, teaching assignments, availability, approvals and role-specific workspaces. | PARTIAL — profile/capability foundations; full lifecycle open |
| 13 | Communication | Notices, announcements, messaging, notification preferences, delivery status, templates, audience/tenant targeting and durable event-driven delivery. | PLANNED — operational lifecycle not verified |
| 14 | Reporting and Analytics | Authorized institutional/academic reports, filters, exports, scheduled delivery, data freshness/provenance and privacy-safe aggregation. | PLANNED — operational lifecycle not verified |
| 15 | PWA and Offline Experience | Install/update lifecycle, service-worker cache policy, offline-safe shell, IndexedDB persistence, encrypted/scope-bound data, durable sync queues, conflict handling and recovery. | PARTIAL — PWA shell/install foundations; offline sync and conflict lifecycle open |
| 16 | Device SDK and Integrations | Trusted-device enrollment/revocation, device posture/capabilities, SDK contracts, provider adapters, webhooks, durable events, developer APIs, hosting/payment integrations and observability. | PARTIAL — device/PWA/integration foundations; trusted-device and full adapter lifecycles open |

## Shared completion gates

A workstream is complete only when every in-scope atomic module has evidence for all applicable gates:

1. **User journey:** real workflows for supported personas and the complete lifecycle (create/read/update/publish/approve/close/reopen/revoke or equivalent transitions).
2. **Real integration:** deployed API contracts and authoritative persistence; no mock success, hard-coded institutional records or UI-only mutation.
3. **Security:** authenticated principal, tenant isolation, server-side RBAC/ABAC, privileged step-up where required, input validation, secret boundaries and audit evidence.
4. **Reliability:** idempotency, optimistic concurrency, retry/recovery, stale-response protection and explicit failure states where relevant.
5. **Verification:** unit/component tests, HTTP/MongoDB replica-set integration tests, cross-tenant negative tests, browser end-to-end acceptance and accessibility checks.
6. **Operations:** deployment/runtime configuration, health/readiness, telemetry, backup/recovery and runbooks appropriate to the workflow.
7. **Documentation:** synchronized atomic module catalogue, coverage matrix, roadmap, API contracts and operator/user guidance.
8. **Release evidence:** exact-head typecheck, production build, PWA build, full test suite, CodeQL, Dependency Review and repository governance checks.

A route, card, screen, scaffold, catalogue entry, test fixture, static deployment or partial API connection is not a completed workflow. Report implementation separately from verification. Do not mark a module or workstream complete based on a green build alone.

## Workstream 01 implementation record

Branch: `workstream/01-application-shell`

- Added an application-level workspace tab strip, preserving the existing sidebar catalogue and approved navigation.
- Selecting a workspace opens/reuses a tab and updates the shareable `workspace` URL while preserving unrelated query parameters and the hash.
- Browser history restores the selected workspace and makes it available as a tab.
- Users can close inactive or active tabs; closing the active tab selects the adjacent remaining tab; the final open tab cannot be closed.
- Added accessible tab/tablist/tabpanel semantics, selected-state announcements, focus-visible styling and narrow-screen horizontal scrolling.
- Added component tests and application-shell lifecycle tests.

**Verification status:** EXACT-HEAD CI PASSED for commit `745870b3fea2fd8825c7f29c8b8e6fae0588999d`: ULMS CI (including verify and MongoDB replica-set jobs), CodeQL, dependency vulnerability audit and repository governance all succeeded. Browser accessibility and live authenticated lifecycle acceptance remain outstanding; therefore Workstream 01 remains IN PROGRESS, not complete.

## Execution policy

Work in the order above while implementing prerequisite fixes ahead of dependent journeys. Within each workstream, prioritize dependency blockers and complete vertical slices through UI, API, authorization, persistence, audit, tests and synchronized documentation. Preserve the approved interface and MongoDB-native architecture. Reconcile source-repository additions against canonical code before porting; never overwrite newer work or duplicate a merged slice. Update atomic module statuses only with exact implementation and verification evidence.


## Workstream 03 implementation record — MAC grant inventory

Branch: `workstream/03-master-admin-console`

- Exposed the existing cursor-based platform administrator grant inventory service through a dedicated MAC API route protected by OIDC authentication, recent-MFA authorization and the `platform.grant.read` permission.
- Added a dedicated grant-inventory workspace with bounded cursor pagination, validated API responses, current-page search/status filters, explicit unavailable/unauthorized states and session-change cancellation.
- The inventory is read-only. It does not create, edit, suspend or revoke grants, and it never displays secret material.
- The matching source repository already contained the inventory service, endpoint and panel; this increment wires its panel into the main application navigation so the capability is reachable as a workspace.
- Workstream remains **IN PROGRESS**: full tenant/platform configuration, independent approval lifecycle, environment inventory, secret-manager integration, Vercel synchronization, deployment verification/rollback and complete MAC/MAD acceptance remain open.


## Workstream 04 implementation record — MAD authenticated operations overview

Branch: `workstream/04-master-admin-dashboard`

- Hardened MAD aggregate reads with bearer-only authorization, omitted browser credentials, no-store caching and redirect rejection.
- Sequence-guarded requests so stale responses from an earlier administrator session cannot overwrite current-session metrics; cleared prior-session data and invalidated requests on unmount/session changes.
- Refreshes only while the dashboard is visible. An unregistered or unavailable backend endpoint is shown as unavailable; no synthetic metrics are substituted.
- Added regression coverage for unauthenticated access, validated aggregate rendering, safe fetch options, explicit refresh and unavailable endpoint handling.
- Original repository PR [#273](https://github.com/helloinnovators4/ulms/pull/273) merged as `5dbcbcaae4299d6295346bf33e13e6e465c0adbb`; exact PR head `4b5edf5d511d8bc5d96456f086271a55693d81f5` passed verify, MongoDB replica-set, CodeQL, dependency audit and governance checks.
- Companion repository PR [#675](https://github.com/developulms/ulms/pull/675) merged as `d809093591903d041d0debf45367e7dad4f8c6e5`; exact PR head `5a71464172bb7f0be271bd07119caf0b061bfd75` passed workspace install/typecheck/build, tests, CodeQL, dependency review and governance checks.

**Remaining acceptance gates:** authoritative tenant/service health, resource utilization, financial aggregates, operational alerts and drill-down; tenant/platform authorization and audit provenance for each metric; accessibility; operational freshness; and live authenticated deployment acceptance. Workstream 04 remains **IN PROGRESS**.

 
### Workstream 01 accessibility increment — 2026-12-19

- Implemented ArrowLeft/ArrowRight navigation with wraparound and Home/End navigation for the open-workspace tab strip in both default branches. Keyboard focus moves to the destination tab and the application receives the corresponding workspace-selection callback.
- Added a shared keyboard-target helper and tests for wraparound, Home/End, unsupported keys, empty tab lists and unknown active tabs. The original repository also adds component interaction coverage for selection and focus movement.
- Original commits: helper `1ae6e972e9ed62e8affbd05a5f5af2029d678aaf`, helper tests `a319c87458e4613525c6d0315713df1bc48abae3`, component `e3a95103fa7bf464806d412b8838dab735801902`, component interaction tests `ce45487c8f1ac5001b0bd3a2f9a1be72ee05887e`.
- Development commits: helper `a1805c4c53b505ce9c481a6bbdf53219e7d5b6c1`, helper tests `57a79669be00314f20303bcb977b38131fe5c415`, component `610a07feb8dca0cb84c48928e0b77319af98cbc6`, configurable tab-panel association `16c8421b21bfd732981edb87c5ea2ec84682723c`, application panel binding `f3530b2382ccbc2be8206201a5c59cc7b0f18e34`.
- The original tab strip already points to its actual tabpanel. The development tab strip now points to `ulms-app-panel-workspace` instead of a nonexistent generic ID.
- Exact-head CI/security runs for the latest synchronized updates are in progress. Do not treat this increment as verified until both repositories' full checks complete. Screen-reader/browser accessibility audit and live authenticated lifecycle acceptance remain outstanding; Workstream 01 remains IN PROGRESS.

 
## Workstream 01 keyboard focus lifecycle hardening — 2026-12-19

- Completed the workspace-tab keyboard interaction increment in both repositories: ArrowLeft/ArrowRight navigation with wraparound; Home/End navigation; focus follows the selected tab; closing the active tab moves focus to the adjacent surviving tab, and closing an inactive tab returns focus to the active tab.
- The development repository's tab controls reference the actual workspace tabpanel ID (`ulms-app-panel-workspace`); the original repository's existing `workspace-tabpanel` association is retained.
- Original final implementation/test commits: keyboard helper `9095ce9bbbd33c867652a220a9d7623a092642f8`, tab component `d450c4fca6054ef0d4c7db97aeb371f7841545c4`, helper regression tests `70b410d5af567192db32d5e182dfe69ba6d7e247`, component interaction tests `61e028d1685c3db6bb6643437ca0f75ef0a1a4b7`.
- Development final implementation/test commits: keyboard helper `4daf6be288d77d7c27826e6983093150f5c3f036`, tab component `aeb5e393ca7de622551f3f3aeb249a4a05b4c2c1`, helper regression tests `9a46c9bb0677a0c26d3b76146fb494d7a0cfb353`, application tabpanel binding `f3530b2382ccbc2be8206201a5c59cc7b0f18e34`.
- Exact-head CI, CodeQL and repository checks must complete on the resulting latest commits before this increment is marked verified. Full screen-reader/browser accessibility audit and live authenticated lifecycle acceptance remain outstanding; Workstream 01 remains IN PROGRESS.

 
## Workstream 01 type-safety and CI correction — 2026-12-19

- CI exposed TypeScript issues while integrating the new keyboard helper: the development component initially referenced missing helper/ref declarations, and both repositories needed an explicit declaration for the imported `.mjs` helper.
- Replaced the tab components with complete implementations that define and maintain the tab-button refs, invoke the keyboard-navigation helper, restore focus after close, and retain the correct tabpanel relationship.
- Added generic TypeScript declarations for both helper functions in `workspace-tab-keyboard.d.mts` in each repository.
- Original declaration commit: `d074901c36948a6e1a0086fc93227768a018d4d9`; final component commit: `d450c4fca6054ef0d4c7db97aeb371f7841545c4`.
- Development declaration commit: `bfcdbebc7da4ab8bbac996f2483e3af46c0081c1`; final component commit: `aeb5e393ca7de622551f3f3aeb249a4a05b4c2c1`.
- Earlier CI failures are retained as failures, not relabelled as passes. Exact-head validation on the corrected latest commits is queued/in progress and must pass before this increment is accepted.

 
## Workstream 01 exact-head CI evidence — 2026-12-19

- Original repository code commit `d074901c36948a6e1a0086fc93227768a018d4d9`: ULMS CI completed successfully. TypeScript checks passed; frontend tests passed (130 tests across 20 files); API tests passed (464; 8 skipped); API/web builds and PWA build verification passed; MongoDB replica-set job passed. Repository governance passed. The CodeQL run remains in progress; the dependency-audit run for this exact commit was cancelled by subsequent pushes, while the subsequent original-main dependency audit completed successfully on commit `d2588102bf36b29c0afe3df85791c248770e4392`.
- Development repository code commit `bfcdbebc7da4ab8bbac996f2483e3af46c0081c1`: ULMS continuous integration completed successfully. Typecheck and workspace build passed; API tests passed (642) and frontend tests passed (548); repository governance passed. CodeQL remains in progress. The test log includes Vite/esbuild shutdown diagnostics during test discovery, but the job completed successfully with zero test failures.
- These results verify the workspace-tab implementation on the exact code commits listed above. They do not establish full Workstream 01 completion, live deployment acceptance or screen-reader/browser audit completion.

 
## Workstream 01 security-analysis completion — 2026-12-19

- Follow-up exact-head checks completed: CodeQL succeeded on original commit `d074901c36948a6e1a0086fc93227768a018d4d9` and development commit `bfcdbebc7da4ab8bbac996f2483e3af46c0081c1`. Repository governance and ULMS CI also succeeded on both code commits.
- The original repository's dependency vulnerability audit succeeded on subsequent main commit `d2588102bf36b29c0afe3df85791c248770e4392`; the audit run attached specifically to `d074901` was cancelled by subsequent pushes and is not reported as a pass.
- The development repository's configured exact-head CI, CodeQL and repository governance checks all succeeded. No separate development dependency-audit result is asserted here.
- The workspace-tab implementation is now verified by CI and CodeQL in both repositories. Live authenticated deployment acceptance and full screen-reader/browser accessibility audit remain outstanding.


## Cross-repository register identity and synchronization — 2026-12-19

This execution register is mirrored across the two ULMS repositories. The canonical path in each repository is:

- Development repository: `docs/roadmap/16-workstream-frontend-execution-register-2026-12-19.md`
- Original repository: `DOCS/ULMS-16-Workstream-Frontend-Execution-Register.md`

The paths intentionally differ because the repositories retain different documentation conventions. Their contents must be reconciled and synchronized by meaning and evidence, not by assuming path equivalence. The companion parity register is `docs/REPOSITORY-PARITY-REGISTER.md` in the development repository and `DOCS/REPOSITORY-PARITY-REGISTER.md` in the original repository.

**Governance:** Keep both paths updated in the same delivery batch. Record repository-specific commit IDs and exact-head verification independently. Do not mark a workstream complete until its atomic module crosswalk, UI/API/persistence/security integration, automated tests, browser acceptance, operational readiness and live authenticated lifecycle evidence are all present. A mirrored document is not evidence that the underlying source code is mirrored.



## Workstream 16 device readiness and PWA install integration — 2026-12-19

- Added the device-readiness workspace to the original repository and verified exact source parity with the development repository: both `apps/web/src/DeviceWorkspace.tsx` files have blob SHA `716ff5828f7b442d07d7a02ad6b59fa8d62debfa`.
- Original repository commits: workspace `5eb9bcb32b3b03f596effd4304c7358f6ae44588`, app route `b11f933c865350fe6612939a89602df56d8c3b33`, responsive styles `c579018f9ba31cd25a1a8a080852c3113a2ccc78`, route regression tests `7f5ff58b0b4f0f03831d3f567190755909903335`, native install-prompt lifecycle `4d077e01c0c350e52bcf79eda107b9724c046350`, app display-mode guard `3bfa50665ae48eea59014eb908804f705e1ac2c4`, install-flow test `490d93c9bcaf74c9f32b746005011bc2d071b9b7`, component display-mode guard `80f49163bbbdf2a36dc6bb88862bd293c4fc4d6b`, unsupported-display-mode test `dbfee93a672816821423bcb1aee59d6933a481c6`.
- Development repository already contained the route and native install-prompt lifecycle; its component compatibility guard is `e9c1ab02ccf3cdffd4937abd570e979353c2ba81`.
- The workspace reports browser network state, service-worker registration, origin storage estimates, persistent-storage confirmation and the native PWA install prompt. It explicitly does not claim trusted-device enrollment, encrypted academic-data caching, durable offline mutation queues, conflict resolution or device revocation; those remain backend/security integration work.
- Exact-head validation is still running on the latest synchronized updates. Original ULMS CI run `50463893133`: docs check, lint, typecheck and test steps succeeded; build and MongoDB replica-set job were still running at last inspection. Original CodeQL run `50463893139` was still running. Development CI run `50463889438`: typecheck succeeded; workspace build was still running and tests had not started. Development CodeQL run `50463889427` was still running. Repository governance succeeded on the latest parity-register updates in both repositories.
- Do not mark the device workstream complete: live authenticated deployment acceptance and the governed offline-data/device lifecycle remain outstanding.


## Verification refresh and communications parity gap — 2026-12-19

### Device/PWA CI acceptance evidence
- Original repository CI run `50464022961` completed successfully: frozen dependency install, docs check, lint, typecheck, tests, build, three-member MongoDB replica-set initiation/verification, and transactional audit rollback verification all passed.
- Development repository CI run `50464026746` completed successfully: three-member MongoDB replica-set startup, authenticated MongoDB worker-role setup, frozen dependency install, typecheck, workspace build, and tests all passed.
- Original dependency-audit run `50464023014` was cancelled before the audit step executed. Dependency audit is therefore not accepted by that run and must be rerun independently.
- These are CI/code and ephemeral test-database results, not proof of a live authenticated production deployment or real institutional tenant acceptance.

### Workstream 13 — communications / notifications parity finding
- The development repository contains `services/api/src/notifications` and the authenticated `apps/web/src/AuthenticatedNotificationsWorkspace.tsx` with inbox, read-state and in-app notification creation flows.
- At the time of this finding, the original repository's `apps/api/src` tree lacked a notifications domain and its web app lacked the corresponding authenticated workspace. This gap was partially closed by the subsequent implementation recorded below.
- Do not copy the development UI alone into the original repository: its API depends on authenticated tenant membership, server-side permission `communications.notification.send`, validated response contracts, pagination, read-state mutation and notification persistence. Porting the screen without the matching API/security/event/outbox implementation would create a false operational control.
- At that snapshot, Workstream 13 remained open. The subsequent in-app inbox implementation is recorded below; external delivery channels/preferences, live tenant acceptance and end-to-end deployment acceptance remain open.


## Device status accessibility hardening — 2026-12-19

- Both repositories now expose browser online/offline transitions through a polite, atomic `role="status"` announcement in the Device Readiness workspace. The component source remains exactly identical in both repositories (blob SHA `4bd8a777f50ba0c201ef0d5bfd76e513ce7df8e2`).
- Original repository adds a regression test that dispatches offline and online browser events and verifies accessible status announcements (source test commit `71f916b5e71edea6e70a0adf425a37195de02d61`). A further regression test ensures the original Communications/Notifications workspace remains explicitly marked unimplemented and exposes no false send action (test commit `7994beea55730560606c00ae61c6c3880a31adb6`).
- Development repository retains its Node-based test harness; the matching React component change is covered by its TypeScript/build CI rather than a new browser-component unit-test harness.
- Validation snapshot: original dependency audit rerun `50464401557` passed. Original full CI and CodeQL were still running when recorded; development CI and CodeQL were also still running. Do not mark the new source/test commits fully accepted until their corresponding workflows finish successfully.


## CI regression diagnosis and correction — 2026-12-19

- The original repository CI run `50464401545` exposed one failing browser regression test (134 passed, 1 failed): the test dispatched offline/online events but jsdom's read-only `navigator.onLine` value remained true, so the component correctly continued to report Online. This was a test-fixture defect, not evidence of a browser implementation failure.
- Corrected `apps/web/src/App.spec.tsx` to explicitly control and restore the `navigator.onLine` property, dispatch both transitions, and verify that the visible status is inside a polite live region. Fix commit: `5ccde7fe1feb8cfba82b6037480852a92b4b74db`.
- The source component remains byte-identical across repositories at blob SHA `4bd8a777f50ba0c201ef0d5bfd76e513ce7df8e2`. Original test suite before the fixture fix: 134 passed / 1 failed; after the fix, acceptance is pending the new CI run and must not be inferred from typecheck/lint alone.
- The earlier original dependency audit `50464401557` passed. The previous original CI failure `50464401545` had a successful MongoDB replica-set and transactional audit rollback job; only the web test job failed and consequently skipped build.
- The development repository CI `50464355565` remained in progress at the last inspection (typecheck passed, workspace build in progress, tests pending); CodeQL `50464355589` passed and governance `50464355596` passed.


## Offline availability truthfulness and regression recovery — 2026-12-19

- Both repositories now avoid implying that the offline application shell is always cached. When the browser is offline, the workspace reports that previously cached resources may load only when a service worker is active; otherwise offline shell availability is explicitly unconfirmed.
- Identical component blob SHA after this change: `fdddff807d8f0ed7e055ef9d2431115675afa78e`.
- Source commits: development `774d1d85f82505612a186d8ead39eb19f39db428`; original `c87ff53e263828cb715f57a91e9d05faedf44f3c`.
- The original CI run `50464613914` has now passed docs check, lint, typecheck and all tests (including the repaired online/offline test). At the latest check, the production build and MongoDB transactional audit rollback step were still running. CodeQL run `50464613845` was still in progress. This CI run predates the offline-copy change, so the latest source commits still require their own CI.
- The development repository CI run `50464355565` remained in progress at last inspection. Its prior typecheck had passed; build/test acceptance was not yet confirmed.


- **Workstream 13 implementation increment (original repository):** added authenticated GET /notifications/me, POST /notifications and PATCH /notifications/me/:notificationId/read API routes; request-scoped OIDC + verified tenant guards; own-recipient inbox scoping; bounded cursor pagination; read-state mutation; active recipient membership validation; explicit communications.notification.send authorization; audit evidence; and notification creation + outbox persistence in one MongoDB transaction. Added the authenticated React notifications workspace, navigation route/status, responsive styles, and API/UI/migration regression tests.
- Added strict tenant_notifications MongoDB schema validation, recipient timeline/unread indexes and migration version 202612190014, registered after the existing outbox migration. The original implementation uses tenant_outbox_events and verified actorId identity fields; it was adapted to this repository's actual API/security/database contracts rather than copied from the other repository.
- **Parity boundary:** the development repository already had its own authenticated notifications API/workspace and migration 0051 using its outbox_events collection and subjectId identity model. Its migration was hardened to require the strict outbox foundation and fail closed on existing validator drift; the regression was moved into the repository's existing Node test harness at services/api/test/tenant-notifications-migration.test.cjs. The two implementations are feature-equivalent at this slice, not byte-identical because their API/database identity contracts differ.
- **Read authorization hardening:** inbox listing and mark-read now require `communications.notification.read` in both repositories. Original service tests cover permission allow/deny and resource-scoped authorization before mutation; development HTTP integration verifies 403 for an authenticated subject lacking read permission.\n- **Delivery boundary:** this increment persists in-app notifications only. Email, SMS, web push, templates, notification preferences, delivery receipts, retries/dead-letter processing and channel provider orchestration are not implemented or claimed. Workstream 13 is therefore partially operational, not complete; live authenticated tenant acceptance remains outstanding.
- **Original CI evidence:** run 50465691688 passed docs check, lint, typecheck, tests, build, three-member MongoDB replica-set verification and transactional audit rollback; branch-head run 50465864650 also passed. After the latest parity-register updates, CI run 50466094029, dependency audit 50466094064 and CodeQL 50466094050 were in progress; repository governance 50466093985 was queued. Do not treat the later documentation commit as verified until these runs complete.
- **Development CI evidence:** run 50465684724 failed at tests because the module catalogue had advanced to 12 In progress / 79 Planned while its test still asserted the historical 11 / 80. The assertion was corrected in `apps/web/src/module-catalog.test.mjs` (commit `5ecd9148743bb9a06aacb428a102dbb285550d88`). CI run 50466072252 on the corrected baseline was in progress; the latest documentation commit triggered run 50466099394, queued at the last poll. The earlier Vitest migration-test placement issue was removed; migration coverage now resides in the existing Node test harness. Do not mark development CI accepted until the corrected run completes.


## Notification authorization, outbox parity and CI revalidation — 2026-12-19

- **Read authorization:** inbox listing and mark-read require `communications.notification.read`. The original API evaluates the tenant policy and audits allow/deny decisions; the development API requires the permission at the authenticated route boundary. Tests cover denied inbox access, resource-scoped read authorization and HTTP 403 for an authenticated development subject without the permission.
- **Validation:** original repository CI run `50466123785` passed documentation checks, lint, typecheck, tests, build, three-member MongoDB replica-set verification and transactional audit rollback. Dependency audit `50466125461` and repository governance `50466123771` passed. CodeQL `50466126235` was still running at this snapshot.
- **Development validation:** CI run `50466127802` passed typecheck, workspace build and tests; repository governance `50466127808` passed. CodeQL `50466128238` was still running. The production API image build `50465684716` passed for the latest backend-code increment.
- **Outbox parity boundary:** both APIs persist tenant-scoped notification events transactionally. The development repository has a privileged generic outbox worker, dispatcher and HTTPS webhook transport. The original repository currently has tenant outbox writers but no corresponding worker/dispatcher under `apps/api/src`; its events are durable but are not yet dispatched. This is an explicit outstanding parity gap, not completed delivery.
- **Delivery boundary:** neither repository is to be marked complete for email, SMS or native web-push provider delivery, templates, user channel preferences, delivery receipts or complete provider retry/dead-letter operations. Workstream 13 remains partially operational; live authenticated tenant acceptance remains outstanding.

## Workstream 13 implementation record — authenticated notification inbox reliability

**Changes on 2026-12-19:** paired frontend reliability updates deduplicate notification identifiers against both previously loaded inbox items and earlier items in the same cursor page. This prevents a repeated boundary record or duplicate response entry from appearing twice when loading more notifications. The development repository also explicitly supplies the JSON content type for notification creation. The original repository corrects a stale admissions-specific authentication error so unauthenticated API access is described generically.

**Commits:** development 2c2e4c6 and 412a78f; original 29227e4, 22cf950 and 3fd25a3.

**Verification:** development CI, CodeQL and governance passed for 2c2e4c6; governance passed for 412a78f, while its CI and CodeQL were still running at the last recorded inspection. Original CI, dependency audit and governance passed for 29227e4; CI, dependency audit and governance passed for 3fd25a3, while CodeQL was still running. The original UI test commit 22cf950 added a cursor-page duplicate regression test; follow-up original commit 430a2e4 strengthens that behavioral case by including a duplicate within the same returned page as well as a duplicate from the previous page. The development repository currently verifies its equivalent deduplication contract through Node source-level regression assertions rather than a mounted React component test. These are bounded inbox reliability improvements only. Notification preferences, audience targeting, external email/SMS/push delivery, durable retries, delivery receipts and live end-to-end acceptance remain open. Workstream 13 and all affected atomic modules remain **IN PROGRESS / NOT VERIFIED** until their full acceptance gates pass.


### API runtime hardening parity increment — 2026-12-19

- The original API already provides strict `PORT` parsing (integer 1–65535; default 3000), `HOST` parsing (default `0.0.0.0`), server-generated UUID request IDs, a 1 MiB request body limit, disabled client-supplied request-ID headers, graceful shutdown hooks, strict validation and caught startup failures with a non-zero exit code.
- Its `runtime-config.spec.ts` covers defaults, valid explicit values and invalid ports. The development repository has now received the equivalent protections and added Node test-runner coverage while preserving its repository-specific default port (3001) and Swagger setup.
- Development implementation commits are recorded in `developulms/ulms` execution register; this original API required no code rewrite because its existing protections were already stronger. Do not normalize the two repositories' default ports without an explicit deployment compatibility decision.
- This is a cross-repository runtime-hardening parity increment, not evidence that the full API lifecycle, live deployment or any workstream is complete.


### Workspace navigation integrity guard — 2026-12-19

- Added `apps/web/src/WorkspaceNavigation.test.tsx` to validate all 40 workspace destinations, uniqueness of destination identifiers, resolvable `findWorkspace` entries, and required label/code/description/status metadata.
- This is a regression guard for the complete navigation catalogue; it does not mark any destination's business workflows as implemented. `FOUNDATION ONLY` and `NOT STARTED` remain explicit availability states.
- Commit: `afd5d122d7760aab043d16221d58582d7b2543eb`. The original repository CI must pass on this exact head before the test is accepted as verified.


### Paired CI regression correction — 2026-12-19

- The paired development repository's API runtime hardening CI found a double-escaped digit-class expression in the new port parser: typecheck and workspace build passed, while 647 of 648 API tests passed and the valid explicit port test failed.
- The development repository corrected the parser in commit `6e314e21fb9669573a221dbbbb9c3a794e35c1b3`; its fresh exact-head CI run `50526818203` is pending. The failed run `50526606741` is explicitly retained as evidence and must not be reported as a pass.
- The original repository's 40-destination workspace navigation guard was added in commit `afd5d122d7760aab043d16221d58582d7b2543eb`; follow-up documentation commits triggered a fresh CI run on the newer head.


### Paired API port parser CI correction — 2026-12-19

- Development repository exact-head CI on `4ebe0f15` found one failure in the newly added valid-port parser test (647/648 API tests passed); typecheck and workspace build passed.
- The development parser was corrected with explicit ASCII decimal-digit validation in commit `e0aff9a258e75531c41692a095186e7d11999397`. Original API runtime parser retains its existing default port (3000) and is not overwritten.
- Re-run the paired repository checks against the corrected development head before treating this increment as verified.


### Paired API PORT validation correction — 2026-12-19

- Development repository CI exposed a failure in the newly added runtime PORT parser test (647/648 API tests passed). The parser was revised to use an explicit ASCII decimal grammar and reject whitespace-only, signed, hexadecimal, exponent and padded inputs; port range/default behavior remains guarded.
- Development fix commits: `2bde116555764e6c5cc70c418e842a1761fa6abb` and `519e7e5f2a36d0bcf40f59527e20351e58ebe705`. The original repository already has its own runtime configuration implementation and was not overwritten. Development exact-head CI is pending.


## Workstream 02 OIDC callback transaction-expiry parity — 2026-12-19

- The development repository already validates pending OIDC authorization transactions through `validatePendingAuthorization`, including a ten-minute maximum age, rejection of future timestamps, issuer binding, PKCE verifier/nonce shape, state equality and single-use cleanup.
- The original repository's React OIDC provider previously checked state equality, PKCE/nonce presence and issuer binding but did not timestamp the pending authorization transaction. A callback left open beyond the intended transaction lifetime could therefore still reach token exchange if its state remained in session storage.
- Added `ulms.oidc.created-at` at sign-in; the callback now consumes it once and rejects missing, malformed, future-dated or older-than-ten-minute transactions. Verifier, nonce and state lengths are bounded consistently with the existing OIDC validation contract. Sign-out also clears the timestamp.
- Added component tests for expired and future-dated callback transactions and for one-time state cleanup. Development code/test already covered these semantics; no duplicate implementation was copied.
- Original source commit: `d94e37f5ffc468cfd968f890b469cafb20fe201a`; original test commit: `0781c60896aa4f6eadbd3975dd497f62d5ccc027`.
- Workstream 02 remains **IN PROGRESS**. OIDC provider callback hardening is one identity slice; membership lifecycle, MFA/step-up, recovery, revocation, backend token/session acceptance, cross-tenant negative tests and live identity-provider acceptance remain outstanding. Exact-head CI is required before this increment is accepted as verified.


## Workstream 01 regression follow-up — 2026-12-20

The navigation catalogue now contains 40 destinations, including the 91-module catalogue workspace. App-shell regression assertions were updated from 39 to 40, including filtered result totals. The module-catalogue search test now accounts for dependency-aware search returning dependent modules in addition to the exact ID match. The selected-module dependency assertion is scoped to the details panel so duplicate identifiers in the catalogue list do not make the test ambiguous.

Original-repository test commits: `ee44dd0a9b97f31f1d4906b7bf62eba48f3bea57`, `ce9af389922d9acfb9c932a7003b20effb148753`, `e7e146d1fdd964005a1ffbbea9eb6025a53bbad2`, and `6ebc8734531ca04c3febadfcd44d7684fe2b657a`. These corrections do not complete Workstream 01; responsive/accessibility acceptance, live authenticated workflows, and full module-to-workspace acceptance remain outstanding.


## Navigation inventory correction — 2026-12-20

The original repository's current `WorkspaceNavigation` catalogue contains 40 destinations. Its current tests assert 40 unique, resolvable destinations and complete metadata. Earlier implementation notes describing 39 destinations are historical snapshots from before the catalogue expansion; they do not describe the current count. The 40 navigation destinations are not 40 completed business workflows and do not alter the 91 atomic module completion count.


## Live execution checkpoint — 24 December 2026

### Canonical 91-module scope (current)
The canonical `developulms/ulms/docs/modules/catalog.md` currently records **91 In progress / 0 Planned / 0 fully implemented and verified / 0 production-accepted**. The earlier 12 In progress / 79 Planned snapshot dated 19 December is historical and must not be used as the current count. All 91 modules remain active delivery scope; In progress does not mean implemented or accepted.

| # | Workstream | Atomic modules | Parallel delivery focus |
|---:|---|---:|---|
| 1 | Platform and tenant foundations | 6 | Tenant lifecycle, configuration registry, feature policy, regional settings, immutable context |
| 2 | Identity and access management | 8 | OIDC/session lifecycle, MFA, RBAC/ABAC, privileged access, provisioning, audit, secrets |
| 3 | Academic administration | 8 | Calendar governance, organization, curriculum, courses, offerings, admissions/enrolment, progression, timetable |
| 4 | Learning operations | 8 | Course spaces, content, activities, assignments, assessment, gradebook, attendance, collaboration |
| 5 | Grades and academic records | 5 | Attributed grade entry, independent review, results release, records, transcripts |
| 6 | Student, staff and faculty | 5 | Student/staff profiles, responsibilities, appointments, documents and lifecycle |
| 7 | Finance and payments | 7 | Fee schedules, accounts, ledger, payment attempts, receipts, refunds, reconciliation |
| 8 | Library services | 5 | Catalogue, digital resources, circulation, reservations/holds, fines |
| 9 | Communication and notices | 5 | Announcements, audience targeting, delivery, templates, preferences |
| 10 | Master Admin Console (MAC) | 5 | Tenant administration, platform configuration, security policy, deployment, demo-data governance |
| 11 | Master Admin Dashboard (MAD) | 5 | Platform health, tenant activity, resources, finance, alerts/incidents |
| 12 | Integration and orchestration | 5 | Provider registry, webhooks/events, outbox, payment and hosting orchestration |
| 13 | Developer ecosystem | 4 | Developer APIs, credentials/quotas, SDK releases, extension lifecycle |
| 14 | Offline and device capabilities | 5 | PWA, IndexedDB, durable sync, conflict resolution, Device SDK |
| 15 | Operations and reliability | 6 | Background jobs, telemetry, health/alerts, backup/restore, deployment, incident/DR |
| 16 | Reporting, search and data insights | 4 | Report framework, analytics, secure exports, cross-domain search |
| | **Total** | **91** | |

### Parallel execution and dependency gates
- **Foundation lane:** immutable tenant context across HTTP, workers, events, storage, cache and search; identity/session lifecycle; deny-by-default authorization; audit/outbox; MongoDB replica-set concurrency, rollback and cross-tenant negative tests.
- **Academic/learning lane:** admissions-to-student handoff; timetable and calendar dependencies; course/content/activity/assignment/assessment; gradebook, moderation, results and transcript.
- **Institutional services lane:** student/staff lifecycle; finance ledger and reconciliation; library circulation; announcements and delivery.
- **Platform operations lane:** MAC configuration and secrets references; provider registry and fenced deployment operations; MAD authoritative metrics, resource health and alerts; backup/restore and incident drills.
- **Native ecosystem lane:** first-party event pipeline, analytics/search, developer API/SDK, extension sandbox, device trust and durable offline synchronization.
- **Frontend lane:** connect each workspace to authenticated tenant-scoped services; replace descriptive placeholders only when matching API lifecycle exists; complete responsive browser, keyboard and WCAG 2.2 acceptance.

These lanes may progress concurrently, but no downstream work may bypass identity, tenant isolation, audit, data integrity or prerequisite contracts.

### Current repository and pull-request checkpoint
- The canonical module catalogue was fetched from both repositories and verified byte-for-byte identical at blob SHA `92cd94f3c39f084ada056780593f0849950bbd9e`. This is catalogue parity, not whole-repository source parity.
- Current repository metadata reports admin/maintain/push access for the connected accounts on both repositories.
- The GitHub pulls API returned 63 open PRs on `developulms/ulms` and 7 on `helloinnovators4/ulms`; all were drafts at this checkpoint. Stacked PRs must be processed in dependency order; do not merge drafts or infer acceptance from PR presence.
- Primary MAC worker PRs #1066 and #1068 completed CI, CodeQL, Dependency Review, API-container and repository-governance checks successfully at the observed exact heads. PR #1078 had typecheck/build complete and tests still running at the latest check. PR #1080 adds queue-claim security regression tests but had no workflow result returned at its exact head.
- CI, CodeQL, Dependency Review, API-container and repository-governance workflow pull-request triggers were broadened across the MAC stack so intermediate target branches can receive checks. Verify each downstream branch's exact-head run after its base branch is updated.

### Shared module completion rule
A module remains In progress until its actual user journey, authenticated API, tenant-scoped persistence, migration/index, RBAC/ABAC, audit/outbox, idempotency/concurrency/failure recovery, replica-set and cross-tenant tests, browser E2E, accessibility, operational runbook and synchronized documentation pass. No catalogue row is promoted based only on a policy helper, UI route, contract, isolated unit test, PR or successful CI run.

---


## Exact-head engineering verification update — 24 December 2026

- **PR #1066:** CI, CodeQL, Dependency Review, API-container and repository-governance checks all passed at the inspected head. The PR remains draft/stack root; no merge or production acceptance is implied.
- **PR #1068:** all five checks passed at its inspected head. It remains draft and depends on #1066.
- **PR #1078:** the initial run found the raw MongoDB boundary allowlist omitted the new dedicated MAC queue repository. The test allowlist was corrected without weakening tenant-scoped reads/writes. The corrected exact-head CI (typecheck, build and all tests), CodeQL, Dependency Review, API-container and governance checks all passed. It remains draft and depends on #1068.
- **PR #1080:** exact-head CI (typecheck, build and all tests), CodeQL, Dependency Review, API-container and governance checks all passed. It adds regression coverage for malformed tenant/operation identifiers, tenant-scoped reads/writes, permission denial, stale versions, compare-and-set races, active leases and bounded queue/lease parameters. It remains draft/stacked and must be reconciled after its parent chain.
- **PR #1081 — ANA-002:** adds strict own-data-property validation for metric definitions and dense native dimension arrays, rejecting symbol/accessor properties, sparse arrays, subclasses and extra array properties. Source/tests were fetched back from the branch. CI, CodeQL and API-container checks were still running at this checkpoint; no pass is claimed yet.
- **CI workflow correction:** the MAC dependency chain now carries pull-request workflow triggers without a main-only target filter. This enables stacked PRs to receive checks when their base branch contains the updated workflows. Exact-head status still must be checked per PR; the change does not retroactively guarantee checks on every historical stack.

All listed PRs remain draft. Passing CI does not authorize merging a draft, replace human review, complete a module, or establish production acceptance.


## Parallel execution checkpoint — 24 December 2026

- Maintained the 91-module / 16-workstream programme as active scope; no module status is promoted to complete on the basis of a policy helper, UI slice, PR or CI alone.
- Added a global architecture research extension to the ecosystem audit in both repositories, covering Moodle plugin governance, Open edX modular/MFE/event-bus decomposition, Sakai and Canvas product comparisons, MongoDB tenant-model/transaction trade-offs, OWASP tenant-aware asynchronous work, OAuth 2.0 RFC 9700, WCAG 2.2, OpenTelemetry, optional 1EdTech exchange formats, library RFID and EU AI Act education-use classification.
- Extended analytics privacy hardening in primary draft PR #1082 to cover additional student/learner/staff/employee/person/user identifiers and number fields, national identifiers, passport numbers and birth-date variants. Mirrored the first-party event source/tests to the companion repository where those exact paths exist.
- Rebased PR #1082 onto the latest primary mainline after the audit-document commits. Current branch head: `f351f09e68aca73a9646a6dfa6757133ca9ef822`; compare is one commit ahead and zero behind main; PR is still draft and mergeable. Five exact-head workflows have been queued; no success is claimed until all finish.
- Companion parity remains partial at file level: the first-party event source/tests exist and were mirrored; metric-definition policy source/tests do not currently exist in that repository.
- Continue parallel lanes: (A) tenant/auth/security foundations, (B) academic/learning lifecycle, (C) finance/library/communications, (D) MAC/MAD and deployment orchestration, (E) integrations/developer/offline/device, (F) analytics/search/reporting and reliability. Prioritize cross-tenant authorization, durable persistence/outbox, failure recovery and end-to-end acceptance over adding scaffolds.

No production deployment, external certification or live production acceptance was performed in this checkpoint.

## 24 December 2026 — continued parallel execution checkpoint

- Global research expanded with MongoDB multi-tenant deployment/search design, current OWASP queue/worker isolation controls, MongoDB transaction trade-offs and Open edX's 2026 composable frontend/permission investments. These remain architectural references, not ULMS runtime dependencies.
- Primary PR #1085 advances PLT-001 request-boundary validation: bounded subject and tenant identifiers, at most 100 unique memberships, dense ordinary arrays, and accessor-safe own-data claim validation; active tenant must be an authorized membership. Draft only; exact-head CI is pending, so no passing result is claimed.
- Primary PR #1082 remains a draft analytics privacy increment at head f351f09e68aca73a9646a6dfa6757133ca9ef822; API container, dependency review and governance passed; CI and CodeQL were still running at last inspection.
- Keep 91 module rows In progress until each module meets its complete acceptance gate. Do not mark policy-only, UI-only or contract-only increments complete.
- Parallel work continues across tenant/identity, academic/learning, finance/library/communications, MAC/MAD, integrations/developer/offline/device, and analytics/search/reliability lanes. Cross-lane dependencies must be explicit and every shared tenant/worker boundary must have negative isolation tests.

No production deployment or production acceptance was performed in this checkpoint.

## Exact-head status correction — 24 December 2026
- PR #1085 current head: ff7afbd8b194531af44285fd1143f431bf63c2ad; one commit ahead/zero behind main. API-container, dependency-review and repository-governance checks passed; ULMS CI and CodeQL remain in progress. Do not treat checks on superseded heads as final acceptance.
- PR #1082 exact-head required checks all passed; draft and unmerged.

## 24 December 2026 — continued parallel execution checkpoint

- Global research expanded with MongoDB multi-tenant deployment patterns and transaction trade-offs, OWASP tenant-aware queue and worker controls, NIST's 2026 multi-cloud control-plane research, WCAG 2.2 and EU AI Act education use-case classification.
- Primary PR #1085 exact-head CI and all four companion workflows passed. It remains draft/unmerged; tenant-context module acceptance still requires full integration and production evidence.
- Primary PR #1086 advances COM-005 by enforcing recipient in-app preferences within the notification creation transaction, recording suppression events and correcting UI delivery messaging. Draft; exact-head checks pending.
- Email and push preferences remain stored only; external delivery adapters, consent verification, receipts, retry and dead-letter recovery are not implemented.
- Companion notifications use a different API/security implementation and currently lack matching preference persistence and routes. Source parity remains a tracked gap.
- Keep the 91 module rows In progress until their full acceptance gates pass. No production deployment or acceptance was performed in this checkpoint.

## 24 December 2026 — continued parallel execution checkpoint

- Global research expanded with MongoDB multi-tenant deployment patterns and transaction trade-offs, OWASP tenant-aware queue and worker controls, NIST's 2026 multi-cloud control-plane research, WCAG 2.2 and EU AI Act education use-case classification.
- Primary PR #1085 exact-head CI and all four companion workflows passed. It remains draft/unmerged; tenant-context module acceptance still requires full integration and production evidence.
- Primary PR #1086 advances COM-005 by enforcing recipient in-app preferences within the notification creation transaction, recording suppression events and correcting UI delivery messaging. Draft; exact-head checks pending.
- Email and push preferences remain stored only; external delivery adapters, consent verification, receipts, retry and dead-letter recovery are not implemented.
- Companion notifications use a different API/security implementation and currently lack matching preference persistence and routes. Source parity remains a tracked gap.
- Keep the 91 module rows In progress until their full acceptance gates pass. No production deployment or acceptance was performed in this checkpoint.

## Exact-head validation correction — 24 December 2026
- PR #1085 current head 78dcaf41f522de8280d2a8c0b742ee33f7b03221: governance passed; dependency review queued; CI, API-container and TypeScript/JavaScript analysis in progress. Previous head passed but is superseded.
- PR #1086 current head 7735b4cfeb3e9ca07ec566a4d7b447a351c6c306: governance and dependency review passed; CI, API-container and TypeScript/JavaScript analysis in progress. The earlier missing-tenantId type error was fixed before this current head.
- PRs #1078, #1080 and #1082 have all observed check runs successful on their inspected heads, but remain draft and unmerged.

## Final validation refresh — 24 December 2026
- PR #1085 head 03b0c15323fb0a8d3e8901fc6572816c6955f720: all six observed required checks passed. Draft/unmerged.
- PR #1086 head 0309ab7c071338df05e0191345dec04f3d36e084: five of six observed checks passed; ULMS CI typecheck/build passed and tests were still running. Draft/unmerged.
- PRs #1078, #1080 and #1082: all six observed check runs passed on their inspected heads; draft/unmerged.
- Do not equate passing CI with complete module acceptance or production deployment.

## Final CI completion — 24 December 2026
- PR #1085 head 03b0c15323fb0a8d3e8901fc6572816c6955f720: all six observed checks passed; draft/unmerged.
- PR #1086 head 0309ab7c071338df05e0191345dec04f3d36e084: all six observed checks passed; draft/unmerged.
- Neither change marks its full module complete or constitutes production acceptance.


## COM-005 companion preference API increment — 24 December 2026

- Added authenticated tenant-context-bound self-service preference endpoints: `GET /communication-preferences/me` and `PUT /communication-preferences/me`.
- Added strict MongoDB schema migration for `tenant_communication_preferences`, including a unique `(tenantId, actorId)` index and mandatory system in-app preference.
- Updates require a complete preference matrix and expected version; persistence, audit and transactional outbox metadata share the tenant transaction.
- Notification creation now checks the recipient's persisted in-app category preference inside the same transaction. Optional categories opted out by the recipient are suppressed and produce a durable suppression event; mandatory system notifications remain deliverable.
- Added service tests for defaults, malformed/system opt-out rejection, persistence/audit/outbox, stale versions, optional suppression and mandatory system delivery.
- Companion PR #362 merged as a0675e80893942a0b86c1666d8afad03b0b8c5e1 after exact-head ULMS CI, three-member MongoDB replica-set, CodeQL, dependency audit and governance workflows passed. The preference workspace is now implemented. Consent/version history, external channel adapters, provider receipts/retries/dead-letter, full authenticated browser acceptance and production acceptance remain open. No email, push or SMS delivery is claimed.


## Canonical programme status refresh — 27 December 2026

This companion-repository refresh uses the canonical development repository's current catalogue and acceptance register. It does not imply implementation parity between the different backend/frontend repository layouts.

- Canonical scope: **91 atomic modules across 16 workstreams**.
- Current canonical module labels: **91 In Progress / 0 Planned / 0 fully implemented and verified**.
- Current live-acceptance register: **0 modules verified**. In Progress includes partial foundations and is not a completion claim.
- Canonical mainline commit inspected: `378748e1376b44726213b68aeee075d7a13801d1`; CI, CodeQL and repository governance passed on that exact commit.
- The 16 workstream scopes and their frontend execution responsibilities remain unchanged. Preserve all module IDs, dependencies, security/tenant constraints, MAC/MAD, PWA/offline/device scope and acceptance gates.
- The canonical module catalogue mirror was synchronized and re-fetched byte-identical on 27 December 2026. Runtime/source parity remains an independent, subsystem-by-subsystem task.

Do not treat this dated refresh as evidence of production deployment, external provider conformance, live replica-set acceptance or module completion.
