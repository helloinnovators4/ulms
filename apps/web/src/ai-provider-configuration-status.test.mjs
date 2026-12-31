import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const workspace = readFileSync(resolve(process.cwd(), "src/AIEducationProductsWorkspace.tsx"), "utf8");
const backend = readFileSync(resolve(process.cwd(), "../api/src/ai/agent-product-profiles.ts"), "utf8");

describe("AI product provider configuration visibility", () => {
  it("reports the server-side provider configuration state", () => {
    expect(workspace).toMatch(/request<unknown>\("\/agent\/status"\)/);
    expect(workspace).toMatch(/isProviderStatus\(result\)/);
    expect(workspace).toMatch(/AI provider configuration/);
    expect(workspace).toMatch(/Checking server configuration/);
    expect(workspace).toMatch(/Not configured · AI execution is unavailable/);
    expect(workspace).toMatch(/Status unavailable:/);
    expect(workspace).toMatch(/does not verify provider reachability, worker health, product connectors or production readiness/);
    expect(workspace).toMatch(/window\.setInterval\(refresh, 15000\)/);
    expect(workspace).toMatch(/window\.clearInterval\(timer\)/);
  });

  it("keeps frontend product IDs aligned with server-enforced AI product profiles", () => {
    for (const id of ["lecturer", "curriculum", "assessment", "admissions", "matching", "essay", "career", "support", "research", "institutional"]) {
      expect(workspace).toMatch(new RegExp('id: "' + id + '"'));
      expect(backend).toMatch(new RegExp('id: "' + id + '"'));
    }
    expect(backend).toMatch(/AGENT_PRODUCT_PROFILE_IDS = \[/);
    expect(backend).toMatch(/export function getAgentProductProfile/);
  });
});
