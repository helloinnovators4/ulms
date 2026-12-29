import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("student course registration search is labelled, clearable and announces verified result counts", async () => {
  const workspace = await readFile(new URL("./StudentCourseRegistrationWorkspace.tsx", import.meta.url), "utf8");
  assert.ok(workspace.includes('aria-label="Find a course offering" type="search"'));
  assert.ok(workspace.includes('{query && <button type="button" className="btn secondary" onClick={() => setQuery("")}>Clear search</button>}'));
  assert.ok(workspace.includes('role="status" aria-live="polite">'));
  assert.ok(workspace.includes("Showing ${visibleOfferings.length} of ${offerings.length} eligible course offering(s)"));
  assert.ok(workspace.includes("Showing ${visibleHistory.length} of ${enrollments.length} enrolment record(s)"));
});
