import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const workspace = readFileSync("src/ChatAgentWorkspace.tsx", "utf8");

describe("AI Agent approval status visibility", () => {
  it("keeps refresh failures distinct from an empty approval history", () => {
    expect(workspace).toContain('const [myApprovalError, setMyApprovalError] = useState("");');
    expect(workspace).toContain("setMyApprovalError(reason instanceof Error ? reason.message");
    expect(workspace).toContain("Previously loaded results are retained.");
    expect(workspace).toContain("myApprovals.length === 0 && !myApprovalError");
    expect(workspace).toContain("Loading your approval requests");
    expect(workspace).toContain("Loading pending approvals");
    expect(workspace).toContain("setApprovalQueueLoading(false)");
    expect(workspace).not.toContain("loadMyApprovals().catch(() => { if (current) setMyApprovals([]); })");
  });
});
