import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const workspace = readFileSync(resolve(process.cwd(), "src/AIEducationProductsWorkspace.tsx"), "utf8");
const backend = readFileSync(resolve(process.cwd(), "../api/src/ai/agent-product-profiles.ts"), "utf8");

test("AI product discovery reports the server-side provider configuration state", () => {
  assert.match(workspace, /request<unknown>\("\/agent\/status"\)/);
  assert.match(workspace, /isProviderStatus\(result\)/);
  assert.match(workspace, /AI provider configuration/);
  assert.match(workspace, /Checking server configuration/);
  assert.match(workspace, /Not configured · AI execution is unavailable/);
  assert.match(workspace, /Status unavailable:/);
  assert.match(workspace, /does not verify provider reachability, worker health, product connectors or production readiness/);
  assert.match(workspace, /window\.setInterval\(refresh, 15000\)/);
  assert.match(workspace, /window\.clearInterval\(timer\)/);
});

test("frontend product IDs remain aligned with server-enforced AI product profiles", () => {
  for (const id of ["lecturer", "curriculum", "assessment", "admissions", "matching", "essay", "career", "support", "research", "institutional"]) {
    assert.match(workspace, new RegExp('id: "' + id + '"'));
    assert.match(backend, new RegExp('id: "' + id + '"'));
  }
  assert.match(backend, /AGENT_PRODUCT_PROFILE_IDS = \[/);
  assert.match(backend, /export function getAgentProductProfile/);
});
