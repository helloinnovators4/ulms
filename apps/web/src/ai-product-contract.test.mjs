import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const ui = await readFile(new URL("./AIEducationProductsWorkspace.tsx", import.meta.url), "utf8");
const api = await readFile(new URL("../../api/src/ai/agent-product-profiles.ts", import.meta.url), "utf8");

function identityMap(source, pattern) {
  const values = new Map();
  for (const match of source.matchAll(pattern)) values.set(match[1], match[2]);
  return values;
}

test("all ten approved AI product identities match between frontend and backend", () => {
  const frontend = identityMap(ui, /id:\\s*"([^"]+)"\\s*,\\s*name:\\s*"([^"]+)"/g);
  const backend = identityMap(api, /id:\\s*"([^"]+)"\\s*,\\s*title:\\s*"([^"]+)"/g);
  const expected = [
    "lecturer", "curriculum", "assessment", "admissions", "matching",
    "essay", "career", "support", "research", "institutional"
  ];
  assert.deepEqual([...frontend.keys()].sort(), [...expected].sort());
  assert.deepEqual([...backend.keys()].sort(), [...expected].sort());
  assert.deepEqual([...frontend.entries()].sort(), [...backend.entries()].sort());
});

test("Autonomous ULMS Lecturer remains the canonical first AI product", () => {
  assert.match(ui, /id:\\s*"lecturer",\\s*name:\\s*"Autonomous ULMS Lecturer"/);
  assert.match(api, /id:\\s*"lecturer",\\s*title:\\s*"Autonomous ULMS Lecturer"/);
});
