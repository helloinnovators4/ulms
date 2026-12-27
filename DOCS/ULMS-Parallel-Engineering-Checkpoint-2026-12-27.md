# ULMS parallel engineering checkpoint — 27 December 2026

This companion checkpoint mirrors the programme-wide scope and records development-repository evidence without asserting source-code parity.

## Programme accounting

The product scope is 91 atomic modules across 16 workstreams. The latest inspected development-repository catalogue labels 91 In progress, 0 Planned and 0 fully implemented/verified. This is an active/partial-work snapshot, not completion. No live production acceptance is asserted.

Both repositories retain independent code histories, native tooling, source layouts and test/acceptance evidence. Preserve this repository's security, Gradebook, identity, migration and MongoDB replica-set history. Do not replace its tree with the development repository.

## Development-repository changes observed on 27 December

- PR #1271 merged: serialized recursive workspace test execution; exact-head CI, CodeQL, dependency review, governance and API image checks passed.
- PR #1269 merged: MAC-002 approval-to-sync policy binding. This does not complete privileged authentication/MFA, persistence, secret resolution or live Vercel sync.
- PR #1270 merged: FIN-003/LIB-005 supported ISO currency validation. Provider integration, ledger posting and full finance/library lifecycles remain outstanding.
- PR #1275 merged: selective stacked-branch reconciliation record.
- PR #1276 remains open and non-mergeable: LRN-001 verified active course-offering picker. Four observed exact-head workflow groups passed, but the branch is diverged (6 commits ahead, 4 behind main). Reconcile and revalidate before merge.
- PR #691 remains an open draft stacked on an older LRN branch: COM-002 audience targeting. Its observed exact-head workflows passed, but it requires selective current-main reconciliation and recipient dispatch acceptance.
- PR #699 remains an open draft stacked on ANA-001: LIB-002 digital resources. No exact-head workflow runs were returned in the inspected result; provider entitlement, lifecycle, cross-tenant and browser acceptance remain open.

These are development-repository facts, not claims that corresponding source changes exist in this companion repository. The separate COM-002 mainline increment PR #1169 recorded in the parity register must not be conflated with older stacked PR #691.

## Cross-repository parity obligations

The current parity register records 91 matching module IDs and identical ID/workstream/name/dependency/status metadata. Acceptance/evidence text differs for 36 modules:

ACA-001, ACA-006, ACA-007, ACA-008, ANA-003, COM-001, COM-002, COM-003, COM-005, DEV-002, FIN-002, FIN-003, FIN-006, IAM-004, INT-001, INT-002, LIB-003, LIB-004, LIB-005, LRN-001, LRN-002, LRN-007, MAC-004, OFF-002, OFF-003, OFF-004, OPS-001, OPS-002, PLT-001, PLT-003, PLT-006, PPL-001, PPL-002, PPL-003, PPL-004 and PPL-005.

Reconcile each row against current mainline source, migrations, tests and exact-head workflow results in both repositories. Preserve valid repository-specific evidence; do not overwrite richer historical detail or infer completion.

The 16-workstream registers are stored at different native paths:
- Development: `docs/roadmap/16-workstream-frontend-execution-register-2026-12-19.md`
- Original: `DOCS/ULMS-16-Workstream-Frontend-Execution-Register.md`

Their overview/status presentation differs. Align the 16 status/evidence summaries while retaining the detailed records in both repositories.

## Execution lanes

Continue parallel delivery across: platform/tenancy; identity/security; academic administration; learning; people/HR; records/transcripts; finance; library; communications; integrations/interoperability; analytics; MAC; MAD; PWA/offline/devices; operations/workers/recovery; and developer APIs/SDKs/extensions/deployment.

## Rules

- No module is complete until implementation, integration, security, persistence, tests and applicable acceptance gates are evidenced.
- Distinguish unit, HTTP, replica-set/cross-tenant, browser E2E and live deployment evidence.
- Never bulk-copy one repository over the other or merge stale stacked branches wholesale.
- Preserve trusted tenant context, MongoDB-native persistence, migrations, transactional outbox and replica-set acceptance.
- Keep MAC privileged controls restricted; synthetic demo data must remain isolated from production.
- Update both native catalogues, parity records and workstream registers from verified evidence.
- This checkpoint makes no production deployment or module-completion claim.

## Immediate actions

