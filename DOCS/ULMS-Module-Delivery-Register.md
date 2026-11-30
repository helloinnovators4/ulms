# ULMS Module Delivery Register

**Baseline:** Canonical functional/platform module catalogue DOC-049–DOC-080  
**Snapshot date:** 2026-11-30  
**Evidence baseline:** Phase 38 PR #87 merged as `7e16a218e729ad59da52f5b83f13ac1c0efb86e1`; Phase 39 PR #90 merged as `8df2c561e3768b29d90839a83f37a7dcecf9cf1f`; Phase 40 PR #92 merged as `c9becef8bc96c2416afe4eec0a55bb4c2ab9e055`; CI run [46360163382](https://github.com/helloinnovators4/ulms/actions/runs/46360163382) passed all six gates; Phase 41 adds request-correlation continuity to audit-read evidence; PR #94 merged as `ae91870a05bab9ca19837395cee780bdba23bc7f` and CI run [46362062331](https://github.com/helloinnovators4/ulms/actions/runs/46362062331) passed all six gates; Phase 42 adds a bounded, separately approved MAC audit-export endpoint and remains in progress; neither phase changes module completion counts; CI run [46358699899](https://github.com/helloinnovators4/ulms/actions/runs/46358699899) passed all six gates; CI runs [46357622836](https://github.com/helloinnovators4/ulms/actions/runs/46357622836) and [46357640034](https://github.com/helloinnovators4/ulms/actions/runs/46357640034) passed all six gates; CI runs [46298673383](https://github.com/helloinnovators4/ulms/actions/runs/46298673383) and [46298679596](https://github.com/helloinnovators4/ulms/actions/runs/46298679596) passed dependency installation, docs:check, lint, typecheck, tests and build. Phase 35 policy-rule integrity, Phase 34 implementation PR #80 and Phase 33 implementation PR #77, Phase 32 evidence reconciliation PR #74, closure-order correction PR #76 and roadmap snapshot PR #75 are merged. Phase 33 tenant collection-boundary hardening, Phase 34 trusted institutional resource target loading and Phase 35 authorization policy rule integrity, Phase 36 controlled tenant policy provisioning and Phase 37 MAC policy management API do not change module completion counts. Live environment acceptance remains outstanding.
**Status vocabulary:** COMPLETE, FOUNDATION ONLY, NOT STARTED. Documentation-only presence, a security primitive, a migration, or a module name does not qualify as a completed module.

## Executive delivery position

| Measure | Count |
|---|---:|
| Specified functional/platform module entries | **32** |
| Complete modules | **0** |
| Modules with partial enabling foundations only | **4** |
| Modules not yet started as deliverable modules | **28** |
| Total outstanding to complete (partial + not started) | **32** |

**Completion percentage: 0% (0 of 32).** The four foundation-only entries are not counted as built modules. This is a conservative, evidence-based module-delivery count, not a count of technical services, repositories, documentation sections, or implementation phases.

## Complete module-by-module status

