import { test, expect } from "vitest";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { STUDENT_DESTINATIONS, getStudentDestinationNavigation } from "./student-portal-navigation.mjs";

test("student portal exposes each major learner service destination once", () => {
  const views = STUDENT_DESTINATIONS.map(item => item.view);
  expect(new Set(views).size).toBe(views.length);
  for (const required of ["learning", "assessment", "records", "timetableAttendance", "finance", "library", "communications", "studentServices"]) {
    expect(views).toContain(required);
  }
});

test("student portal readiness is explicit and never claims planned services are connected", () => {
  for (const item of STUDENT_DESTINATIONS) {
    expect(["partial", "planned"]).toContain(item.readiness);
    expect(item.label).toBeTruthy();
    expect(item.detail).toBeTruthy();
  }
  expect(STUDENT_DESTINATIONS.filter(item => item.readiness === "planned").map(item => item.view).sort())
    .toEqual(["communications", "finance", "library", "studentServices", "timetableAttendance"].sort());
});

test("every student workspace destination resolves to a registered application view", async () => {
  const navigation = await readFile(resolve(process.cwd(), "src/WorkspaceNavigation.tsx"), "utf8");
  const start = navigation.indexOf("export type WorkspaceId =");
  const end = navigation.indexOf(";", start);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  const declaration = navigation.slice(start, end);
  const registeredViews = new Set([...declaration.matchAll(/'([^']+)'/g)].map(match => match[1]));
  for (const destination of STUDENT_DESTINATIONS) {
    const navigation = getStudentDestinationNavigation(destination);
    expect(navigation).toBeTruthy();
    if (navigation.type === "workspace") expect(registeredViews.has(navigation.target)).toBe(true);
  }
});

test("assessment opens student learning and records anchors to the released-results section", async () => {
  const assessment = STUDENT_DESTINATIONS.find(item => item.view === "assessment");
  const records = STUDENT_DESTINATIONS.find(item => item.view === "records");
  expect(getStudentDestinationNavigation(assessment)).toEqual({ type: "workspace", target: "assessments" });
  expect(getStudentDestinationNavigation(records)).toEqual({ type: "anchor", target: "#student-released-results" });
  const results = await readFile(resolve(process.cwd(), "src/StudentReleasedResultsWorkspace.tsx"), "utf8");
  expect(results).toMatch(/id="student-released-results"/);
});

test("unknown, malformed and privileged destinations fail closed", () => {
  for (const destination of [null, undefined, [], {}, { view: 42 }, { view: "__proto__" }, { view: "constructor" },
    { view: "mac" }, { view: "macEnvironment" }, { view: "mad" }, { view: "platformOperations" },
    { view: "identityAccess" }, { view: "tenantLifecycle" }, { view: "developer" }, { view: "hosting" }]) {
    expect(getStudentDestinationNavigation(destination)).toBeNull();
  }
});

test("extra untrusted destination fields cannot override the registered route", () => {
  expect(getStudentDestinationNavigation({ view: "assessment", target: "mac", readiness: "partial" }))
    .toEqual({ type: "workspace", target: "assessments" });
});

test("navigation omits unresolved destinations rather than rendering a clickable fallback", async () => {
  const component = await readFile(resolve(process.cwd(), "src/StudentPortalNavigation.tsx"), "utf8");
  expect(component).toMatch(/if \(!navigation\) return null;/);
  expect(component).toMatch(/getStudentDestinationNavigation\(destination\)/);
  expect(component).toMatch(/onNavigate\(navigation\.target\)/);
  expect(component).toMatch(/href=\{navigation\.target\}/);
});
