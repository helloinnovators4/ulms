import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { MasterAdminDashboardService } from './master-admin-dashboard.service';

describe('MasterAdminDashboardService', () => {
  const now = new Date('2026-11-29T12:00:00.000Z');
  const counts = {
    activePlatformGrants: 4,
    pendingPlatformApprovals: 2,
    activeTenantMemberships: 9,
    demoDatasets: { total: 12, enabled: 7, disabled: 5, hidden: 3, visible: 9, test: 8, sandbox: 4 },
    platformAdminActions: { success: 20, denied: 4, failure: 2 },
  };
  const makeService = () => {
    const database = {
      checkReady: jest.fn().mockResolvedValue(true),
      getMasterAdminDashboardCounts: jest.fn().mockResolvedValue(counts),
    };
    const audit = { recordPlatformAdminAction: jest.fn().mockResolvedValue(undefined) };
    const service = new MasterAdminDashboardService(
      database as unknown as MongoDatabaseService,
      audit as unknown as PlatformAuditEventService,
    );
    return { service, database, audit };
  };

  it('returns aggregate operational counts only and audits successful dashboard reads', async () => {
    const state = makeService();
    const result = await state.service.getOverview('admin-1', now);
    expect(result).toEqual({ status: 'ready', generatedAt: now.toISOString(), ...counts });
    expect(JSON.stringify(result)).not.toContain('actorId');
    expect(JSON.stringify(result)).not.toContain('grantReference');
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith({
      verifiedActorId: 'admin-1', operation: 'audit.read', targetType: 'audit',
      targetId: 'master-admin-dashboard', outcome: 'SUCCESS',
    });
  });

  it('records failure and returns service unavailable when MongoDB is not ready', async () => {
    const state = makeService();
    state.database.checkReady.mockResolvedValue(false);
    await expect(state.service.getOverview('admin-1', now)).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(state.database.getMasterAdminDashboardCounts).not.toHaveBeenCalled();
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      targetId: 'master-admin-dashboard', outcome: 'FAILURE',
    }));
  });

  it('records failure and returns service unavailable when summary queries fail', async () => {
    const state = makeService();
    state.database.getMasterAdminDashboardCounts.mockRejectedValue(new Error('database failure'));
    await expect(state.service.getOverview('admin-1', now)).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      targetId: 'master-admin-dashboard', outcome: 'FAILURE',
    }));
  });

  it('fails closed when dashboard dataset subtotals are inconsistent', async () => {
    const state = makeService();
    state.database.getMasterAdminDashboardCounts.mockResolvedValue({
      ...counts,
      demoDatasets: { ...counts.demoDatasets, enabled: 8 },
    });
    await expect(state.service.getOverview('admin-1', now)).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(state.audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      targetId: 'master-admin-dashboard', outcome: 'FAILURE',
    }));
    expect(state.audit.recordPlatformAdminAction).not.toHaveBeenCalledWith(expect.objectContaining({
      targetId: 'master-admin-dashboard', outcome: 'SUCCESS',
    }));
  });

  it('fails closed when dashboard audit evidence cannot be persisted', async () => {
    const state = makeService();
    state.audit.recordPlatformAdminAction.mockRejectedValue(new Error('audit unavailable'));
    await expect(state.service.getOverview('admin-1', now)).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('rejects untrusted actor identifiers and invalid clocks before database access', async () => {
    const state = makeService();
    await expect(state.service.getOverview(' ', now)).rejects.toBeInstanceOf(BadRequestException);
    await expect(state.service.getOverview('admin-1', new Date(Number.NaN))).rejects.toBeInstanceOf(BadRequestException);
    expect(state.database.checkReady).not.toHaveBeenCalled();
  });
});