| Canonical source | Module | Delivery status | Verified repository evidence / remaining boundary |
|---|---|---|---|
| DOC-049 | Institutional Identity and Tenant Management | FOUNDATION ONLY | Tenant membership persistence, verified membership selection and request-scoped tenant context exist. Institutional identity administration, tenant lifecycle workflows and full acceptance are not delivered. |
| DOC-050 | Identity and Access Management | FOUNDATION ONLY | OIDC authentication, deny-by-default authorization and membership-based context foundations exist. Complete identity lifecycle, account/session administration, policy UX and end-to-end acceptance are not delivered. |
| DOC-051 | Admissions and Applicant Management | NOT STARTED | No admissions domain implementation verified. |
| DOC-052 | Student Records and Enrolment | NOT STARTED | No student-record or enrolment domain implementation verified. |
| DOC-053 | Academic Structure and Curriculum | NOT STARTED | No academic-structure or curriculum domain implementation verified. |
| DOC-054 | Course and Learning Management | NOT STARTED | No course/learning domain implementation verified. |
| DOC-055 | Learning Content and Digital Resources | NOT STARTED | No content/resource domain implementation verified. |
| DOC-056 | Assessment and Examination Management | NOT STARTED | No assessment/examination domain implementation verified. |
| DOC-057 | Grading, Results, and Transcripts | NOT STARTED | No grading/results/transcript domain implementation verified. |
| DOC-058 | Timetabling and Attendance | NOT STARTED | No timetable/attendance domain implementation verified. |
| DOC-059 | Communication and Collaboration | NOT STARTED | No communication/collaboration domain implementation verified. |
| DOC-060 | Finance and Payment Orchestration | NOT STARTED | No finance/payment domain implementation verified. |
| DOC-061 | Human Resources and Staff Management | NOT STARTED | No HR/staff domain implementation verified. |
| DOC-062 | Library and Digital Resource Management | NOT STARTED | No library domain implementation verified. |
| DOC-063 | Student Services and Support | NOT STARTED | No student-services domain implementation verified. |
| DOC-064 | Research and Research Administration | NOT STARTED | No research domain implementation verified. |
| DOC-065 | Quality Assurance and Accreditation | NOT STARTED | No quality/accreditation domain implementation verified. |
| DOC-066 | Facilities and Asset Management | NOT STARTED | No facilities/asset domain implementation verified. |
| DOC-067 | Institutional Analytics and Reporting | NOT STARTED | No institutional analytics/reporting domain implementation verified. |
| DOC-068 | Notifications and Messaging | NOT STARTED | No notification/messaging domain module verified. |
| DOC-069 | Search and Discovery | NOT STARTED | No search/discovery domain module verified. |
| DOC-070 | MAC — Master Admin Console | FOUNDATION ONLY | Platform authorization, approval, grant lifecycle, privileged audit, isolated demo-data governance, authenticated demo-data API routes, initial demo-data console UI shell and OIDC web session provider exist. Phase 25 adds merged workspace navigation and a tenant-scoped read-only fixture consumer; Phase 26 adds the merged read-only tenant policy provider. Phase 27 adds trusted target loading for fixture authorization; Phase 34 adds trusted institutional resource targets; Phase 35 hardens persisted policy-rule integrity. These remain enabling security foundations, not full platform administration workflows. Phase 36 adds the internal approved policy-provisioning service; Phase 37 adds OIDC-authenticated MAC-only policy approval, policy-scoped independent decision and exact-target apply endpoints; PR #86 is merged with all six CI gates passing. Phase 38 adds a MAC policy-management workspace with approval request, independent decision and exact-payload apply flows; PR #87 merged and all six CI gates passed. Phase 39 adds accurate SUCCESS/DENIED/FAILURE audit classification for MAC demo-data/template and platform grant inventory reads; PR #90 merged and all six CI gates passed. Phase 40 adds a bounded MAC platform audit read API and UI with integrity verification and fail-closed read auditing; PR #92 merged and all six CI gates passed. Phase 41 propagates server-generated request correlation IDs into SUCCESS and FAILURE audit-read evidence; PR #94 merged as `ae91870a05bab9ca19837395cee780bdba23bc7f` and CI run [46362062331](https://github.com/helloinnovators4/ulms/actions/runs/46362062331) passed all six gates; neither phase changes module counts. Complete MAC administration workflows and operational acceptance remain outstanding. |
| DOC-071 | MAD — Master Admin Dashboard | FOUNDATION ONLY | Protected read-only aggregate overview API and authenticated web workspace exist with verified OIDC, recent MFA, `audit.read`, fixed target, bounded aggregate counts, strict response validation and fail-closed audit. Full metrics/alerting pipeline, broader operational workflows and live acceptance are not delivered. |
| DOC-072 | Cloud & Hosting OS | NOT STARTED | No Cloud & Hosting OS product module verified. |
| DOC-073 | AI Gateway | NOT STARTED | No AI Gateway module verified. |
| DOC-074 | Governed Agents and Automation | NOT STARTED | No governed-agent/workflow product module verified. |
| DOC-075 | Marketplace and Extension Distribution | NOT STARTED | No marketplace/extension distribution module verified. |
| DOC-076 | Developer Platform and API Management | NOT STARTED | No developer portal/API-management module verified. |
| DOC-077 | Partner Platform and Provider Onboarding | NOT STARTED | No partner onboarding module verified. |
| DOC-078 | Device Platform and Hardware Integration | NOT STARTED | No device/hardware platform module verified. |
| DOC-079 | Global Tenant Provisioning and Lifecycle Management | NOT STARTED | Tenant security foundations exist, but no complete global provisioning/lifecycle product workflow is delivered. |
| DOC-080 | Platform Billing, Entitlements, and Usage Metering | NOT STARTED | No platform billing/entitlement/metering module verified. |

