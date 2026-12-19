# Repository reconciliation audit

**Audit date:** 2026-12-19  
**Scope:** the two authoritative ULMS repositories and their default `main` branches.

## Verified repository state

| Repository | Default branch | Recursive Git tree entries | Open pull requests | Latest observed CI |
|---|---|---:|---:|---|
| `developulms/ulms` | `main` | 887 | 0 | CI, CodeQL, repository governance: passed |
| `helloinnovators4/ulms` | `main` | 495 | 0 | CI, CodeQL, dependency audit, repository governance: passed |

The audit observed the following latest branch heads:

- `developulms/ulms`: `9eeb30be99ae6329dda9d3272c52c28c829d860c`
- `helloinnovators4/ulms`: `86039512f46f9e33045bcd9c9b4d51fcd5ce8d06`

The latest observed runs for those heads completed successfully. Earlier runs in the same recent push bursts include cancelled runs; those are not failures of the final observed head.

## Important reconciliation finding

The repositories are **not structurally identical**. The developulms repository has a workspace-oriented layout with `apps/web`, `services`, `packages`, `infra`, `tooling`, and `tests`. The helloinnovators4 repository has a more consolidated `apps/api` and `apps/web` layout, with its own migrations, security services, scripts, and documentation.

Both repositories have active ULMS implementation history, but matching repository names and recent commit themes do not establish file-level or feature-level parity. Blindly copying one repository over the other, or force-resetting either branch, would risk losing implementation.

## Reconciliation rules

1. Keep both repositories active and update them deliberately; neither is disposable.
2. Compare corresponding features by behavior, contracts, tests, security boundaries, and documentation—not by assuming paths are interchangeable.
3. Preserve repository-specific architecture where it is intentional. Port changes through reviewed, minimal adaptations.
4. Never overwrite a divergent file without inspecting its current content and history.
5. Keep MongoDB-native persistence, tenant isolation, identity and authorization controls, auditability, MAC/MAD, and the complete frontend/module scope as cross-repository acceptance requirements.
6. Treat a change as verified only after the relevant checks pass on the resulting commit in each repository.
7. Do not claim complete parity or complete remediation from a green CI run alone.

## Next reconciliation work

- Build and maintain a file/feature inventory mapping the two repository layouts.
- Compare the full frontend workspace and route/module coverage across both repositories.
- Compare API contracts, MongoDB persistence/migrations, tenant-context enforcement, authorization, audit, and MAC/MAD behavior.
- Compare CI, dependency, security, deployment, and documentation controls.
- Port missing or stronger implementations in small, testable changes and record evidence in both repositories.

## Audit limitations

This snapshot verifies repository access, default branches, recursive tree sizes, open pull-request counts, and the latest observed workflow conclusions. It does **not** certify production readiness, full module completion, runtime integration with a live MongoDB replica set, deployment health, or feature parity. Those require separate evidence and acceptance tests.
