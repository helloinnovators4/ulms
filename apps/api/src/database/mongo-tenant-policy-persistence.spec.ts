import { Db, MongoClient } from 'mongodb';
import { MongoDatabaseService } from './mongo-database.service';
import { createPlatformAuditIntegrityHash } from '../security/platform-audit-event-integrity';
import { PlatformAuditEvent } from '../security/platform-audit-event.types';

describe('MongoDatabaseService approved tenant policy persistence', () => {
  const policy = {
    tenantId: 'tenant-a', id: 'policy-1', effect: 'ALLOW' as const,
    action: 'course.read', resourceType: 'course', status: 'ACTIVE' as const,
    validFrom: new Date('2026-11-01T00:00:00.000Z'),
    validUntil: new Date('2027-01-01T00:00:00.000Z'),
  };
  const event = (): PlatformAuditEvent => {
    const payload = {
      schemaVersion: 1 as const, eventId: '123e4567-e89b-42d3-a456-426614174000',
      occurredAt: new Date('2026-11-29T12:00:00.000Z'),
      action: 'platform.admin_action' as const, outcome: 'SUCCESS' as const,
      actorId: 'mac-admin-1', operation: 'platform.policy.update' as const,
      targetType: 'platform_policy' as const, targetId: 'a'.repeat(64),
    };
    return { ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) };
  };

  it('writes policy replacement and integrity-protected audit in one transaction', async () => {
    const replaceOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const collection = jest.fn((name: string) => name === 'tenant_authorization_policies' ? { replaceOne } : { insertOne });
    const withTransaction = jest.fn(async (work: () => Promise<void>) => work());
    const endSession = jest.fn().mockResolvedValue(undefined);
    const startSession = jest.fn(() => ({ withTransaction, endSession }));
    const service = new MongoDatabaseService();
    (service as unknown as { client: MongoClient }).client = { startSession } as unknown as MongoClient;
    (service as unknown as { database: Db }).database = { collection } as unknown as Db;

    await service.replaceTenantAuthorizationPolicyWithAudit({ policy, event: event() });
    expect(startSession).toHaveBeenCalledTimes(1);
    expect(withTransaction).toHaveBeenCalledTimes(1);
    expect(replaceOne).toHaveBeenCalledWith(
      { tenantId: 'tenant-a', id: 'policy-1' }, policy, { upsert: true, session: expect.any(Object) },
    );
    expect(insertOne).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.policy.update', targetType: 'platform_policy',
    }), { session: expect.any(Object) });
    expect(endSession).toHaveBeenCalledTimes(1);
  });

  it('rejects unsafe condition paths before opening a transaction', async () => {
    const startSession = jest.fn();
    const service = new MongoDatabaseService();
    (service as unknown as { client: MongoClient }).client = { startSession } as unknown as MongoClient;
    await expect(service.replaceTenantAuthorizationPolicyWithAudit({
      policy: { ...policy, conditions: { 'resource.__proto__.admin': { equals: true } } },
      event: event(),
    })).rejects.toThrow('approved policy and audit contract');
    expect(startSession).not.toHaveBeenCalled();
  });

  it('rejects an event that is not integrity-bound to a policy operation before opening a transaction', async () => {
    const startSession = jest.fn();
    const service = new MongoDatabaseService();
    (service as unknown as { client: MongoClient }).client = { startSession } as unknown as MongoClient;
    await expect(service.replaceTenantAuthorizationPolicyWithAudit({
      policy, event: { ...event(), operation: 'tenant.suspend' } as unknown as PlatformAuditEvent,
    })).rejects.toThrow('approved policy and audit contract');
    expect(startSession).not.toHaveBeenCalled();
  });
});
