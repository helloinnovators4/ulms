# ULMS AI runtime foundation

The primary API exposes an authenticated, tenant-scoped AI conversation runtime at `/api/agent`.

## Provider configuration

The gateway supports authoritative server-side `ULMS_AGENT_*` process configuration. When any supported `ULMS_AGENT_*` setting is supplied, that process configuration owns the complete provider configuration:

- `ULMS_AGENT_ENABLED`: explicitly set to `true` or `false`.
- `ULMS_AGENT_PROVIDER`: currently `openai-compatible`.
- `ULMS_AGENT_BASE_URL`: HTTPS provider base URL ending in the API version path.
- `ULMS_AGENT_API_KEY`: provider credential supplied only through deployment secrets.
- `ULMS_AGENT_MODEL`: provider model identifier.
- `ULMS_AGENT_TIMEOUT_MS`: optional bounded request timeout (1,000–120,000 ms; default 30,000).
- `ULMS_AGENT_MAX_OUTPUT_TOKENS`: optional output-token bound (1–8,192; default 2,048).

A partial or invalid `ULMS_AGENT_*` configuration fails closed and never falls back to legacy values. Explicit `ULMS_AGENT_ENABLED=false` disables execution even if legacy variables remain configured. If no supported `ULMS_AGENT_*` setting is supplied, `ULMS_AI_API_KEY`, `ULMS_AI_MODEL` and optional `ULMS_AI_BASE_URL` remain a transitional compatibility path.

This companion runtime does not yet resolve an approved MAC configuration snapshot or synchronize MAC-managed secrets to deployment providers. Do not treat process-variable support as completion of the MAC configuration control plane. Remote HTTP endpoints are rejected; local HTTP is permitted only for legacy non-production development. Credentials are never returned by status endpoints or written to audit events.

### Provider resilience

The provider gateway now uses a process-local circuit breaker. By default, three consecutive provider-call failures open the circuit for 30 seconds; after cooldown, only one half-open recovery probe is admitted. A successful response closes the circuit and resets the failure counter. Caller cancellation is not counted as a provider failure; cancelling a half-open probe restarts its cooldown to avoid immediately admitting another probe. Configure `ULMS_AGENT_CIRCUIT_FAILURE_THRESHOLD` (1–10, default 3) and `ULMS_AGENT_CIRCUIT_RESET_TIMEOUT_MS` (1,000–300,000 ms, default 30,000). The authenticated status response exposes only circuit state, failure count and retry delay. This is per-process protection, not distributed circuit state or provider failover.

## Delivered runtime surface

- Tenant- and owner-scoped conversation creation, listing and message history.
- Ten server-owned product prompts, persisted product identity and product-specific conversation filtering.
- Authenticated message submission, persisted assistant responses and replayable SSE message events.
- Provider readiness and provider-reported token usage.
- Explicit opt-in saved memory, owner-scoped records, expiry and deletion on consent withdrawal.
- Audit events for conversation creation, message submission/completion/failure/cancellation and memory lifecycle.
- Strict MongoDB validators and tenant-oriented indexes registered through the schema migration runner.

## Governance and current limitations

AI outputs are drafts. The runtime does not make admissions, grading, curriculum, disciplinary, financial or institutional decisions. No write-capable AI tools are registered in this primary API increment. Approval retrieval and decision endpoints return HTTP 503 because no approval workflow is configured; they do not authorize actions.

The ten product prompts are server-enforced. Approval queue retrieval and decisions are not implemented in this runtime; the corresponding endpoints fail closed with HTTP 503 rather than returning a misleading empty queue or accepting an action. The following are still required before describing the AI ecosystem as complete or production-accepted:

1. Validated, permission-checked academic, admissions, learning, research, career and institutional data connectors.
2. Durable background execution, cancellation, retry, provider circuit breaking and streaming directly from the provider.
3. Independently tested specialist evaluations, prompt-injection and tenant-isolation suites.
4. Approval-backed action tools with MFA/step-up authentication and auditable execution.
5. Provider cost metering, quotas, rate limits, retention controls, operational alerts and disaster recovery.
6. Live replica-set integration acceptance and a verified deployment with real provider configuration.
7. A persistent, approval-governed MAC configuration resolver and provider secret-manager integration.

Never put provider credentials in frontend configuration, repository files, conversation content or tenant-visible records.
