import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService } from './platform-admin-approval.service';
import { PlatformAdminGrantService } from './platform-admin-grant.service';

describe('PlatformAdminGrantService', () => {
  const old = { acr: process.env.OIDC_PLATFORM_ADMIN_ACR, age: process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS };
  const database = {
    createPlatformAdminGrantWithAudit: jest.fn(),
    transitionPlatformAdminGrantWithAudit: jest.fn(),
    renewPlatformAdminGrantWithAudit: jest.fn(),
  };
  const authorization = { authorize: jest.fn() };
  const approvals = { request: jest.fn(), hasRecentMfa: jest.fn() };
  const now = new Date('2026-11-29T10:00:00.000Z');
  const requester = { actorId: 'admin-1', acr: 'urn:ulms:admin:mfa', amr: ['pwd', 'otp'], auth_time: Math.floor(now.getTime() / 1000) - 30 };

  beforeEach(() => {
    database.createPlatformAdminGrantWithAudit.mockReset().mockResolvedValue(undefined);
    database.transitionPlatformAdminGrantWithAudit.mockReset().mockResolvedValue(true);
    database.renewPlatformAdminGrantWithAudit.mockReset().mockResolvedValue(true);
    authorization.authorize.mockReset().mockResolvedValue(true);
    approvals.request.mockReset().mockResolvedValue('123e4567-e89b-42d3-a456-426614174001');
    approvals.hasRecentMfa.mockReset().mockReturnValue(true);
    process.env.OIDC_PLATFORM_ADMIN_ACR = 'urn:ulms:admin:mfa';
    process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS = '300';
  });

  afterAll(() => {
    if (old.acr === undefined) delete process.env.OIDC_PLATFORM_ADMIN_ACR;
    else process.env.OIDC_PLATFORM_ADMIN_ACR = old.acr;
    if (old.age === undefined) delete process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS;
    else process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS = old.age;
  });

  const service = () => new PlatformAdminGrantService(
    database as unknown as MongoDatabaseService,
    authorization as unknown as PlatformAdminAuthorizationService,
    approvals as unknown as PlatformAdminApprovalService,
  );

  it('issues a bounded least-privilege grant only after independent approval and persists audit evidence', async () => {
    const grantService = service();
    const reference = '123e4567-e89b-42d3-a456-426614174000';
    const validUntil = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const approvalId = '123e4567-e89b-42d3-a456-426614174001';
    await expect(grantService.issue({
      administrator: requester, subjectActorId: 'staff-2', permission: 'tenant.lifecycle.manage',
      grantReference: reference, validUntil, approvalId, now,
    })).resolves.toBe(true);
    expect(authorization.authorize).toHaveBeenCalledWith(expect.objectContaining({
      actorId: 'admin-1', operation: 'platform.grant.issue', targetType: 'identity',
      approvalId, now,
    }));
    expect(database.createPlatformAdminGrantWithAudit).toHaveBeenCalledWith(expect.objectContaining({
      grant: expect.objectContaining({
        actorId: 'staff-2', permission: 'tenant.lifecycle.manage', status: 'ACTIVE',
        grantedBy: 'admin-1', grantReference: reference, validFrom: now, validUntil,
      }),
      event: expect.objectContaining({
        action: 'platform.admin_action', operation: 'platform.grant.issue',
        actorId: 'admin-1', subjectActorId: 'staff-2', permission: 'tenant.lifecycle.manage',
        grantReference: reference, outcome: 'SUCCESS',
      }),
    }));
  });

  it('requires a grant manager, independent approval, MFA, non-self target, and a maximum one-year lifetime', async () => {
    const grantService = service();
    const validUntil = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    await expect(grantService.issue({
      administrator: requester, subjectActorId: 'admin-1', permission: 'tenant.lifecycle.manage',
      grantReference: '123e4567-e89b-42d3-a456-426614174000', validUntil,
      approvalId: '123e4567-e89b-42d3-a456-426614174001', now,
    })).resolves.toBe(false);
    await expect(grantService.issue({
      administrator: requester, subjectActorId: 'staff-2', permission: 'platform.grant.manage',
      grantReference: '123e4567-e89b-42d3-a456-426614174000', validUntil,
      approvalId: '123e4567-e89b-42d3-a456-426614174001', now,
    })).resolves.toBe(false);
    await expect(grantService.issue({
      administrator: requester, subjectActorId: 'staff-2', permission: 'tenant.lifecycle.manage',
      grantReference: '123e4567-e89b-42d3-a456-426614174000',
      validUntil: new Date(now.getTime() + 366 * 24 * 60 * 60 * 1000),
      approvalId: '123e4567-e89b-42d3-a456-426614174001', now,
    })).resolves.toBe(false);
    approvals.hasRecentMfa.mockReturnValue(false);
    await expect(grantService.issue({
      administrator: requester, subjectActorId: 'staff-2', permission: 'tenant.lifecycle.manage',
      grantReference: '123e4567-e89b-42d3-a456-426614174000', validUntil,
      approvalId: '123e4567-e89b-42d3-a456-426614174001', now,
    })).resolves.toBe(false);
    expect(database.createPlatformAdminGrantWithAudit).not.toHaveBeenCalled();
  });

  it('binds approval requests to the exact subject, permission, reference, and expiry', async () => {
    const grantService = service();
    const validUntil = new Date(now.getTime() + 60_000);
    await expect(grantService.requestIssueApproval({
      requester, subjectActorId: 'staff-2', permission: 'audit.read',
      grantReference: '123e4567-e89b-42d3-a456-426614174000', validUntil, now,
    })).resolves.toBe('123e4567-e89b-42d3-a456-426614174001');
    expect(approvals.request).toHaveBeenCalledWith(expect.objectContaining({
      requester, operation: 'platform.grant.issue', targetType: 'identity',
      targetId: expect.stringMatching(/^[a-f0-9]{64}$/), now,
    }));
  });

  it('suspends or revokes only through approval and records the corresponding audit event', async () => {
    const grantService = service();
    await expect(grantService.changeStatus({
      administrator: requester, subjectActorId: 'staff-2', permission: 'audit.read',
      grantReference: '123e4567-e89b-42d3-a456-426614174000',
      approvalId: '123e4567-e89b-42d3-a456-426614174001', action: 'suspend', now,
    })).resolves.toBe(true);
    expect(authorization.authorize).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.grant.suspend', targetType: 'identity',
    }));
    expect(database.transitionPlatformAdminGrantWithAudit).toHaveBeenCalledWith(expect.objectContaining({
      actorId: 'staff-2', permission: 'audit.read', nextStatus: 'SUSPENDED',
      changedBy: 'admin-1', event: expect.objectContaining({ operation: 'platform.grant.suspend', outcome: 'SUCCESS' }),
    }));
  });

  it('renews only a currently valid grant to a bounded later expiry with independent approval', async () => {
    const grantService = service();
    const newValidUntil = new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000);
    await expect(grantService.renew({
      administrator: requester, subjectActorId: 'staff-2', permission: 'audit.read',
      grantReference: '123e4567-e89b-42d3-a456-426614174000', newValidUntil,
      approvalId: '123e4567-e89b-42d3-a456-426614174001', now,
    })).resolves.toBe(true);
    expect(authorization.authorize).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.grant.renew', targetType: 'identity',
    }));
    expect(database.renewPlatformAdminGrantWithAudit).toHaveBeenCalledWith(expect.objectContaining({
      actorId: 'staff-2', permission: 'audit.read', newValidUntil, changedBy: 'admin-1',
      event: expect.objectContaining({ operation: 'platform.grant.renew', outcome: 'SUCCESS' }),
    }));
  });
});
