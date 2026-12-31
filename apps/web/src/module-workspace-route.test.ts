import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODULE_CATALOG } from "./module-catalog-data";
import { getModuleWorkspaceRoute } from "./module-workspace-route.mjs";

describe("module catalogue route integrity", () => {
  it("maps all 91 modules to views declared by the authenticated application shell", () => {
    expect(MODULE_CATALOG).toHaveLength(91);
    const app = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");
    const declaration = app.match(/type View = ([^;]+);/);
    expect(declaration, "Application View union must be present").not.toBeNull();
    const supportedViews = new Set(
      declaration![1].split("|").map(value => value.trim().replace(/^"|"$/g, ""))
    );
    for (const module of MODULE_CATALOG) {
      const route = getModuleWorkspaceRoute(module.workstream, module.id);
      expect(typeof route, module.id + " must resolve to a workspace").toBe("string");
      expect(supportedViews.has(route!), module.id + " resolves to undeclared application view " + route).toBe(true);
    }
  });
});
