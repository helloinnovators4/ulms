import { describe, expect, it } from "vitest";
import { MODULE_CATALOG } from "./module-catalog-data";
import { getModuleWorkspaceId } from "./ModuleCatalogWorkspace";
import { workspaceGroups } from "./WorkspaceNavigation";

describe("module catalogue route integrity", () => {
  it("maps all 91 modules to a workspace registered by the authenticated application navigation", () => {
    expect(MODULE_CATALOG).toHaveLength(91);
    expect(new Set(MODULE_CATALOG.map(module => module.workstream)).size).toBe(16);
    const registeredWorkspaces = new Set(
      workspaceGroups.flatMap(group => group.items.map(item => item.id))
    );
    for (const module of MODULE_CATALOG) {
      const workspace = getModuleWorkspaceId(module.workstream, module.id);
      expect(workspace, module.id + " must resolve to a workspace").toBeDefined();
      expect(registeredWorkspaces.has(workspace!), module.id + " resolves to unregistered workspace " + workspace).toBe(true);
    }
  });
});
