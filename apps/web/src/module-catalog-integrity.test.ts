import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const catalog = readFileSync(new URL("../../../DOCS/ULMS-91-Module-Catalog.md", import.meta.url), "utf8");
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
    expect(rows.filter(row => row[4] === "In progress")).toHaveLength(12);
    expect(rows.filter(row => row[4] === "Planned")).toHaveLength(79);
    expect(rows.some(row => row[4] === "Complete" || row[4] === "Verified")).toBe(false);
  });
});
