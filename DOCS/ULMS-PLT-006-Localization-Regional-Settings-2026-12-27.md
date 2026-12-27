# PLT-006 — Localization and regional settings (original repository port)

**Status:** In progress — server policy foundation only.

- Validates BCP 47 locale, supported IANA time zone and runtime-supported ISO 4217 currency.
- Validates academic-year start month/day (including leap-day boundaries) and week-start convention.
- Rejects Proxy-backed, accessor, hidden, symbol-bearing and unsupported-prototype records before reading untrusted settings.
- Returns deeply immutable normalized settings.
- Browser formatting helpers live in apps/web/src/regional-settings.mjs; the tenant currency cannot be overridden through caller formatting options.

Acceptance still outstanding: tenant-scoped MongoDB persistence/versioning, authorized tenant settings API, audit/outbox, MAC administration, cross-domain adoption, migration and replica-set/browser acceptance. No tenant defaults are changed by this policy. Keep PLT-006 In progress.
