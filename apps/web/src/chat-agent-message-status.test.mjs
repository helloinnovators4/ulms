import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const workspace = readFileSync("src/ChatAgentWorkspace.tsx", "utf8");

describe("AI agent message execution status", () => {
  it("reports completion only when the persisted message is completed", () => {
    expect(workspace).toContain('result.status === "completed"');
    expect(workspace).toContain("has been processed by the configured ULMS AI provider");
    expect(workspace).toContain('result.status === "failed"');
    expect(workspace).toContain('result.status === "cancelled"');
    expect(workspace).toContain("Your message is saved. Waiting for the configured agent worker to process it.");
    expect(workspace).not.toContain("Your message is saved and the configured ULMS AI provider has processed the request.");
  });
});


describe("AI provider status wording", () => {
  it("does not imply provider reachability from configuration and circuit metadata", () => {
    expect(workspace).toContain("Provider configuration:");
    expect(workspace).toContain("provider reachability not verified");
    expect(workspace).not.toContain('"available" : "checking"');
  });
});
