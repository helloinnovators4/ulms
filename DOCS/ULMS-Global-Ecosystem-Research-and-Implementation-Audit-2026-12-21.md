# ULMS global ecosystem research and dual-repository status — 2026-12-21

**Audit date:** 2026-12-21  
**Companion repository:** `helloinnovators4/ulms`  
**Companion main commit:** `062db9639ff24e9e791ccd57ac3b732f9c9f2ce7`  
**Primary development repository:** `developulms/ulms`  
**Primary main commit:** `235d9811f375fd85e60b6dacd374929108b81fa2`

This record supplements the recovered repository's original implementation history. It does not replace the legacy `DOCS/` archive, alter its acceptance evidence, or declare either repository production-ready.

## Current repository refresh — 2026-12-21 (post-MAC-005)

- Primary main: `235d9811f375fd85e60b6dacd374929108b81fa2`; 933 tracked files.
- Companion main: `062db9639ff24e9e791ccd57ac3b732f9c9f2ce7`; 494 tracked files.
- Primary catalogue: 91 modules, 44 In progress / 47 Planned. Companion catalogue: 91 modules, 13 In progress / 78 Planned. These are repository-specific classifications, not a shared merged status.
- Current path-level comparison: 92 shared, 841 primary-only and 402 companion-only paths.
- Open pull requests: 67 primary drafts and 6 companion drafts; no ready-for-review PRs at this observation.
- Primary PR #854 (MAD-004) and #856 (MAC-005) have merged. They are partial module foundations, not accepted modules. Primary #857 (MAD-005), #858 (LRN-002) and #708/#709 (offline synchronization/conflict work) remain draft work.
- Duplicate primary OFF-003 PR #859 was closed without merge after identifying the existing #708/#709 implementation chain.

## 1. One ULMS ecosystem, two distinct repository snapshots

Both repositories are reachable and writable, but their default branches are not equivalent.

| Evidence | Primary `developulms/ulms` | Companion `helloinnovators4/ulms` |
|---|---:|---:|
| Main files | 933 | 494 |
| Frontend source files | 270 | 98 |
| API source files | 230 | 168 |
| API test files | 153 | 77 |
| Documentation files | 239 | 204 |
| Migration-path files in scan | 58 | 57 |
| Open PRs at observation | 67 | 6 |
| Open PRs marked draft | 67 | 6 |

Current path-level comparison: **92 shared paths, 841 primary-only paths, 402 companion-only paths**. These are path counts, not semantic parity. Do not copy one tree over the other.

The repositories use different toolchain baselines and structures:
- Primary: Node 22 / pnpm 10, broader workspace and 91-module frontend programme, `docs/`.
- Companion: Node 20.19 / pnpm 9, significant earlier identity, Gradebook, security, audit and MongoDB replica-set acceptance work, `DOCS/`.

The companion's earlier 32-module delivery register and workspace counts are different inventories from the primary 91 atomic modules. Never add or conflate these counts.

## 2. Per-repository module status — keep evidence separate

The primary repository's current canonical catalogue reports **91 modules / 44 In progress / 47 Planned / 0 accepted / 0 verified**.

The companion repository's current catalogue reports **91 modules / 13 In progress / 78 Planned / 0 fully implemented and verified**.

These totals differ because the repositories do not contain the same merged implementation set. They must not be averaged, silently synchronized or treated as if all primary work already exists in the companion. For the shared ULMS programme, use the primary catalogue as the broad planning baseline while retaining separate repository implementation evidence and acceptance records. Promote a module to shared completion only after both repositories have the necessary implementation and verification evidence, or after an explicit architecture decision designates one repository as the authoritative implementation and documents the migration/retirement of the other.

## 3. Companion implementation evidence to preserve

The recovered repository contains substantial earlier work in:
- OIDC/JWT verification, trusted request identity and tenant membership boundaries.
- Tenant-scoped MongoDB access and strict collection validation.
- Tenant/platform audit events, integrity digests and audit-failure boundaries.
- Gradebook assessment, score entry, moderation, publication and released student-result workflows.
- Transactional score/submission concurrency controls and replica-set rollback/race acceptance.
- MAC demo-data governance, authorization policy and platform audit workspaces.
- MAD operations overview and PWA static-shell foundations.
- CI, dependency vulnerability checks, CodeQL and repository governance.

These are valuable assets and must not be discarded. Their exact-head CI and acceptance records remain specific to the companion commit/PR where they were produced.

The companion's root README explicitly states that it is an incremental foundation and not a production-ready ULMS. Preserve that boundary until live institutional acceptance is demonstrated.

## 4. Global research targets for the ULMS ecosystem

