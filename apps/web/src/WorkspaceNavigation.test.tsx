import { describe, expect, it } from "vitest";
import { findWorkspace, workspaceGroups } from "./WorkspaceNavigation";

describe("ULMS workspace navigation catalogue", () => {
  const items = workspaceGroups.flatMap((group) => group.items);

  it("exposes all registered workspace destinations exactly once", () => {
    const ids = items.map((item) => item.id);
    expect(items).toHaveLength(41);
    expect(new Set(ids).size).toBe(items.length);
  });

  it("keeps every destination resolvable with complete navigation metadata", () => {
    for (const item of items) {
      expect(item.label.trim(), item.id + " label").not.toBe("");
      expect(item.code.trim(), item.id + " code").not.toBe("");
      expect(item.description.trim(), item.id + " description").not.toBe("");
      expect(["FOUNDATION ONLY", "NOT STARTED"]).toContain(item.status);
      expect(findWorkspace(item.id)).toBe(item);
    }
  });

  it("keeps workspace identifiers unique across groups", () => {
    const groups = new Map<string, string[]>();
    for (const group of workspaceGroups) {
      groups.set(group.label, group.items.map((item) => item.id));
    }
    const flattened = [...groups.values()].flat();
    expect(flattened).toEqual(items.map((item) => item.id));
  });
});