## Counting and status rules

1. The denominator is the 32 functional/platform module entries explicitly listed in the canonical master programme under DOC-049–DOC-080. It is not the 122-document register and not the 106 supplemental source sections.
2. DOC-044/DOC-045 are interface specifications for MAC/MAD; DOC-070/DOC-071 are the functional module entries. They describe the same two named platform components and are not counted as four separate modules.
3. A module becomes COMPLETE only after its approved scope has implementation paths, automated tests, security/tenant-boundary evidence where applicable, and acceptance evidence. None meets that bar at this snapshot.
4. FOUNDATION ONLY means enabling technical controls exist but the module itself is not delivered. It contributes zero to the completed count. This includes DOC-070 MAC: its privileged control-plane services and demo-data governance foundation do not constitute the MAC console.
5. NOT STARTED means no module-level deliverable has been verified in the current repository snapshot. It does not mean that its architecture or requirements are absent.
6. Status changes require a linked PR/commit, tests, evidence, and acceptance. Update this register, the roadmap snapshot, the execution closure register and the traceability mapping together.
7. The register is a current repository-evidence snapshot. It must be refreshed after each module implementation; never infer status from stale PR descriptions.

## Delivery sequence and dependencies

| Wave | Modules | Entry/exit control |
|---|---|---|
| Platform foundations | DOC-049, DOC-050 | Complete tenant isolation, identity lifecycle, authorization, security operations and acceptance before broad tenant-facing delivery. |
| Core academic LMS | DOC-052–DOC-059, DOC-068–DOC-069 | Deliver academic structure, student lifecycle, course delivery, content, assessment, grading, scheduling, communication and discovery as an integrated academic journey. |
| University operations | DOC-051, DOC-060–DOC-067 | Deliver admissions, finance, HR, library, student support, research, accreditation, facilities and institutional reporting with institutional governance. |
| Platform control and ecosystem | DOC-070–DOC-080 | Deliver MAC and MAD separately, followed by hosting, AI, governed automation, marketplace, developer/partner, device, tenant lifecycle and billing capabilities. |
| Cross-cutting production acceptance | DOC-072–DOC-080 plus relevant DOC-001–DOC-048 and DOC-081–DOC-122 | Validate resilience, privacy, compliance, accessibility, observability, backup/restore, security and operational readiness; these are gates, not additional business-module counts. |

## Relationship to implementation phases

