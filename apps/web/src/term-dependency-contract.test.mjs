import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "vitest";
import assert from "node:assert/strict";
import { isTermDependencyList, isTermDependencyMutationResult, isTermDependencyReleaseResult, hasDuplicateTermDependencyIds } from "./term-dependency-contract.mjs";
const item = {
  _id: "d1", calendarId: "c1", termCode: "T1", dependencyType: "course-offering",
  dependencyId: "offering-1", status: "active", createdBy: "actor",
  createdAt: "2026-01-01T00:00:00.000Z"
};
test("validates dependency list identity, lifecycle and tenant-bound parent context", () => {
  assert.equal(isTermDependencyList([item], "c1", "T1"), true);
  assert.equal(isTermDependencyList([item], "c2", "T1"), false);
  assert.equal(isTermDependencyList([{ ...item, status: "unknown" }], "c1", "T1"), false);
  assert.equal(isTermDependencyList([{ ...item, dependencyType: "untrusted" }], "c1", "T1"), false);
});
test("validates released audit metadata and rejects duplicate identifiers", () => {
  assert.equal(isTermDependencyList([{ ...item, status: "released", releasedBy: "actor", releasedAt: "2026-01-02T00:00:00.000Z" }], "c1", "T1"), true);
  assert.equal(isTermDependencyList([{ ...item, status: "released" }], "c1", "T1"), false);
  assert.equal(isTermDependencyList([item, item], "c1", "T1"), false);
  assert.equal(hasDuplicateTermDependencyIds(new Set(["d1"]), [{ ...item, _id: "d2" }]), false);
  assert.equal(hasDuplicateTermDependencyIds(new Set(["d1"]), [item]), true);
});
test("dependency registration response must match parent term, dependency identity and active state", () => {
  assert.equal(isTermDependencyMutationResult(item, "c1", "T1", { dependencyType: "course-offering", dependencyId: "offering-1", status: "active" }), true);
  assert.equal(isTermDependencyMutationResult(item, "c2", "T1", { status: "active" }), false);
  assert.equal(isTermDependencyMutationResult(item, "c1", "T2", { status: "active" }), false);
  assert.equal(isTermDependencyMutationResult(item, "c1", "T1", { dependencyId: "other" }), false);
  assert.equal(isTermDependencyMutationResult({ ...item, status: "released" }, "c1", "T1", { status: "active" }), false);
});
test("dependency release response confirms exact dependency identifier and released state", () => {
  assert.equal(isTermDependencyReleaseResult({ dependencyId: "d1", status: "released" }, "d1"), true);
  assert.equal(isTermDependencyReleaseResult({ dependencyId: "d2", status: "released" }, "d1"), false);
  assert.equal(isTermDependencyReleaseResult({ dependencyId: "d1", status: "active" }, "d1"), false);
  assert.equal(isTermDependencyReleaseResult({ dependencyId: "d1", status: "released", extra: true }, "d1"), false);
  assert.equal(isTermDependencyReleaseResult(null, "d1"), false);
});
test("rejects loose timestamps, blank identifiers and invalid audit actors", () => {
  for (const createdAt of ["yesterday", "2026-01-01", "2026-01-01T00:00:00Z", ""]) {
    assert.equal(isTermDependencyList([{ ...item, createdAt }], "c1", "T1"), false, createdAt);
  }
  assert.equal(isTermDependencyList([{ ...item, createdBy: "  " }], "c1", "T1"), false);
  assert.equal(isTermDependencyList([{ ...item, dependencyId: "  " }], "c1", "T1"), false);
  assert.equal(isTermDependencyList([{ ...item, _id: " " }], "c1", "T1"), false);
  assert.equal(isTermDependencyList([{ ...item, dependencyId: "x".repeat(129) }], "c1", "T1"), false);
  assert.equal(isTermDependencyList([{ ...item, _id: "x".repeat(129) }], "c1", "T1"), false);
});
test("released dependency metadata requires canonical timestamps and a nonblank actor", () => {
  assert.equal(isTermDependencyList([{ ...item, status: "released", releasedBy: "actor", releasedAt: "2026-01-02T00:00:00.000Z" }], "c1", "T1"), true);
  assert.equal(isTermDependencyList([{ ...item, status: "released", releasedBy: " ", releasedAt: "2026-01-02T00:00:00.000Z" }], "c1", "T1"), false);
  assert.equal(isTermDependencyList([{ ...item, status: "released", releasedBy: "actor", releasedAt: "yesterday" }], "c1", "T1"), false);
});
test("dependency identifier boundary matches the API's 128-character limit", () => {
  assert.equal(isTermDependencyList([{ ...item, dependencyId: "x".repeat(128) }], "c1", "T1"), true);
  assert.equal(isTermDependencyList([{ ...item, dependencyId: "x".repeat(129) }], "c1", "T1"), false);
});
test("dependency workspace input and HTML length match the 128-character API limit", async () => {
  const source = await readFile(resolve(process.cwd(), "src/AcademicTermDependenciesWorkspace.tsx"), "utf8");
  assert.match(source, /id\.length > 128\).*1–128 characters/);
  assert.match(source, /maxLength=\{128\} value=\{dependencyId\}/);
});

test("manual dependency UI offers only the verified gradebook-assessment adapter", async () => {
  const source = await readFile(resolve(process.cwd(), "src/AcademicTermDependenciesWorkspace.tsx"), "utf8");
  const options = source.match(/const dependencyTypes:[\s\S]*?\];/);
  assert.ok(options, "dependency options are declared");
  assert.match(options[0], /value: "assessment"/);
  assert.match(source, /useState<AcademicTermDependencyType>\("assessment"\)/);
  assert.doesNotMatch(options[0], /value: "(?:timetable|course-offering|enrolment|attendance|finance)"/);
  assert.match(source, /Course offerings and enrolments are registered automatically/);
});
