# Phase 97 — Bounded Tenant-Scoped Cursor Materialization

**Status: VERIFIED / MERGED.**  
**PR:** [#251](https://github.com/helloinnovators4/ulms/pull/251)  
**Merge commit:** `11bfcd7d9b45b2cf549a220b9b8655546f13359a`

## Finding

The Phase 90 tenant-scoped cursor facade removed the native cursor's public `filter()` method, protecting the tenant predicate from caller replacement. However, the facade exposed `toArray()` without requiring a caller-supplied limit. A future tenant-facing repository method could therefore materialize an arbitrarily large tenant result set simply by omitting `.limit(...)`.

## Change

- Tenant-scoped cursor materialization applies a default limit of 200 when no explicit limit is supplied.
- Explicit cursor limits must be integers from 1 through 500; zero, negative, fractional, non-finite and excessive values fail before the native cursor is materialized.
- Existing bounded call sites retain their selected page sizes, including the 201-row look-ahead used by a 200-row page.
- The native cursor remains in an ECMAScript private field; no native filter or raw cursor access is exposed.

## Regression coverage

Tests cover the default limit, preservation of explicit bounded limits, rejection of invalid/excessive limits, and existing tenant predicate, insert stamping, immutable ownership, cursor privacy and write-scoping behavior.

## Verification

- Exact-head PR checks passed, including standard ULMS CI and the three-member MongoDB replica-set integration job, CodeQL, dependency audit and repository governance.
- Post-merge main checks passed: ULMS CI [48627368551](https://github.com/helloinnovators4/ulms/actions/runs/48627368551), CodeQL [48627368588](https://github.com/helloinnovators4/ulms/actions/runs/48627368588), repository governance [48627368505](https://github.com/helloinnovators4/ulms/actions/runs/48627368505), and dependency audit [48627368434](https://github.com/helloinnovators4/ulms/actions/runs/48627368434).

## Scope and remaining acceptance

This closes unbounded `toArray()` materialization through the tenant-scoped cursor facade. It does not impose bounds on privileged raw database-layer operations, count queries, aggregations or other storage systems; those require their own reviewed limits and authorization. This is cross-cutting persistence hardening, not a functional module completion. Canonical functional-module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