Implementation phases 01–41 are merged enabling platform/security foundations. These phases do not change module completion counts. These phases do **not** mean any of the 32 functional modules are complete; the verified module tally remains 0 complete. PRs #1, #23–#29, #31–#38, #40–#41, #44, #47–#49, #51, #53, #55, #58, #61, #65, #67, #71–#75 and #77, #80 are merged into `main`; PRs #30, #39, #42–#46, #50, #54, #56, #57, #59, #60, #62, #63 and #66 were closed as superseded; PRs #2–#12 and #14–#21 were merged into their immediate stacked base branches, and PR #22 is included in the Phase 01–20 promotion. PR #13 is closed as superseded by the consolidated membership-selection implementation. Phase 19 is design-only bootstrap readiness; Phase 20 is an internal audited grant inventory foundation; Phase 21 adds authenticated MAC demo-data API endpoints; Phase 22 adds a guarded standard synthetic fixture-template endpoint, with no automatic persistence. Phase 23 adds an initial demo-data console UI shell with approval-separated lifecycle controls. Phase 24 adds the OIDC web session provider merged by PR #34; CI run [46242258083](https://github.com/helloinnovators4/ulms/actions/runs/46242258083) passed. Phase 25 PR [#35](https://github.com/helloinnovators4/ulms/pull/35) merged as `d00b87f35a15b4a47465ecc3bbb58127c6cd39b1`; CI run [46249691462](https://github.com/helloinnovators4/ulms/actions/runs/46249691462) passed all six stages. It adds MAC/tenant workspace navigation and a read-only tenant fixture consumer with verified membership, enabled/visible dataset gating, deny-by-default policy checks and tenant audit; no tenant institutional collections are written. Phase 26 PR [#36](https://github.com/helloinnovators4/ulms/pull/36) merged as `8975b44475bcc7ab8218b443bef3f2f3dba30acc`; CI run [46265708543](https://github.com/helloinnovators4/ulms/actions/runs/46265708543) passed all six gates. It adds a strict, read-only tenant-scoped authorization policy registry/provider and migration `202611290009`; it does not provide policy administration or complete a functional module. Phase 27 PR [#38](https://github.com/helloinnovators4/ulms/pull/38) merged as `b5b464a9c1f04c3eb91dbc28e4459340914a3098`; CI run [46266971663](https://github.com/helloinnovators4/ulms/actions/runs/46266971663) passed dependency installation, docs:check, lint, typecheck, tests and build. It adds trusted tenant target loading and hardens policy schema/deny ordering. Phase 28 PR [#44](https://github.com/helloinnovators4/ulms/pull/44) merged as `ad0889dda65baf8e398e40d5c76b735f856728bd`; CI run [46267752151](https://github.com/helloinnovators4/ulms/actions/runs/46267752151) passed all six gates and adds explicit authorization evaluation outcome audit. Phase 29 PR [#49](https://github.com/helloinnovators4/ulms/pull/49) merged as `904230ba88a8f52844611959645cab81ee07c6f3`; CI run [46268428138](https://github.com/helloinnovators4/ulms/actions/runs/46268428138) passed all six gates and adds a trusted current-membership target loader. Phase 30 PR [#58](https://github.com/helloinnovators4/ulms/pull/58) merged as `3352b5cc1287f3cfc7c3eef195a14a5dc8442b57`; CI run [46269672049](https://github.com/helloinnovators4/ulms/actions/runs/46269672049) passed all six gates and adds platform-admin authorization outcome auditing. Runtime-input hardening PR #65 merged as `0d403ff4d8bc862bcf370dd0ed117a2244ba148d`; CI run [46270422461](https://github.com/helloinnovators4/ulms/actions/runs/46270422461) passed all six gates. Phase 31 PR [#71](https://github.com/helloinnovators4/ulms/pull/71) merged as `ae3fc34f4591c9613212b1b50103d19d6c3a8d0f`; CI run [46271437105](https://github.com/helloinnovators4/ulms/actions/runs/46271437105) passed all six gates and adds a protected read-only MAD overview API. Phase 32 adds the read-only MAD web workspace and does not change module counts. DOC-071 remains FOUNDATION ONLY until full dashboard and operational acceptance. DOC-070 and DOC-071 remain FOUNDATION ONLY. Phase 31 delivers the protected MAD aggregate API and Phase 32 adds its read-only web workspace; full metrics/alerting and operational acceptance remain outstanding. See the execution closure register for phase-level status and evidence.

## Known acceptance boundary

This register does not claim that the platform is production-ready. Module completion remains blocked by requirement decomposition, architecture decisions, module implementation, integration and security testing, operational evidence, and formal acceptance as applicable. The current repository is principally a platform foundation (NestJS API, minimal React/Vite web shell, MongoDB migrations and security services); the absence of domain module directories is consistent with the 0/32 complete count.
