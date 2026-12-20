import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { workspaceGroups } from "./WorkspaceNavigation";

const component = readFileSync(new URL("./StudentPortalWorkspace.tsx", import.meta.url), "utf8");
const app = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
const destinationIds = [...component.matchAll(/\{ id: "([^"]+)", label:/g)].map(match => match[1]);

describe("student portal workspace navigation", () => {
  it("uses only registered workspace destinations", () => {
    const registered = new Set(workspaceGroups.flatMap(group => group.items.map(item => item.id)));
    expect(destinationIds).toHaveLength(10);
    expect(new Set(destinationIds).size).toBe(destinationIds.length);
    for (const id of destinationIds) expect(registered.has(id), "Unregistered student destination: " + id).toBe(true);
  });

  it("is registered in the application shell and navigation", () => {
    expect(app).toContain("case 'student-portal': activeWorkspace = <StudentPortalWorkspace");
    expect(app).toContain("import { StudentPortalWorkspace } from './StudentPortalWorkspace'");
    expect(workspaceGroups.flatMap(group => group.items).some(item => item.id === "student-portal")).toBe(true);
  });

  it("marks only existing student records and released results as partially connected", () => {
    const partialIds = [...component.matchAll(/\{ id: "([^"]+)", label: "[^"]+", detail: "[^"]+", readiness: "partial" \}/g)].map(match => match[1]);
    expect(partialIds.sort()).toEqual(["student-records", "student-results"]);
    expect(component).toContain("Planned · not yet operational");
    expect(component).toContain("do not imply an available backend workflow");
  });
});
