import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const workspace = readFileSync("src/ChatAgentWorkspace.tsx", "utf8");

describe("AI Agent approval status visibility", () => {
  it("keeps refresh failures distinct from an empty approval history", () => {
    expect(workspace).toContain('const [myApprovalError, setMyApprovalError] = useState("");');
    expect(workspace).toMatch(/setMyApprovalError\\(reason instanceof Error \\? reason\\.message : "Unable to refresh your approval requests\\." /);
    expect(workspace).toContain("Previously loaded results are retained");
    expect(workspace).toMatch(/myApprovals\\.length === 0 && !myApprovalError/);
    expect(workspace).toMatch(/myApprovalLoading[\\s\\S]*Loading your approval requests/);
    expect(workspace).toMatch(/approvalQueueLoading[\\s\\S]*Loading pending approvals/);
    expect(workspace).toMatch(/finally\\(\\(\\) => \\{ if \\(current\\) setApprovalQueueLoading\\(false\\); \\}\\)/);
    expect(workspace).not.toMatch(/loadMyApprovals\\(\\)\\.catch\\(\\(\\) => \\{ if \\(current\\) setMyApprovals\\(\\[\\]\\); \\}\\)/);
  });
});
