import { describe, expect, it } from "@jest/globals";
import { BadRequestException } from "@nestjs/common";
import { authorizeSecurityPolicyChange } from "./mac-security-policy-administration-policy";

const digest = "a".repeat(64);
const context = (actorId: string, permission: string, grantId: string, mfa = "2026-12-22T09:59:00.000Z") => ({
  actorId, scope: "platform", permission, grantId, sessionId: "session-" + actorId,
  mfaAssurance: "phishing-resistant", mfaVerifiedAt: mfa
});
const command = () => ({
  commandId: "command-001", policyId: "policy-rbac-001", policyType: "rbac",
  targetScope: "tenant", targetTenantId: "tenant-a", action: "create",
  expectedVersion: 0, revision: 1, previousDigest: null, payloadDigest: digest,
  impact: "restrictive", reason: "Restrict access to protected academic record actions",
  idempotencyKey: "security-key-0001", requestedAt: "2026-12-22T10:00:00.000Z",
  expiresAt: "2026-12-22T10:10:00.000Z"
});
const approval = () => ({
  approvalId: "approval-001", decision: "approve", policyId: "policy-rbac-001",
  policyType: "rbac", targetScope: "tenant", targetTenantId: "tenant-a",
  action: "create", expectedVersion: 0, revision: 1, payloadDigest: digest,
  impact: "restrictive", approvedAt: "2026-12-22T10:02:00.000Z",
  approvalReason: "Reviewed least privilege and tenant boundary effects",
  approverContext: context("security-approver", "security.policy.approve", "grant-approver", "2026-12-22T10:01:00.000Z")
});

describe("MAC security policy input boundary", () => {
  it("creates an immutable tenant-scoped command from independent privileged evidence", () => {
    const result = authorizeSecurityPolicyChange(command(), context("requester", "security.policy.manage", "grant-requester"), [approval()]);
    expect(result.targetTenantId).toBe("tenant-a");
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.approvals)).toBe(true);
  });
  it("rejects accessors without invoking getters", () => {
    let calls = 0;
    const value = command();
    Object.defineProperty(value, "policyId", { enumerable: true, get() { calls += 1; return "policy-rbac-001"; } });
    expect(() => authorizeSecurityPolicyChange(value, context("requester", "security.policy.manage", "grant-requester"), [approval()])).toThrow(BadRequestException);
    expect(calls).toBe(0);
  });
  it("rejects revoked proxies and sparse approval arrays", () => {
    const revoked = Proxy.revocable(command(), {});
    revoked.revoke();
    expect(() => authorizeSecurityPolicyChange(revoked.proxy, context("requester", "security.policy.manage", "grant-requester"), [approval()])).toThrow(BadRequestException);
    const sparse = new Array(1);
    expect(() => authorizeSecurityPolicyChange(command(), context("requester", "security.policy.manage", "grant-requester"), sparse)).toThrow(BadRequestException);
  });
});
