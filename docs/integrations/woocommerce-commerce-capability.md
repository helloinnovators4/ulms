# WooCommerce commerce capability — integration vertical slice

**Programme classification:** Cross-module integration capability, not a separate atomic module. It is delivered through INT-001–INT-005 and existing FIN-002/FIN-003, IAM and platform foundations. **Status:** Scope defined; implementation and production acceptance are not yet evidenced.

## Product objective

Deliver a fully fledged, secure commerce integration between WooCommerce stores and ULMS. It must support both (1) a standalone WordPress/WooCommerce installation using the plugin's own commerce features and (2) a connected institutional WordPress/WooCommerce site integrated with a full ULMS deployment through the ULMS Integration Gateway.

WooCommerce owns storefront catalogues, carts, checkout, orders and store operations. ULMS remains authoritative for institutional student accounts, fee assessments, financial ledgers, academic entitlements and institutional records. A WooCommerce order or browser redirect is never proof of payment or authority to alter an academic/financial record.

## Product capabilities

### Store and catalogue
- Connect, disconnect, health-check and reauthorize one or more WooCommerce stores.
- Support tenant-bound store registration, environment separation and explicit capability discovery.
- Synchronize approved products, variations, categories, prices, tax classes, stock and publication state.
- Map WooCommerce products to ULMS fee types, services, merchandise, eligible course-related offerings and institutional service codes.
- Support one-way and explicitly governed two-way synchronization with conflict detection, source-of-truth rules and replay-safe reconciliation.
- Preserve external identifiers, mapping history, source versions and deletion/tombstone semantics.

### Customer and identity
- Link WooCommerce customers to verified ULMS identities only through authenticated, consent-aware flows.
- Support guest checkout where institutional policy permits; never silently create or merge student identities from matching email addresses alone.
- Enforce tenant boundaries on every mapping, order, event and administrative operation.
- Provide customer data minimization, export, correction and erasure workflows consistent with legal retention duties.

### Checkout and payments
- Integrate supported WooCommerce payment gateways through verified server-side provider events.
- Support checkout for merchandise, approved services and configured institutional charges.
- Bind order line items to immutable product/price/tax snapshots and explicit currency.
- Verify callback signatures, issuer, timestamps, event identity and replay/idempotency before side effects.
- Treat browser return URLs and WooCommerce order status alone as untrusted payment evidence.
- Reconcile verified payment evidence with INT-004/FIN-003 and post to FIN-002 only through authorized ULMS financial workflows.
- Support partial payments, refunds, cancellations, chargebacks and disputes only where the selected provider and institutional policy support them.
- Preserve immutable payment/order references and balanced ledger invariants; never write directly to the ULMS database from WordPress.

### Operations and administration
- Provide a dedicated WordPress administration experience for connection, mappings, sync policies, event health, order/payment reconciliation, retry queues and diagnostics.
- Provide ULMS administrator views for connected stores, tenant ownership, capability status, mapping conflicts and audit history.
- Support bounded pagination, filtering, exports with authorization, actionable error states and accessible responsive layouts.
- Offer webhook delivery logs, replay controls with fresh authorization, dead-letter handling and reconciliation reports.
- Support multisite and multiple stores without sharing credentials or tenant data across sites.

## Architecture and security

- Implement as a separately versioned ULMS WordPress/WooCommerce integration package plus versioned ULMS API contracts and server-side gateway adapters.
- Reuse the ULMS WordPress plugin's two product modes: standalone university features and integration gateway. Commerce must not become a hidden direct-database bridge.
- Store credentials server-side using WordPress protected options only as secret references where possible; resolve actual secrets through approved secret management. Never expose consumer secrets to browsers, logs, exports or source control.
- Use least-privilege WooCommerce REST API credentials, rotation/revocation, TLS, request signing where supported, webhook signature verification and secret redaction.
- Enforce tenant and store ownership from trusted server context, not caller-supplied tenant IDs.
- Use idempotency keys, monotonic state transitions, transactional outbox/inbox records, bounded retries, replay protection and reconciliation.
- Validate schemas, amounts, currency, tax, stock and product mapping server-side. Use integer minor units and explicit ISO 4217 currency for financial amounts.
- Record metadata-only audit events with actor, tenant, store, action, outcome, correlation and reason; exclude payment credentials and unnecessary personal data.
- Apply rate limits, payload limits, timeout budgets, circuit breakers, retention policies and secure failure defaults.

## API and event contracts

Versioned contracts are required for store registration/health, catalogue import/export, product mapping, stock updates, customer identity linking, order intake, payment evidence, refund/dispute updates, reconciliation, webhook delivery and operational diagnostics. Every event must carry a stable event ID, schema version, issuer/store identity, tenant binding derived by trusted resolution, occurrence time and idempotency identity. Unknown versions and mismatched tenant/store bindings fail closed.

## User interfaces

1. WordPress store connection and setup wizard.
2. Product/service mapping and synchronization workspace.
3. Order and payment status/reconciliation workspace.
4. Webhook and failed-delivery operations console.
5. ULMS institutional integration administration and audit views.
6. Customer-facing checkout/account linking components with accessible states and clear privacy disclosures.

## Acceptance gates

- Unit and contract tests for all mapping, amount/currency, state-machine and event validation rules.
- MongoDB replica-set tests for transactional outbox/inbox, idempotency, concurrent updates, rollback and tenant isolation.
- WordPress integration tests across supported WordPress, WooCommerce and PHP versions.
- Provider sandbox tests for successful, failed, delayed, duplicate, replayed, refunded and disputed payment events.
- Browser E2E for setup, catalogue sync, checkout, verified payment, ledger reconciliation, refund and operational recovery.
- Security tests for credential exposure, webhook forgery/replay, authorization bypass, cross-tenant access, SSRF, unsafe deserialization and privilege escalation.
- Accessibility, performance, backup/recovery, observability and upgrade/rollback evidence.
- Explicit supported-version matrix, operator runbooks, migration/upgrade guide and troubleshooting documentation.

## Explicit non-goals and safeguards

- No direct WordPress-to-ULMS database access.
- No trust in browser redirects, client totals or unverified order status as payment confirmation.
- No automatic student-account creation or identity merge based solely on email.
- No bypass of ULMS billing, ledger, refund approval or institutional authorization.
- No production credentials, live payment processing or paid provider activation without separately authorized setup.

## Existing module ownership

This capability does not add a new module ID or alter the 91-module catalogue. Delivery is allocated to existing modules: INT-001 provider adapter framework; INT-002 webhook intake and verification; INT-003 durable events/outbox; INT-004 payment orchestration; INT-005 hosting and infrastructure orchestration where deployment concerns apply; FIN-002 student billing and ledger; FIN-003 payment processing; IAM-001 authentication/session lifecycle; IAM-003 RBAC; IAM-004 ABAC; PLT-001 tenant isolation; PLT-003 secret/configuration registry; COM-003 notification delivery. Cross-module acceptance must be recorded against those owning module IDs.

## Completion definition

This vertical slice is accepted only when the supported store/provider matrix is implemented, all required WordPress and ULMS workflows are operational, financial reconciliation is proven against the authoritative ULMS ledger, security and tenant-isolation gates pass, and the documented browser/replica-set/provider acceptance suite passes. A connector scaffold, product mapping screen, test-mode checkout or green CI alone is insufficient.
