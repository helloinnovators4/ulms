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
    const input = { actorId: 'admin-1', operation: 'tenant.suspend' as const, targetType: 'tenant' as const, targetId: 'tenant-1' };
    await expect(service.authorize(input)).resolves.toBe(false);
    await expect(service.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'DENIED' });
    expect(database.consumePlatformAdminApproval).not.toHaveBeenCalled();
  });

  it('maps each operation to a least-privilege permission and permits a granted low-impact read', async () => {
    const database = databaseMock();
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    const input = { actorId: 'admin-1', operation: 'audit.read' as const, targetType: 'audit' as const, targetId: 'audit-stream' };
    await expect(service.authorize(input)).resolves.toBe(true);
    await expect(service.evaluate(input)).resolves.toEqual({ allowed: true, outcome: 'SUCCESS' });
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
  it('denies malformed runtime operation and clock values before database access', async () => {
    const database = databaseMock();
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    const input = { actorId: 'admin-1', operation: 'audit.read' as const, targetType: 'audit' as const, targetId: 'audit-stream' };
    await expect(service.evaluate({ ...input, now: {} as unknown as Date })).resolves.toEqual({ allowed: false, outcome: 'DENIED' });
    await expect(service.evaluate({ ...input, operation: 42 as never })).resolves.toEqual({ allowed: false, outcome: 'DENIED' });
    await expect(service.evaluate({ ...input, targetType: null as never })).resolves.toEqual({ allowed: false, outcome: 'DENIED' });
    expect(database.hasActivePlatformAdminGrant).not.toHaveBeenCalled();
  });

});


describe('PlatformAdminAuthorizationService evaluation failures', () => {
  it('classifies database failures separately and preserves the boolean deny adapter', async () => {
    const database = {
      hasActivePlatformAdminGrant: jest.fn().mockRejectedValue(new Error('database unavailable')),
      consumePlatformAdminApproval: jest.fn(),
    } as unknown as MongoDatabaseService;
    const service = new PlatformAdminAuthorizationService(database, { createPlatformApprovalEvent: jest.fn() } as never);
    const input = { actorId: 'admin-1', operation: 'audit.read' as const, targetType: 'audit' as const, targetId: 'audit-stream' };
    await expect(service.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
    await expect(service.authorize(input)).resolves.toBe(false);
  });
});

describe('MAC-004 integration and infrastructure authorization', () => {
  const auditEvents = { createPlatformApprovalEvent: jest.fn((input: unknown) => ({ auditEvent: input })) };

  it('uses a dedicated integration permission for reads and requires approval for activation', async () => {
    const database = {
      hasActivePlatformAdminGrant: jest.fn().mockResolvedValue(true),
      consumePlatformAdminApproval: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<Pick<MongoDatabaseService, 'hasActivePlatformAdminGrant' | 'consumePlatformAdminApproval'>>;
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);

    await expect(service.authorize({
      actorId: 'integration-admin',
      operation: 'platform.integration.read',
      targetType: 'integration_provider',
      targetId: 'campus-idp',
    })).resolves.toBe(true);
    expect(database.hasActivePlatformAdminGrant).toHaveBeenCalledWith(
      'integration-admin', 'platform.integration.manage', expect.any(Date),
    );
    expect(database.consumePlatformAdminApproval).not.toHaveBeenCalled();

    const activation = {
      actorId: 'requester-1',
      operation: 'platform.integration.activate' as const,
      targetType: 'integration_provider' as const,
      targetId: 'campus-idp',
    };
    await expect(service.authorize(activation)).resolves.toBe(false);
    await expect(service.authorize({
      ...activation,
      approvalId: '123e4567-e89b-42d3-a456-426614174000',
    })).resolves.toBe(true);
    expect(database.consumePlatformAdminApproval).toHaveBeenCalledWith(expect.objectContaining({
      approvalId: '123e4567-e89b-42d3-a456-426614174000',
      requestedBy: 'requester-1',
      operation: 'platform.integration.activate',
      targetType: 'integration_provider',
      targetId: 'campus-idp',
    }));
  });

  it('rejects integration operations against unrelated target types before database access', async () => {
    const database = {
      hasActivePlatformAdminGrant: jest.fn().mockResolvedValue(true),
      consumePlatformAdminApproval: jest.fn(),
    } as unknown as jest.Mocked<Pick<MongoDatabaseService, 'hasActivePlatformAdminGrant' | 'consumePlatformAdminApproval'>>;
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    await expect(service.authorize({
      actorId: 'integration-admin',
      operation: 'platform.integration.retire',
      targetType: 'audit',
      targetId: 'campus-idp',
    } as never)).resolves.toBe(false);
    expect(database.hasActivePlatformAdminGrant).not.toHaveBeenCalled();
  });

  it('uses a separate infrastructure permission and approval boundary', async () => {
    const database = {
      hasActivePlatformAdminGrant: jest.fn().mockResolvedValue(true),
      consumePlatformAdminApproval: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<Pick<MongoDatabaseService, 'hasActivePlatformAdminGrant' | 'consumePlatformAdminApproval'>>;
    const service = new PlatformAdminAuthorizationService(database as unknown as MongoDatabaseService, auditEvents as never);
    await expect(service.authorize({
      actorId: 'infra-admin',
      operation: 'platform.infrastructure.read',
      targetType: 'infrastructure_service',
      targetId: 'vercel-production',
    })).resolves.toBe(true);
    expect(database.hasActivePlatformAdminGrant).toHaveBeenCalledWith(
      'infra-admin', 'platform.infrastructure.manage', expect.any(Date),
    );
  });
});
