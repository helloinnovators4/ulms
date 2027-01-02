import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ui = readFileSync(resolve(process.cwd(), "src", "AIEducationProductsWorkspace.tsx"), "utf8");
const api = readFileSync(resolve(process.cwd(), "../api/src/ai/agent-product-profiles.ts"), "utf8");

function identities(source, labelKey) {
  const values = new Map();
  const pattern = new RegExp('id:\\s*"([^"]+)"\\s*,\\s*' + labelKey + ':\\s*"([^"]+)"', "g");
  for (const match of source.matchAll(pattern)) values.set(match[1], match[2]);
  return values;
}

describe("AI frontend/backend product contract", () => {
  it("keeps all ten approved AI product identities aligned", () => {
    const frontend = identities(ui, "name");
    const backend = identities(api, "title");
    const expected = [
      "lecturer", "curriculum", "assessment", "admissions", "matching",
      "essay", "career", "support", "research", "institutional"
    ];
    expect([...frontend.keys()].sort()).toEqual([...expected].sort());
    expect([...backend.keys()].sort()).toEqual([...expected].sort());
    expect([...frontend.entries()].sort()).toEqual([...backend.entries()].sort());
  });

  it("retains Autonomous ULMS Lecturer as the canonical lecturer identity", () => {
    expect(identities(ui, "name").get("lecturer")).toBe("Autonomous ULMS Lecturer");
    expect(identities(api, "title").get("lecturer")).toBe("Autonomous ULMS Lecturer");
  });
});
