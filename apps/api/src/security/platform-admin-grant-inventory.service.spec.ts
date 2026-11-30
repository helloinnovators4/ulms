import { ServiceUnavailableException } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService } from './platform-admin-approval.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { PlatformAdminGrantInventoryService } from './platform-admin-grant-inventory.service';

describe('PlatformAdminGrantInventoryService', () => {
  const now = new Date('2026-11-29T12:00:00.000Z');
  const administrator = { actorId: 'grant-manager-1', acr: 'urn:ulms:admin:mfa', amr: ['pwd', 'otp'], auth_time: 1795953570 };
  const item = {
    actorId: 'staff-2', permission: 'audit.read' as const, status: 'ACTIVE' as const,
    validFrom: new Date('2026-11-01T00:00:00.000Z'), validUntil: new Date('2026-12-01T00:00:00.000Z'),
    grantedBy: 'grant-manager-2', grantReference: '123e4567-e89b-42d3-a456-426614174000',
  };
  const makeService = () => {
    const database = { listPlatformAdminGrants: jest.fn().mockResolvedValue({ items: [item], nextCursor: null }) };
    const authorization = { authorize: jest.fn().mockResolvedValue(true), evaluate: jest.fn().mockResolvedValue({ allowed: true, outcome: 'SUCCESS' }) };
    const approvals = { hasRecentMfa: jest.fn().mockReturnValue(true) };
    const audit = { recordPlatformAdminAction: jest.fn().mockResolvedValue(undefined) };
    const service = new PlatformAdminGrantInventoryService(
      database as unknown as MongoDatabaseService,
      authorization as unknown as PlatformAdminAuthorizationService,
      approvals as unknown as PlatformAdminApprovalService,
      audit as unknown as PlatformAuditEventService,
    );
    return { service, database, authorization, approvals, audit };
  };

  it('returns only bounded grant metadata after grant-manager authorization and recent MFA', async () => {
    const state = makeService();
    await expect(state.service.list({ administrator, filter: { permission: 'audit.read', status: 'ACTIVE' }, limit: 10, now }))
      .resolves.toEqual({ items: [item], nextCursor: null });
    expect(state.authorization.evaluate).toHaveBeenCalledWith({
      actorId: 'grant-manager-1', operation: 'platform.grant.read', targetType: 'identity', targetId: 'inventory', now,
    });
    expect(state.database.listPlatformAdminGrants).toHaveBeenCalledWith({
      permission: 'audit.read', status: 'ACTIVE', limit: 10, now,
    });
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      verifiedActorId: 'grant-manager-1', operation: 'platform.grant.read', outcome: 'SUCCESS',
    }));
  });

  it('labels expired active records as EXPIRED without mutating persisted state', async () => {
    const state = makeService();
    state.database.listPlatformAdminGrants.mockResolvedValue({
      items: [{ ...item, validUntil: new Date(now.getTime() - 1) }], nextCursor: null,
    });
    await expect(state.service.list({ administrator, now })).resolves.toMatchObject({
      items: [{ status: 'EXPIRED' }],
    });
  });

  it('fails closed and records explicit DENIED for unauthorized inventory access', async () => {
    const state = makeService();
    state.authorization.evaluate.mockResolvedValue({ allowed: false, outcome: 'DENIED' });
    await expect(state.service.list({ administrator, now })).resolves.toBeNull();
    expect(state.database.listPlatformAdminGrants).not.toHaveBeenCalled();
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.grant.read', outcome: 'DENIED',
    }));
  });

  it('records missing step-up as DENIED and does not query inventory', async () => {
    const state = makeService();
    state.approvals.hasRecentMfa.mockReturnValue(false);
    await expect(state.service.list({ administrator, now })).resolves.toBeNull();
    state.approvals.hasRecentMfa.mockReturnValue(true);
    await expect(state.service.list({ administrator, limit: 101, now })).resolves.toBeNull();
    await expect(state.service.list({ administrator, cursor: 'not-a-reference', now })).resolves.toBeNull();
    expect(state.database.listPlatformAdminGrants).not.toHaveBeenCalled();
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'DENIED' }));
  });


  it('records authorization provider failure as FAILURE without querying grant data', async () => {
    const state = makeService();
    state.authorization.evaluate.mockResolvedValue({ allowed: false, outcome: 'FAILURE' });
    await expect(state.service.list({ administrator, now })).resolves.toBeNull();
    expect(state.database.listPlatformAdminGrants).not.toHaveBeenCalled();
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.grant.read', outcome: 'FAILURE',
    }));
  });

  it('records grant inventory query failure and does not report a successful read', async () => {
    const state = makeService();
    state.database.listPlatformAdminGrants.mockRejectedValue(new Error('database unavailable'));
    await expect(state.service.list({ administrator, now })).rejects.toThrow('database unavailable');
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.grant.read', outcome: 'FAILURE',
    }));
  });

  it('fails closed when inventory audit persistence is unavailable', async () => {
    const state = makeService();
    state.audit.recordPlatformAdminAction.mockRejectedValue(new Error('audit unavailable'));
    await expect(state.service.list({ administrator, now })).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
