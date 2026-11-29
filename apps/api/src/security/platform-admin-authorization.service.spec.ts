import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';

describe('PlatformAdminAuthorizationService', () => {
  const auditEvents = { createPlatformApprovalEvent: jest.fn((input: unknown) => ({ auditEvent: input })) };
  const databaseMock = () => ({
    hasActivePlatformAdminGrant: jest.fn().mockResolvedValue(true),
    consumePlatformAdminApproval: jest.fn().mockResolvedValue(true),
  }) as unknown as jest.Mocked<Pick<MongoDatabaseService, 'hasActivePlatformAdminGrant' | 'consumePlatformAdminApproval'>>;

  it('denies when no explicit active platform grant exists', async () => {
    const database = databaseMock();
    database.hasActivePlatformAdminGrant.mockResolvedValue(false);
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    await expect(service.authorize({
      actorId: 'admin-1', operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1',
    })).resolves.toBe(false);
    expect(database.consumePlatformAdminApproval).not.toHaveBeenCalled();
  });

  it('maps each operation to a least-privilege permission and permits a granted low-impact read', async () => {
    const database = databaseMock();
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    await expect(service.authorize({
      actorId: 'admin-1', operation: 'audit.read', targetType: 'audit', targetId: 'audit-stream',
    })).resolves.toBe(true);
    expect(database.hasActivePlatformAdminGrant).toHaveBeenCalledWith('admin-1', 'audit.read', expect.any(Date));
    expect(database.consumePlatformAdminApproval).not.toHaveBeenCalled();
  });

  it('maps grant inventory reads to the dedicated grant-manager permission without mutation approval', async () => {
    const database = databaseMock();
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    await expect(service.authorize({
      actorId: 'grant-manager-1', operation: 'platform.grant.read', targetType: 'identity', targetId: 'inventory',
    })).resolves.toBe(true);
    expect(database.hasActivePlatformAdminGrant).toHaveBeenCalledWith('grant-manager-1', 'platform.grant.manage', expect.any(Date));
    expect(database.consumePlatformAdminApproval).not.toHaveBeenCalled();
  });

  it('requires one-time, target-bound, independent approval for high-impact operations', async () => {
    const database = databaseMock();
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    const input = { actorId: 'requester-1', operation: 'tenant.suspend' as const, targetType: 'tenant' as const, targetId: 'tenant-1' };
    await expect(service.authorize(input)).resolves.toBe(false);
    expect(database.consumePlatformAdminApproval).not.toHaveBeenCalled();
    await expect(service.authorize({ ...input, approvalId: '123e4567-e89b-42d3-a456-426614174000' })).resolves.toBe(true);
    expect(database.consumePlatformAdminApproval).toHaveBeenCalledWith(expect.objectContaining({
      approvalId: '123e4567-e89b-42d3-a456-426614174000', requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', now: expect.any(Date), event: expect.objectContaining({ auditEvent: expect.any(Object) }),
    }));
  });

  it('denies mismatched operation and target categories before database access', async () => {
    const database = databaseMock();
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    await expect(service.authorize({
      actorId: 'admin-1', operation: 'tenant.suspend', targetType: 'audit', targetId: 'tenant-1',
    })).resolves.toBe(false);
    expect(database.hasActivePlatformAdminGrant).not.toHaveBeenCalled();
  });
});