1. Reconcile LRN-001 #1276 onto current main and rerun exact-head checks.
2. Compare COM-002 #691 with current main and port only missing non-duplicated behavior.
3. Reconstruct LIB-002 #699 as a clean current-main increment, with provider and acceptance work.
4. Reconcile the 36 differing module evidence rows.
5. Align status/evidence summaries across all 16 workstreams.
6. Continue independent implementation and verification across all remaining workstreams.


## Subsequent verified development-repository updates — 27 December 2026

- LRN-001's old diverged PR #1276 was superseded by clean current-main PR #1277, which merged as commit a567b38956bed744e934722265b65bc097309c07. It adds a tenant-validated active course-offering selector to instructor assignment workflows. This is a bounded development-repository increment, not evidence that the same source change is present in this recovered repository.
- Development finance commit 6142d7b5f200dc024627f8ce7cb21a4b95797c8b rejects proxy-backed payment receipt/settlement objects and unsupported currency code ZZZ. This is a policy-hardening increment, not full finance acceptance and not evidence of parity in this repository.
- Development checkpoint PR #1280: dependency review and repository governance passed; CodeQL passed; ULMS CI remained in progress at last poll. Original-repository checkpoint PR #435: dependency audit and governance passed; CodeQL and ULMS CI remained in progress at last poll. Neither checkpoint PR is yet cleared for merge.
- Correct the earlier stale reference to PR #1276 as open: it was closed as superseded; #1277 is the merged replacement.

 
## Additional parallel delivery — 27 December 2026, 19:58 UTC+03

### REC-001 — immutable grade-score history
- Recovered repository PR #436 merged tenant-scoped transactional score-history storage/API as commit `dae2243d97e8499dbb7cd16bd77fc0119277aef9`; PR #438 merged the authenticated gradebook history UI as `d359292df2c4604af322f218bdd7882c10d979a5`.
- Development repository PR #1283 merged the backend as `192d4b01b203a26eff56da15f361a9a34dec644e`; PR #1284 merged its frontend as `b19374a263e54786e8343b41c55ebcd0c2742bf7`.
- Exact-head CI, CodeQL, dependency review and governance passed for the relevant UI/API increments. The repositories use distinct API layouts and contracts; this does not assert byte-identical parity.
- REC-001 remains In Progress pending live replica-set concurrency, institutional role/ABAC mapping, browser accessibility/E2E and downstream appeals/academic-record integration.

### COM-002 reconciliation
- Development PR #1285 is a new current-main implementation for the development repository's native announcements service. Its CI/security workflows were queued/running at the time of this update; it is not merged and is not evidence of source parity in this recovered repository.
- The recovered repository's current architecture still has notification/inbox services and frontend announcement/policy foundations, but the inspected mainline does not yet expose the corresponding production announcement API/service. Do not copy the development implementation blindly; build the recovered API around its native `apps/api/src/communications`, tenant context, audit and MongoDB transaction boundaries.
- The older development #691/#1169/#1171 stack remains historical/stacked; it is not a mainline merge path.

No module completion or production deployment is claimed by these increments.

 
## Verified follow-up — 27 December 2026, 20:06 UTC+03

- Development repository PR #1286 merged as `4faf98e4f1fbfc79e2dcf6569b106e32a01aa3b2` after exact-head ULMS CI (including replica-set HTTP integration tests), TypeScript typecheck/build, CodeQL, dependency review, repository governance and production API image workflows all passed.
- The development increment resolves explicit role and individual-user selectors against active tenant memberships, binds resolution to scheduling/publication transactions, fails closed for unsupported/empty/foreign/oversized audiences, and excludes recipient identifiers from outbox payloads.
- Development PR #1285 was superseded and closed; #1286 is the clean latest-main replacement. The older #691/#1169/#1171 stack remains historical and was not merged wholesale.
- This is not source parity in the recovered repository. Its current `apps/api/src` architecture still lacks the production announcement lifecycle API/service inspected in this pass; existing notifications/inbox and frontend announcement foundations remain separate. Any port must use the companion's native tenant request context, MongoDB transaction, authorization, audit and outbox boundaries.
- REC-001 backend and frontend increments are merged in both repositories (#436/#438 and #1283/#1284); REC-001 remains In Progress pending live acceptance and downstream integrations.

No module completion or production deployment is claimed.
