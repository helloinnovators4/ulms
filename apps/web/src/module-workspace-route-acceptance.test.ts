import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MODULE_CATALOG } from "./module-catalog-data";
import { getModuleWorkspaceId } from "./ModuleCatalogWorkspace";
import { workspaceGroups } from "./WorkspaceNavigation";

const appSource = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
const aiSource = readFileSync(new URL("./AIEducationProductsWorkspace.tsx", import.meta.url), "utf8");
const navigationIds = new Set(workspaceGroups.flatMap(group => group.items.map(item => item.id)));

describe("whole-ecosystem module route acceptance", () => {
  it("keeps all 91 canonical modules mapped to reachable navigation destinations", () => {
    expect(MODULE_CATALOG).toHaveLength(91);
    expect(new Set(MODULE_CATALOG.map(module => module.id)).size).toBe(91);
    const uncovered = MODULE_CATALOG.flatMap(module => {
      const workspace = getModuleWorkspaceId(module.workstream, module.id);
      if (!workspace) return [{ id: module.id, reason: "no workspace mapping" }];
      if (!navigationIds.has(workspace)) return [{ id: module.id, workspace, reason: "workspace missing from navigation" }];
      return [];
    });
    expect(uncovered).toEqual([]);
  });

  it("keeps the application route resolver and explicit workspace fallback", () => {
    expect(appSource).toContain("workspaceGroups.flatMap");
    expect(appSource).toContain("default: activeWorkspace = <PlannedWorkspace item={findWorkspace(workspace)} />");
    for (const workspace of navigationIds) {
      expect(appSource.includes("case '" + workspace + "'") || appSource.includes("case '" + workspace + "':"))
        .toBe(true);
    }
  });

  it("preserves all ten approved ULMS AI specialist product identifiers", () => {
    for (const id of ["lecturer", "curriculum", "assessment", "admissions", "matching", "essay", "career", "support", "research", "institutional"]) {
      expect(aiSource).toContain('id: "' + id + '"');
    }
    expect(aiSource).toContain("Autonomous ULMS Lecturer");
    expect(aiSource).toContain("AI Institutional Intelligence");
  });
});
