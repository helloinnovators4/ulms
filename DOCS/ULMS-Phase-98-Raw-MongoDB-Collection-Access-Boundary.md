# Phase 98 — Raw MongoDB Collection Access Boundary

**Status:** implementation committed to the review branch; exact-head CI and merge are pending.  
**Branch:** `security/phase-98-raw-collection-access-boundary`

## Finding

The MongoDB driver-loading boundary prevents application modules outside the database layer from importing or dynamically loading raw driver symbols. That import guard does not independently prevent a module from receiving a database-like object through another path and invoking a `collection()` accessor. The persistence boundary therefore needs a separate source-level call-site invariant.

## Change

- Adds an AST-based source regression test that scans production TypeScript under `apps/api/src`.
- Direct property-call and literal bracket-call forms of `collection()` are rejected outside `apps/api/src/database/`.
- Database-layer operations and schema migrations remain explicitly inside the approved boundary.
- The check ignores test files and non-invoked property references; it does not prohibit ordinary tenant repository methods.

## Regression coverage

Fixtures cover property access, generic calls, literal bracket notation, nested literal bracket notation, and non-invoked or unrelated properties. The repository-wide assertion checks every production TypeScript file under the API source root.

## Scope and limitations

This is a static source guard. It does not detect computed property names, reflective access, aliased methods, runtime JavaScript outside the scanned TypeScript tree, or dynamic code generation. It does not prove that every database-layer method applies the correct tenant predicate, that every async execution path carries trusted context, or that deployed MongoDB roles are least-privileged. The approved database layer remains a privileged security boundary and requires method-level review and live role verification.

This is cross-cutting persistence hardening, not a functional module completion. Canonical functional-module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)** pending module-level acceptance evidence.
