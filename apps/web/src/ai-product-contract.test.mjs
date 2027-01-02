import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ui = readFileSync("src/AIEducationProductsWorkspace.tsx", "utf8");
const api = readFileSync("../../api/src/ai/agent-product-profiles.ts", "utf8");

function identities(source, labelKey) {
  const values = new Map();
  const pattern = new RegExp('id:\\s*"([^"]+)"\\s*,\\s*' + labelKey + ':\\s*"([^"]+)"', "g");
  for (const match of source.matchAll(pattern)) values.set(match[1], match[2]);
  return values;
}

test("all ten approved AI product identities match between frontend and backend", () => {
  const frontend = identities(ui, "name");
  const backend = identities(api, "title");
  const expected = [
    "lecturer", "curriculum", "assessment", "admissions", "matching",
    "essay", "career", "support", "research", "institutional"
  ];
  assert.deepEqual([...frontend.keys()].sort(), [...expected].sort());
  assert.deepEqual([...backend.keys()].sort(), [...expected].sort());
  assert.deepEqual([...frontend.entries()].sort(), [...backend.entries()].sort());
});

test("Autonomous ULMS Lecturer remains the canonical lecturer identity", () => {
  assert.equal(identities(ui, "name").get("lecturer"), "Autonomous ULMS Lecturer");
  assert.equal(identities(api, "title").get("lecturer"), "Autonomous ULMS Lecturer");
});
