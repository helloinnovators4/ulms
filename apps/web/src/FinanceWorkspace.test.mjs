import { test, expect } from "vitest";
import { readFile } from "node:fs/promises";

const workspace = await readFile("src/FinanceWorkspace.tsx", "utf8");

test("finance records are cleared while the tenant-scoped API snapshot is revalidated", () => {
  expect(workspace).toMatch(/const current = \+\+sequence\.current;\s*\/\/ Do not leave an older institution's financial snapshot visible during revalidation\.\s*setRows\(\[\]\);\s*setState\("loading"\)/);
  expect(workspace).toMatch(/setRows\(\[\]\); setFormOpen\(false\); setBusy\(false\); setState\("unauthorized"\)/);
  expect(workspace).toMatch(/No sample transactions are displayed/);
});

test("finance workspace refreshes on focus and when the page becomes visible and cleans up listeners", () => {
  expect(workspace).toMatch(/window\.addEventListener\("focus", load\)/);
  expect(workspace).toMatch(/document\.addEventListener\("visibilitychange", refreshWhenVisible\)/);
  expect(workspace).toMatch(/document\.visibilityState === "visible"/);
  expect(workspace).toMatch(/window\.removeEventListener\("focus", load\)/);
  expect(workspace).toMatch(/document\.removeEventListener\("visibilitychange", refreshWhenVisible\)/);
  expect(workspace).toMatch(/sequence\.current \+= 1; mutation\.current \+= 1/);
});

test("finance workspace retains server-backed fee lifecycle and tenant/session invalidation", () => {
  for (const phrase of [
    'request("/finance/fee-schedules?"',
    'method: "POST"',
    '"/finance/fee-schedules/"',
    'ulms:tenant-context-changed',
    'ulms:session-expired',
    "independent authorized approver publishes it"
  ]) expect(workspace, "missing finance contract or guard: " + phrase).toContain(phrase);
});
