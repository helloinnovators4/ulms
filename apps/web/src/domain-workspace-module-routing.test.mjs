import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { getModuleWorkspaceRoute } from "./module-workspace-route.mjs";

const source = await readFile(resolve(process.cwd(), "src", "DomainWorkspace.tsx"), "utf8");

test("domain module detail routes use the selected module ID", () => {
  assert.match(source, /getModuleWorkspaceRoute\(selected\.workstream, selected\.id\)/);
  assert.match(source, /const route = getModuleWorkspaceRoute\(selected\.workstream, selected\.id\)/);
  assert.match(source, /Open \{selected\.name\} workspace/);
});

test("domain module selections preserve dedicated destinations", () => {
  assert.equal(getModuleWorkspaceRoute("Academic administration", "ACA-008"), "timetable");
  assert.equal(getModuleWorkspaceRoute("Master Admin Console", "MAC-003"), "policies");
  assert.equal(getModuleWorkspaceRoute("Integration and orchestration", "INT-005"), "hosting");
});
