import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getModuleWorkspaceRoute } from "./module-workspace-route.mjs";

const source = readFileSync(resolve(process.cwd(), "src/DomainWorkspace.tsx"), "utf8");

describe("domain workspace module navigation", () => {
  it("passes the selected module ID to the canonical route resolver", () => {
    expect(source).toContain("getModuleWorkspaceRoute(selected.workstream, selected.id)");
    expect(source).toContain("const route = getModuleWorkspaceRoute(selected.workstream, selected.id)");
    expect(source).toContain("Open {selected.workstream} workspace");
  });

  it("preserves dedicated module destinations", () => {
    expect(getModuleWorkspaceRoute("Academic administration", "ACA-008")).toBe("timetable");
    expect(getModuleWorkspaceRoute("Master Admin Console", "MAC-003")).toBe("policies");
    expect(getModuleWorkspaceRoute("Integration and orchestration", "INT-005")).toBe("hosting");
  });
});