### Interoperability
- 1EdTech Edu-API for higher-education enterprise data exchange.
- LTI 1.3 / LTI Advantage for secure learning-tool launch and grade/service integration.
- QTI for assessment exchange; Common Cartridge for portable course content.
- Caliper Analytics for learning activity event interoperability.
- CASE for competencies and academic standards.
- Open Badges 3.0 and Comprehensive Learner Record for portable achievement records.
- OneRoster where school-level roster interoperability is required; do not substitute it for higher-education Edu-API.

### European higher education
- European Student Card Initiative and Erasmus Without Paper for mobility workflows and institution-to-institution exchange.
- European Learning Model / European Digital Credentials and Europass alignment for portable learning records and credentials.
- Keep provider-specific exchange behind versioned adapters, with institution-owned records, provenance, authorization and idempotency.

### Privacy, AI, accessibility and educational quality
- GDPR principles: lawful, fair and transparent processing; purpose limitation; data minimisation; accuracy; storage limitation; integrity/confidentiality and accountability.
- EU AI Act: classify each AI use case. Certain admission/access, learner assessment and monitoring use cases may fall into high-risk categories subject to the Regulation's scope and conditions. Maintain human oversight, traceability, risk controls and contestability.
- WCAG 2.2 as the current W3C accessibility Recommendation; combine automated and manual accessibility acceptance.
- ISO 21001:2025 as an educational-organization management-system reference. Software features do not constitute ISO certification.

### Platform architecture benchmarks
- Open edX's 2026 platform strategy highlights composable frontend architecture, plugin slots, documented APIs and flexible permissions.
- Canvas provides broad REST API resources and OpenAPI-oriented developer documentation.
- Apply these as patterns for extensibility, integration and lifecycle quality; do not copy proprietary product assumptions or claim feature parity from surface comparisons.

## 5. Global standards references

- 1EdTech standards portal: https://standards.1edtech.org/
- 1EdTech specifications: https://www.1edtech.org/specifications
- Edu-API: https://www.1edtech.org/standards/edu-api
- LTI: https://www.1edtech.org/standards/lti
- Open Badges 3.0: https://www.imsglobal.org/spec/ob/v3p0
- 1EdTech Europe: https://www.1edtech.eu/
- Erasmus Without Paper: https://erasmus-plus.ec.europa.eu/european-student-card-initiative/ewp
- European Student Card Initiative: https://erasmus-plus.ec.europa.eu/european-student-card-initiative
- GDPR Regulation (EU) 2016/679: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- EU AI Act Regulation (EU) 2024/1689: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- ISO 21001:2025: https://www.iso.org/standard/21001
- Open edX 2026 Impact Report: https://openedx.org/wp-content/uploads/2026/11/2026-Digital-Impact-Report.pdf
- Canvas API documentation: https://www.instructure.com/doc/api/

## 6. Mandatory reconciliation rules

1. Preserve unique implementation, tests, docs, migrations, CI and historical acceptance in both repositories.
2. Reconcile subsystem-by-subsystem and file-by-file; resolve `DOCS/` versus `docs/` case differences deliberately.
3. Do not copy package manifests or lockfiles without reconciling Node/pnpm versions, workspace topology, scripts and dependencies.
4. Keep separate per-repository commit, PR, workflow and test evidence.
5. The primary 91-module catalogue is the broad programme baseline; this companion catalogue remains an accurate record of what is classified in this repository until its status is reconciled with merged code evidence.
6. Never promote a module based on a draft PR, screen, scaffold, policy helper, partial API, research note or green CI alone.
7. Do not claim production readiness without authenticated live tenant journeys, production identity, replica-set persistence, workers/events, monitoring, backup/restore drills and operational sign-off.
8. Keep synthetic demo data isolated and non-production; never automatically seed production.
9. Keep MAC as the platform control plane and MAD as the operational visibility plane, sharing policy, authorization, audit and telemetry foundations.
10. Preserve the approved responsive, modular, multi-card and multi-tabbed frontend direction and MongoDB-native data architecture.

## 7. Immediate work sequence

- Continue all 42 active primary-repository module tracks and start the 49 planned tracks in parallel according to dependencies.
- Continue companion-specific hardening and preserve its 13 active catalogue classifications and historical acceptance evidence.
- Prioritize shared security/tenant-context, identity/session, audit, MongoDB transaction and frontend/API contract gates.
- Advance the unstarted learning, records, people, finance, library, communications, MAC/MAD, integration, developer, offline, operations and analytics modules through complete vertical slices.
- Consolidate duplicate/superseded draft PRs rather than adding redundant branches.
- Update both repository parity registers with exact commits, changed files, tests and CI outcomes after each accepted synchronization batch.

## 8. Acceptance definition

A module is verified complete only after its full lifecycle is implemented and tested across the required UI, API, tenant-scoped persistence, authorization, audit/outbox, integration, accessibility, browser, replica-set, operations and documentation boundaries. A production-accepted module additionally requires live environment evidence and institutional sign-off.

**Snapshot status:** this document is a research and reconciliation record only. It does not change module status or declare certification, legal compliance or production readiness.
