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

  it("preserves the last verified administrator queue after a refresh failure", () => {
    expect(workspace).toContain('const [approvalQueueStale, setApprovalQueueStale] = useState(false);');
    expect(workspace).toContain("setApprovalQueueStale(true)");
    expect(workspace).toContain("Previously loaded results are retained; refresh before taking action.");
    expect(workspace).toContain("approvalBusyId !== null || approvalQueueStale");
    expect(workspace).not.toContain("setApprovals([]);");
    expect(workspace).toContain("!approvalAccessError && <p className=\"muted\">No pending approvals");
  });
  it("exposes a live character count for the message composer limit", () => {
    expect(workspace).toContain('id="agent-message-count" aria-live="polite"');
    expect(workspace).toContain("draft.length.toLocaleString()} / 16,000 characters");
    expect(workspace).toContain("maxLength={16000}");
  });
});
