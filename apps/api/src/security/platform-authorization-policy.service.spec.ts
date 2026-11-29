import { PlatformAuthorizationPolicyService } from './platform-authorization-policy.service';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService } from './platform-admin-approval.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

describe('PlatformAuthorizationPolicyService', () => {
  const now = new Date('2026-11-29T12:00:00.000Z');
  const identity = { actorId: 'mac-admin-1', acr: 'urn:ulms:admin:mfa', amr: ['pwd', 'otp'], auth_time: Math.floor(now.getTime() / 1000) - 10 };
  const policy = () => ({
    tenantId: 'tenant-a', id: 'course-read-v1', effect: 'ALLOW' as const, action: 'course.read',
    resourceType: 'course', roleIds: ['student'],
    conditions: { 'resource.attributes.visibility': { oneOf: ['tenant', 'public'] } },
    status: 'ACTIVE' as const, validFrom: new Date('2026-11-01T00:00:00.000Z'),
    validUntil: new Date('2027-01-01T00:00:00.000Z'),
  });
  const setup = () => {
    const database = { replaceTenantAuthorizationPolicyWithAudit: jest.fn().mockResolvedValue(undefined) };
    const authorization = { authorize: jest.fn().mockResolvedValue(true) };
    const approvals = { hasRecentMfa: jest.fn().mockReturnValue(true), request: jest.fn().mockResolvedValue('123e4567-e89b-42d3-a456-426614174000') };
    const audit = { createPlatformPolicyEvent: jest.fn().mockReturnValue({ action: 'platform.admin_action' }) };
    return {
      service: new PlatformAuthorizationPolicyService(
        database as unknown as MongoDatabaseService,
        authorization as unknown as PlatformAdminAuthorizationService,
        approvals as unknown as PlatformAdminApprovalService,
        audit as unknown as PlatformAuditEventService,
      ), database, authorization, approvals, audit,
    };
  };

  it('requests independent MAC approval for a bounded tenant policy change', async () => {
    const { service, approvals } = setup();
    await expect(service.requestChangeApproval({ requester: identity, policy: policy(), now })).resolves.toBe('123e4567-e89b-42d3-a456-426614174000');
    expect(approvals.request).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.policy.update', targetType: 'platform_policy',
      targetId: expect.stringMatching(/^[a-f0-9]{64}$/), now,
    }));
  });

  it('consumes target-bound approval before atomic persistence', async () => {
    const { service, database, authorization, audit } = setup();
    await expect(service.applyApprovedChange({ administrator: identity, policy: policy(), approvalId: '123e4567-e89b-42d3-a456-426614174000', now })).resolves.toBe(true);
    expect(authorization.authorize).toHaveBeenCalledWith(expect.objectContaining({
      actorId: identity.actorId, operation: 'platform.policy.update', targetType: 'platform_policy',
      targetId: expect.stringMatching(/^[a-f0-9]{64}$/), approvalId: '123e4567-e89b-42d3-a456-426614174000', now,
    }));
    expect(database.replaceTenantAuthorizationPolicyWithAudit).toHaveBeenCalled();
    expect(audit.createPlatformPolicyEvent).toHaveBeenCalled();
  });

  it('rejects malformed policy and stale MFA before persistence', async () => {
    const { service, approvals, database } = setup();
    await expect(service.requestChangeApproval({ requester: identity, policy: { ...policy(), roleIds: ['student', 'student'] }, now })).resolves.toBeNull();
    approvals.hasRecentMfa.mockReturnValue(false);
    await expect(service.applyApprovedChange({ administrator: identity, policy: policy(), approvalId: '123e4567-e89b-42d3-a456-426614174000', now })).resolves.toBe(false);
    expect(database.replaceTenantAuthorizationPolicyWithAudit).not.toHaveBeenCalled();
  });

  it('rejects prototype traversal and unsupported condition paths', async () => {
    const { service, approvals } = setup();
    const unsafe = { ...policy(), conditions: { 'resource.__proto__.admin': { equals: true } } };
    await expect(service.requestChangeApproval({ requester: identity, policy: unsafe, now })).resolves.toBeNull();
    expect(approvals.request).not.toHaveBeenCalled();
  });

  it('does not persist if approval consumption is denied', async () => {
    const { service, database, authorization } = setup();
    authorization.authorize.mockResolvedValue(false);
    await expect(service.applyApprovedChange({ administrator: identity, policy: policy(), approvalId: '123e4567-e89b-42d3-a456-426614174000', now })).resolves.toBe(false);
    expect(database.replaceTenantAuthorizationPolicyWithAudit).not.toHaveBeenCalled();
  });
});
