# MAC-004 — Integration and infrastructure administration

**Status:** In progress — policy and authorization foundation only; no provider control plane or infrastructure connector is production accepted.

## Scope

MAC-004 gives authorized platform operators a governed administration surface for integration providers and infrastructure services. It complements INT-001 provider adapter contracts, INT-002 webhook verification, INT-003 durable events, INT-004 payment orchestration, INT-005 hosting orchestration, IAM-005 privileged access, IAM-007 audit and MAD health visibility.

## Implemented foundation

- Immutable provider registration metadata with stable provider/adapter identifiers and semantic adapter versions.
- Explicit provider categories, HTTPS endpoints, authentication modes and secret-store references; inline credentials are rejected.
- Explicit platform-wide or tenant-specific scope.
- Bounded unique capability declarations and revision metadata.
- Reasoned provider lifecycle: DRAFT, ACTIVE, SUSPENDED and terminal RETIRED.
- Independent approval by a different actor before activation.
- Dedicated platform integration and infrastructure permissions, operation-to-target validation and high-impact approval requirements.
- An additive strict MongoDB schema migration extends existing grant, approval and audit validators without rewriting historical migrations.
- Unit tests for policy invariants and privileged authorization boundaries.

## Not yet implemented

- Authenticated MAC controller/workspace and complete permission provisioning.
- Durable MongoDB provider registry/revision repository, indexes, transactions and transactional outbox.
- Runtime adapter registry, provider enablement and tenant-aware capability enforcement.
- Concrete provider connectors, credential resolution/rotation and network egress controls.
- Infrastructure/hosting orchestration, deployment operation lifecycle and provider-specific health checks.
- Circuit breakers, quotas, timeout budgets, retries, telemetry and MAD health projections.
- Full IAM-005 approval consumption, MFA step-up and IAM-007 immutable audit writer integration for each lifecycle mutation.
- Provider conformance suites and real replica-set, cross-tenant HTTP and browser acceptance.

## Security boundaries

The policy validates metadata only. It does not resolve secrets, make network requests, provision infrastructure or itself authorize a caller. Controllers must enforce trusted platform-admin identity, the dedicated permission and recent MFA. High-impact lifecycle operations require one-time target-bound independent approval. Persistence and lifecycle changes must be atomic with audit/outbox evidence. Provider execution must use approved secret management, tenant-bound context, egress allowlists/DNS protections, bounded timeouts, idempotency and redacted telemetry. A retired provider is terminal; replacement requires a new governed registration/version.

## Acceptance gate

MAC-004 is not complete until the full MAC workspace/API is connected to durable registrations, approval and audit/outbox workflows, concrete adapters and infrastructure orchestration; MAD exposes authoritative health; and replica-set, tenant-isolation, failure-recovery, security and browser acceptance pass.
