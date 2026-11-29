import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminApprovalService } from './platform-admin-approval.service';

describe('PlatformAdminApprovalService', () => {
  const old = {
    acr: process.env.OIDC_PLATFORM_ADMIN_ACR,
    age: process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS,
  };
  const database = {
    hasActivePlatformAdminGrant: jest.fn(),
    createPlatformAdminApprovalRequest: jest.fn(),
    decidePlatformAdminApproval: jest.fn(),
    getPlatformAdminApprovalScope: jest.fn(),
  };
  const auditEvents = { createPlatformApprovalEvent: jest.fn((input: unknown) => ({ auditEvent: input })) };
  const identity = (actorId: string) => ({
    actorId, acr: 'urn:ulms:admin:mfa', amr: ['pwd', 'otp'], auth_time: 1_795_943_000,
  });

  beforeEach(() => {
    process.env.OIDC_PLATFORM_ADMIN_ACR = 'urn:ulms:admin:mfa';
    process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS = '300';
    auditEvents.createPlatformApprovalEvent.mockClear();
    database.hasActivePlatformAdminGrant.mockReset().mockResolvedValue(true);
    database.createPlatformAdminApprovalRequest.mockReset().mockResolvedValue(undefined);
    database.decidePlatformAdminApproval.mockReset().mockResolvedValue(true);
    database.getPlatformAdminApprovalScope.mockReset().mockResolvedValue({ operation: 'platform.demo_data.enable', targetType: 'demo_dataset' });
  });
  afterAll(() => {
    if (old.acr === undefined) delete process.env.OIDC_PLATFORM_ADMIN_ACR;
    else process.env.OIDC_PLATFORM_ADMIN_ACR = old.acr;
    if (old.age === undefined) delete process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS;
    else process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS = old.age;
  });

  it('creates only bounded high-impact requests for a currently authorized requester with recent MFA', async () => {
    const service = new PlatformAdminApprovalService(database as unknown as MongoDatabaseService, auditEvents as never);
    const now = new Date('2026-11-29T10:00:00.000Z');
    const requester = { ...identity('requester-1'), auth_time: Math.floor(now.getTime() / 1000) - 30 };
    const approvalId = await service.request({
      requester, operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1', now,
    });
    expect(approvalId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(database.hasActivePlatformAdminGrant).toHaveBeenCalledWith(
      'requester-1', 'tenant.lifecycle.manage', now,
    );
    expect(auditEvents.createPlatformApprovalEvent).toHaveBeenCalledWith({
      verifiedActorId: 'requester-1', operation: 'platform.approval.request', approvalId, occurredAt: now,
    });
    expect(database.createPlatformAdminApprovalRequest).toHaveBeenCalledWith(expect.objectContaining({
      approvalId, requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', expiresAt: new Date(now.getTime() + 600_000),
      event: { auditEvent: { verifiedActorId: 'requester-1', operation: 'platform.approval.request', approvalId, occurredAt: now } },
    }));
  });

  it('denies stale MFA, low-impact actions, and missing requester grants', async () => {
    const service = new PlatformAdminApprovalService(database as unknown as MongoDatabaseService, auditEvents as never);
    const now = new Date('2026-11-29T10:00:00.000Z');
    await expect(service.request({
      requester: { ...identity('requester-1'), auth_time: 1 },
      operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1', now,
    })).resolves.toBeNull();
    await expect(service.request({
      requester: { ...identity('requester-1'), auth_time: Math.floor(now.getTime() / 1000) },
      operation: 'audit.read', targetType: 'audit', targetId: 'audit', now,
    })).resolves.toBeNull();
    database.hasActivePlatformAdminGrant.mockResolvedValue(false);
    await expect(service.request({
      requester: { ...identity('requester-1'), auth_time: Math.floor(now.getTime() / 1000) },
      operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1', now,
    })).resolves.toBeNull();
    expect(database.createPlatformAdminApprovalRequest).not.toHaveBeenCalled();
  });

  it('requires a distinct MFA-authenticated approver with the dedicated approval permission', async () => {
    const service = new PlatformAdminApprovalService(database as unknown as MongoDatabaseService, auditEvents as never);
    const now = new Date('2026-11-29T10:00:00.000Z');
    const approver = { ...identity('approver-1'), auth_time: Math.floor(now.getTime() / 1000) - 10 };
    await expect(service.decide({
      approver, approvalId: '123e4567-e89b-42d3-a456-426614174000', decision: 'APPROVED', now,
    })).resolves.toBe(true);
    expect(database.hasActivePlatformAdminGrant).toHaveBeenCalledWith('approver-1', 'platform.action.approve', now);
    expect(database.decidePlatformAdminApproval).toHaveBeenCalledWith({
      approvalId: '123e4567-e89b-42d3-a456-426614174000',
      approverId: 'approver-1', decision: 'APPROVED', now,
      event: { auditEvent: { verifiedActorId: 'approver-1', operation: 'platform.approval.approve', approvalId: '123e4567-e89b-42d3-a456-426614174000', occurredAt: now } },
    });
  });

  it('restricts MAC policy approval decisions to policy-update targets', async () => {
    const service = new PlatformAdminApprovalService(database as unknown as MongoDatabaseService, auditEvents as never);
    const now = new Date('2026-11-29T10:00:00.000Z');
    const approver = { ...identity('approver-1'), auth_time: Math.floor(now.getTime() / 1000) - 10 };
    database.getPlatformAdminApprovalScope.mockResolvedValue({ operation: 'platform.policy.update', targetType: 'platform_policy' });
    await expect(service.decidePolicyChange({
      approver, approvalId: '123e4567-e89b-42d3-a456-426614174000', decision: 'APPROVED', now,
    })).resolves.toBe(true);
    expect(database.decidePlatformAdminApproval).toHaveBeenCalled();
    database.getPlatformAdminApprovalScope.mockResolvedValue({ operation: 'tenant.suspend', targetType: 'tenant' });
    database.decidePlatformAdminApproval.mockClear();
    await expect(service.decidePolicyChange({
      approver, approvalId: '123e4567-e89b-42d3-a456-426614174000', decision: 'APPROVED', now,
    })).resolves.toBe(false);
    expect(database.decidePlatformAdminApproval).not.toHaveBeenCalled();
  });

  it('restricts MAC demo approval decisions to existing demo-dataset operations', async () => {
    const service = new PlatformAdminApprovalService(database as unknown as MongoDatabaseService, auditEvents as never);
    const now = new Date('2026-11-29T10:00:00.000Z');
    const approver = { ...identity('approver-1'), auth_time: Math.floor(now.getTime() / 1000) - 10 };
    database.hasActivePlatformAdminGrant.mockResolvedValue(false);
    await expect(service.decideDemoData({
      approver, approvalId: '123e4567-e89b-42d3-a456-426614174000', decision: 'APPROVED', now,
    })).resolves.toBe(false);
    expect(database.getPlatformAdminApprovalScope).not.toHaveBeenCalled();
    database.hasActivePlatformAdminGrant.mockResolvedValue(true);
    await expect(service.decideDemoData({
      approver, approvalId: '123e4567-e89b-42d3-a456-426614174000', decision: 'APPROVED', now,
    })).resolves.toBe(true);
    expect(database.getPlatformAdminApprovalScope).toHaveBeenCalledWith('123e4567-e89b-42d3-a456-426614174000');
    database.getPlatformAdminApprovalScope.mockResolvedValue({ operation: 'tenant.suspend', targetType: 'tenant' });
    database.decidePlatformAdminApproval.mockClear();
    await expect(service.decideDemoData({
      approver, approvalId: '123e4567-e89b-42d3-a456-426614174000', decision: 'APPROVED', now,
    })).resolves.toBe(false);
    expect(database.decidePlatformAdminApproval).not.toHaveBeenCalled();
  });

  it('denies missing MFA and invalid approval identifiers before persistence', async () => {
    const service = new PlatformAdminApprovalService(database as unknown as MongoDatabaseService, auditEvents as never);
    const now = new Date('2026-11-29T10:00:00.000Z');
    await expect(service.decide({
      approver: { ...identity('approver-1'), auth_time: 1 },
      approvalId: 'not-an-id', decision: 'APPROVED', now,
    })).resolves.toBe(false);
    expect(database.decidePlatformAdminApproval).not.toHaveBeenCalled();
  });
});
