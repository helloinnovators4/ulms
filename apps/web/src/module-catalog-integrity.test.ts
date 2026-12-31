import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { getModuleWorkspaceId } from "./ModuleCatalogWorkspace";

const catalog = readFileSync("../../DOCS/ULMS-91-Module-Catalog.md", "utf8");
const rows = catalog.split("\n")
  .filter(line => /^\|\s*[A-Z]{3}-\d{3}\s*\|/.test(line))
  .map(line => line.split("|").slice(1, -1).map(cell => cell.trim()));
const ids = new Set(rows.map(row => row[0]));

describe("canonical 91-module catalog integrity", () => {
  it("retains all 91 atomic modules with unique identifiers", () => {
    expect(rows).toHaveLength(91);
    expect(ids.size).toBe(91);
    expect(rows.every(row => /^[A-Z]{3}-\d{3}$/.test(row[0]))).toBe(true);
  });

  it("keeps all 16 workstreams and their module rows represented", () => {
    expect(new Set(rows.map(row => row[1])).size).toBe(16);
    expect(rows.every(row => row[1] && row[2])).toBe(true);
  });

  it("resolves every declared module dependency", () => {
    const unresolved = rows.flatMap(row =>
      row[3].split(",").map(value => value.trim())
        .filter(value => value && value !== "—" && !ids.has(value))
        .map(value => `${row[0]} -> ${value}`)
    );
    expect(unresolved).toEqual([]);
  });

  it("requires explicit status and acceptance evidence for every module", () => {
    expect(rows.every(row => ["In progress", "Planned"].includes(row[4]))).toBe(true);
    expect(rows.every(row => typeof row[5] === "string" && row[5].trim().length > 0)).toBe(true);
  });

  it("matches the documented delivery totals without claiming unverified completion", () => {
    expect(rows.filter(row => row[4] === "In progress")).toHaveLength(91);
    expect(rows.filter(row => row[4] === "Planned")).toHaveLength(0);
    expect(rows.some(row => row[4] === "Complete" || row[4] === "Verified")).toBe(false);
  });

  it("keeps the complete module dependency graph acyclic", () => {
    const dependencies = new Map(rows.map(row => [
      row[0],
      row[3] === "—" || !row[3] ? [] : row[3].split(",").map(value => value.trim()),
    ]));
    const visiting = new Set<string>();
    const visited = new Set<string>();

    function visit(id: string, path: string[] = []): void {
      expect(visiting.has(id), `Dependency cycle detected: ${[...path, id].join(" -> ")}`).toBe(false);
      if (visited.has(id)) return;
      const moduleDependencies = dependencies.get(id);
      expect(moduleDependencies, `Unknown module in dependency graph: ${id}`).toBeDefined();
      visiting.add(id);
      for (const dependency of moduleDependencies ?? []) visit(dependency, [...path, id]);
      visiting.delete(id);
      visited.add(id);
    }

    for (const id of dependencies.keys()) visit(id);
    expect(visited.size).toBe(rows.length);
  });

  it("keeps the frontend traceability matrix synchronized with all 91 canonical modules", () => {
    const matrix = readFileSync("../../DOCS/91-Module-Frontend-Traceability-Matrix.md", "utf8");
    const table = matrix.split("## Module-to-route matrix")[1]?.split("## Evidence rules")[0] ?? "";
    const matrixRows = table.split("\n")
      .filter(line => /^\|\s*[A-Z]{3}-\d{3}\s*\|/.test(line))
      .map(line => line.split("|").slice(1, -1).map(cell => cell.trim()));
    expect(matrixRows).toHaveLength(91);
    expect(new Set(matrixRows.map(row => row[0])).size).toBe(91);
    const canonicalById = new Map(rows.map(row => [row[0], row]));
    for (const [id, name, workstream, status, route, dependencies, acceptance] of matrixRows) {
      const canonical = canonicalById.get(id);
      expect(canonical, "Unknown matrix module " + id).toBeDefined();
      expect(name).toBe(canonical?.[2]);
      expect(workstream).toBe(canonical?.[1]);
      expect(status).toBe(canonical?.[4]);
      expect(route.replace(/\x60/g, "")).toBe(getModuleWorkspaceId(workstream, id));
      expect(dependencies).toBe(canonical?.[3]);
      expect(acceptance).toMatch(/^Not verified(?:\s+—\s+.+)?$/);
    }
    expect(matrixRows.filter(row => row[3] === "In progress")).toHaveLength(91);
    expect(matrixRows.filter(row => row[3] === "Planned")).toHaveLength(0);
  });
  it("keeps the live-acceptance register synchronized with the actual workspace registry", () => {
    const register = readFileSync("../../DOCS/ULMS-91-Module-Live-Acceptance-Register.md", "utf8");
    const table = register.split("## Per-module traceability")[1]?.split("## Required acceptance evidence for every module")[0] ?? "";
    const liveRows = table.split("\\n")
      .filter(line => /^\\|\\s*[A-Z]{3}-\\d{3}\\s*\\|/.test(line))
      .map(line => line.split("|").slice(1, -1).map(cell => cell.trim()));
    expect(liveRows).toHaveLength(91);
    for (const [id, , workstream, route] of liveRows) {
      expect(route).toBe(getModuleWorkspaceId(workstream, id));
    }
  });

});