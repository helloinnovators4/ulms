import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workspace = await readFile(new URL("./ChatAgentWorkspace.tsx", import.meta.url), "utf8");

test("personal approval refresh failures remain visible and do not masquerade as an empty queue", () => {
  assert.ok(workspace.includes('const [myApprovalError, setMyApprovalError] = useState("");'));
  assert.match(workspace, /setMyApprovalError\(reason instanceof Error \? reason\.message : "Unable to refresh your approval requests\."/);
  assert.match(workspace, /Previously loaded results are retained/);
  assert.match(workspace, /myApprovals\.length === 0 && !myApprovalError/);
  assert.match(workspace, /myApprovalLoading[\s\S]*Loading your approval requests/);
  assert.match(workspace, /approvalQueueLoading[\s\S]*Loading pending approvals/);
  assert.match(workspace, /finally\(\(\) => \{ if \(current\) setApprovalQueueLoading\(false\); \}\)/);
  assert.doesNotMatch(workspace, /loadMyApprovals\(\)\.catch\(\(\) => \{ if \(current\) setMyApprovals\(\[\]\); \}\)/);
});
