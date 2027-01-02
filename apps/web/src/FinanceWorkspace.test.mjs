import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workspace = await readFile(new URL("./FinanceWorkspace.tsx", import.meta.url), "utf8");

test("finance records are cleared while the tenant-scoped API snapshot is revalidated", () => {
  assert.match(workspace, /const current = \+\+sequence\.current;\s*\/\/ Do not leave an older institution's financial snapshot visible during revalidation\.\s*setRows\(\[\]\);\s*setState\("loading"\)/);
  assert.match(workspace, /setRows\(\[\]\); setFormOpen\(false\); setBusy\(false\); setState\("unauthorized"\)/);
  assert.match(workspace, /No sample transactions are displayed/);
});

test("finance workspace refreshes on focus and when the page becomes visible and cleans up listeners", () => {
  assert.match(workspace, /window\.addEventListener\("focus", load\)/);
  assert.match(workspace, /document\.addEventListener\("visibilitychange", refreshWhenVisible\)/);
  assert.match(workspace, /document\.visibilityState === "visible"/);
  assert.match(workspace, /window\.removeEventListener\("focus", load\)/);
  assert.match(workspace, /document\.removeEventListener\("visibilitychange", refreshWhenVisible\)/);
  assert.match(workspace, /sequence\.current \+= 1; mutation\.current \+= 1/);
});

test("finance workspace retains server-backed fee lifecycle and tenant/session invalidation", () => {
  for (const phrase of [
    'request("/finance/fee-schedules?"',
    'method: "POST"',
    '"/finance/fee-schedules/"',
    'ulms:tenant-context-changed',
    'ulms:session-expired',
    "independent authorized approver publishes it"
  ]) assert.ok(workspace.includes(phrase), "missing finance contract or guard: " + phrase);
});
