# Phase 97 — Bounded Tenant-Scoped Cursor Materialization

**Status:** implementation committed to the review branch; exact-head CI and merge are pending.

## Finding

The Phase 90 tenant-scoped cursor facade removed the native cursor's public `filter()` method, protecting the tenant predicate from caller replacement. However, the facade exposed `toArray()` without requiring a caller-supplied limit. A future tenant-facing repository method could therefore materialize an arbitrarily large tenant result set simply by omitting `.limit(...)`. The current Gradebook list endpoint explicitly requests 200 rows, but the generic repository boundary did not enforce that discipline.

## Change

- Tenant-scoped cursor materialization now applies a default limit of 200 when no explicit limit is supplied.
- Explicit cursor limits must be integers from 1 through 500; zero, negative, fractional, non-finite and excessive values fail before the native cursor is materialized.
- Existing bounded call sites retain their selected page sizes, including the 201-row look-ahead used by a 200-row page.
- The native cursor remains in an ECMAScript private field; no native filter or raw cursor access is exposed.

## Regression coverage

Tests cover the default limit, preservation of explicit bounded limits, rejection of invalid/excessive limits, and existing tenant predicate, insert stamping, immutable ownership, cursor privacy and write scoping behavior.

## Scope and remaining acceptance

This closes unbounded `toArray()` materialization through the tenant-scoped cursor facade. It does not impose bounds on privileged raw database-layer operations, count queries, aggregations or other storage systems; those require their own reviewed limits and authorization. It is cross-cutting persistence hardening, not a functional module completion. The canonical functional-module register remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)** until functional module acceptance evidence changes.
