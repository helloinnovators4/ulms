

### MAC credential broker CI verification correction — 2026-12-28

Follow-up exact-head workflow lookup for development repository PR #1079 commit `88fa8268f07a2520ef95a3130b79d0af89afbded` confirms all five required automated check categories completed successfully: ULMS continuous integration, CodeQL, ULMS API container image, repository governance and dependency review. This supersedes the earlier in-progress/no-runs wording above. PR #1079 remains draft and stacked; mergeability and live secret-manager/tenant acceptance remain unresolved. No module completion is claimed.

For development PR #1075, exact-head lookups for both `pull_request` and `push` events at `7d08cde4579f41d816d2993736e92b71d351029e` returned no workflow runs. The topology hardening remains unverified; do not infer test success from the committed regression tests. Provider execution remains disabled.


### FIN-006 fractional UTC timestamp correction — 2026-12-28

A defect was found in the development repository's draft refund/approval policy's UTC instant validator: its regular expression accepted one-to-three fractional-second digits, but the round-trip comparison rejected valid one- and two-digit fractions because JavaScript `Date#toISOString()` always emits three digits. Fixed in development branch `feature/fin-006-refund-adjustment-policy`:

- Source commit `e3ea8bd2281ff444fd722ba0ca56c84444a0ebf0`, `services/api/src/finance/refund-adjustment-policy.ts`: normalize accepted fractional seconds to three digits before canonical round-trip comparison. Calendar-invalid dates remain rejected; request output remains canonical ISO UTC.
- Regression-test commit / current branch head `8163934a67e6974e8a4849a9af60860ef11cce73`, `services/api/test/refund-adjustment-policy.test.cjs`: covers one-, two- and three-digit fractions for both refund request and approval timestamps.

Verification: push workflows were queued/pending at this checkpoint (ULMS CI, CodeQL, repository governance); no test or CI pass is claimed yet. Development PR #740 remains draft and unmerged; the fix does not implement refund persistence, atomic balance reservation, approval authorization, ledger reversal or payout.
