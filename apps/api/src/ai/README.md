# ULMS AI runtime foundation

The primary API now exposes an authenticated, tenant-scoped AI conversation runtime at `/api/agent`.

## Provider configuration

Configure these server-side environment variables in the deployment secret manager. MAC-managed secret synchronization for these AI variables is not yet verified or enabled by this increment:

- `ULMS_AI_API_KEY`: secret API credential for an OpenAI-compatible provider.
- `ULMS_AI_MODEL`: model identifier supported by that provider.
- `ULMS_AI_BASE_URL`: optional HTTPS base URL ending in the provider API version path; defaults to `https://api.openai.com/v1`.

Remote HTTP endpoints are rejected. Local HTTP endpoints are allowed only outside production for development. Credentials are never returned by status endpoints or written to audit events. Provider responses are bounded, timed out, validated and sanitized before reaching a user.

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

The runtime fails closed when provider configuration is absent. Never put provider credentials in frontend configuration, repository files, conversation content or tenant-visible records.


## AI product workspace provider status visibility

The AI product discovery workspace now reads the authenticated `GET /agent/status` projection and validates its response before rendering provider configuration state. It distinguishes loading, configured, not-configured and unavailable states, refreshes the projection every 15 seconds while mounted, and cancels polling on unmount. The projection is configuration/circuit metadata only; it does not expose credentials or assert provider reachability, worker health, external database-role provisioning, product connector coverage or production readiness.

A frontend regression test checks that all ten product identifiers remain aligned with the canonical backend `AGENT_PRODUCT_PROFILE_IDS` registry. This is a visibility and contract-regression improvement, not completion of the ten AI product workflows. MAC-backed persistent provider configuration, secret resolution, external worker provisioning, live provider connectivity and authenticated tenant end-to-end acceptance remain separate requirements.
