import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("active enrolment register search is labelled, clearable and announces filtered results", async () => {
  const workspace = await readFile(new URL("./EnrollmentWorkspace.tsx", import.meta.url), "utf8");
  assert.ok(workspace.includes('aria-label="Search active enrolments" type="search"'));
  assert.ok(workspace.includes('{search && <button type="button" className="btn secondary" onClick={() => setSearch("")}>Clear search</button>}'));
  assert.ok(workspace.includes('role="status" aria-live="polite">'));
  assert.ok(workspace.includes('Showing ${visible.length} of ${enrollments.length} active record(s) for ${selectedOffering.code}'));
});
