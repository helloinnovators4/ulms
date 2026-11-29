import { MongoDatabaseService } from './mongo-database.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { PlatformAuditEvent } from '../security/platform-audit-event.types';
import { createPlatformAuditIntegrityHash } from '../security/platform-audit-event-integrity';
import { createAuditIntegrityHash } from '../security/audit-event-integrity';
import { TenantAuditEvent } from '../security/audit-event.types';
import { Db } from 'mongodb';

describe('MongoDatabaseService configuration', () => {
  const originalUri = process.env.MONGODB_URI;
  const originalDatabase = process.env.MONGODB_DATABASE;
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    if (originalUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = originalUri;
    if (originalDatabase === undefined) delete process.env.MONGODB_DATABASE;
    else process.env.MONGODB_DATABASE = originalDatabase;
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  });

  it('allows local development to start without a database but remains unready', async () => {
    delete process.env.MONGODB_URI;
    process.env.NODE_ENV = 'test';
    const service = new MongoDatabaseService();
    await service.onModuleInit();
    expect(service.isReady).toBe(false);
    await expect(service.checkReady()).resolves.toBe(false);
    const context = new TenantRequestContext();
    expect(() => service.tenantCollection('records', context)).toThrow('Verified tenant request context is not established');
  });

  it('requires a database URI in production', async () => {
    delete process.env.MONGODB_URI;
    process.env.NODE_ENV = 'production';
    await expect(new MongoDatabaseService().onModuleInit()).rejects.toThrow(
      'MONGODB_URI is required in production',
    );
  });

  it('rejects unsupported URI schemes', async () => {
    process.env.MONGODB_URI = 'https://example.invalid/database';
    process.env.NODE_ENV = 'test';
    await expect(new MongoDatabaseService().onModuleInit()).rejects.toThrow(
      'MONGODB_URI must use mongodb:// or mongodb+srv://',
    );
  });

  it('rejects malformed MongoDB URIs without exposing the connection string', async () => {
    process.env.MONGODB_URI = 'mongodb://[malformed/database';
    process.env.NODE_ENV = 'test';
    await expect(new MongoDatabaseService().onModuleInit()).rejects.toThrow(
      'MONGODB_URI is invalid',
    );
  });

  it('requires an explicit database name', async () => {
    process.env.MONGODB_URI = 'mongodb://localhost:27017';
    delete process.env.MONGODB_DATABASE;
    process.env.NODE_ENV = 'test';
    await expect(new MongoDatabaseService().onModuleInit()).rejects.toThrow(
      'MONGODB_DATABASE or a safe database name in MONGODB_URI is required',
    );
  });
});


describe('MongoDatabaseService platform audit write boundary', () => {
  const makeEvent = (overrides: Partial<PlatformAuditEvent> = {}): PlatformAuditEvent => {
    const payload = {
      schemaVersion: 1 as const,
      eventId: '123e4567-e89b-42d3-a456-426614174000',
      occurredAt: new Date(),
      action: 'authentication.succeeded' as const,
      outcome: 'SUCCESS' as const,
      actorId: 'actor-1',
      ...overrides,
    } as unknown as Parameters<typeof createPlatformAuditIntegrityHash>[0];
    return {
      ...payload,
      integrityHash: createPlatformAuditIntegrityHash(payload),
    } as PlatformAuditEvent;
  };

  it('inserts valid platform authentication evidence into the separate platform collection', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const event = makeEvent();
    await database.appendPlatformAuditEvent(event);
    expect(insertOne).toHaveBeenCalledWith({ ...event });
  });

  it('accepts bounded membership-selection failure evidence with optional verified actor attribution', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const event = makeEvent({
      action: 'tenant.membership_selection.failed',
      outcome: 'FAILURE',
      reasonCode: 'NO_ACTIVE_MEMBERSHIP',
    } as unknown as Partial<PlatformAuditEvent>);
    await database.appendPlatformAuditEvent(event);
    expect(insertOne).toHaveBeenCalledWith({ ...event });
  });

  it('accepts a valid MAC/MAD privileged action only when its typed fields and digest agree', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const event = makeEvent({
      action: 'platform.admin_action',
      outcome: 'SUCCESS',
      actorId: 'platform-admin-1',
      operation: 'tenant.suspend',
      targetType: 'tenant',
      targetId: 'tenant-ref-1',
    } as unknown as Partial<PlatformAuditEvent>);
    await database.appendPlatformAuditEvent(event);
    expect(insertOne).toHaveBeenCalledWith({ ...event });

    const tampered = { ...event, operation: 'tenant.reactivate' } as PlatformAuditEvent;
    await expect(database.appendPlatformAuditEvent(tampered)).rejects.toThrow('violates the platform evidence contract');
    expect(insertOne).toHaveBeenCalledTimes(1);
    const mismatchedPayload = { ...event, targetType: 'audit' as const } as unknown as Parameters<typeof createPlatformAuditIntegrityHash>[0];
    const mismatched = { ...mismatchedPayload, integrityHash: createPlatformAuditIntegrityHash(mismatchedPayload) } as PlatformAuditEvent;
    await expect(database.appendPlatformAuditEvent(mismatched)).rejects.toThrow('violates the platform evidence contract');
    expect(insertOne).toHaveBeenCalledTimes(1);
  });

  it('rejects altered platform evidence digests before writing', async () => {
    const insertOne = jest.fn();
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const tampered = { ...makeEvent(), integrityHash: 'b'.repeat(64) } as PlatformAuditEvent;
    await expect(database.appendPlatformAuditEvent(tampered)).rejects.toThrow('violates the platform evidence contract');
    expect(insertOne).not.toHaveBeenCalled();
  });

  it('rejects inconsistent platform event attribution before writing', async () => {
    const insertOne = jest.fn();
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    await expect(database.appendPlatformAuditEvent(makeEvent({
      action: 'authentication.failed', outcome: 'FAILURE', actorId: 'unverified',
      reasonCode: 'INVALID_OR_EXPIRED_TOKEN',
    } as unknown as Partial<PlatformAuditEvent>))).rejects.toThrow('violates the platform evidence contract');
    expect(insertOne).not.toHaveBeenCalled();
  });
});

describe('MongoDatabaseService tenant audit write boundary', () => {
  const makeTenantEvent = (context: TenantRequestContext): TenantAuditEvent => {
    const payload = {
      schemaVersion: 1 as const,
      eventId: '123e4567-e89b-42d3-a456-426614174001',
      occurredAt: new Date(),
      tenantId: context.tenantId,
      actorId: context.actorId,
      membershipId: context.membershipId,
      action: 'tenant.membership.selected',
      resourceType: 'tenant_membership',
      resourceId: context.membershipId,
      outcome: 'SUCCESS' as const,
    };
    return { ...payload, integrityHash: createAuditIntegrityHash(payload) };
  };

  it('requires trusted context and a valid tenant audit digest before inserting', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-1', membershipId: 'membership-1', roleIds: ['student'],
    });
    const event = makeTenantEvent(context);
    await database.appendTenantAuditEvent(event, context);
    expect(insertOne).toHaveBeenCalledWith({ ...event });

    const tampered = { ...event, integrityHash: 'c'.repeat(64) } as TenantAuditEvent;
    await expect(database.appendTenantAuditEvent(tampered, context)).rejects.toThrow(
      'Audit event attribution must match the verified request context',
    );
    expect(insertOne).toHaveBeenCalledTimes(1);
  });

  it('rejects tenant audit attribution that differs from the request context', async () => {
    const insertOne = jest.fn();
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-1', membershipId: 'membership-1', roleIds: [],
    });
    const event = makeTenantEvent(context);
    const forged = { ...event, tenantId: 'tenant-2' } as TenantAuditEvent;
    await expect(database.appendTenantAuditEvent(forged, context)).rejects.toThrow(
      'Audit event attribution must match the verified request context',
    );
    expect(insertOne).not.toHaveBeenCalled();
  });
});

describe('MongoDatabaseService platform authorization persistence', () => {
  it('checks active grants with status and bounded validity windows', async () => {
    const findOne = jest.fn().mockResolvedValue({ _id: 'grant-1' });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ findOne }),
    } as unknown as Db;
    const now = new Date('2026-11-29T10:00:00.000Z');
    await expect(database.hasActivePlatformAdminGrant('admin-1', 'tenant.lifecycle.manage', now)).resolves.toBe(true);
    expect(findOne).toHaveBeenCalledWith({
      actorId: 'admin-1', permission: 'tenant.lifecycle.manage', status: 'ACTIVE',
      validFrom: { $lte: now }, validUntil: { $gt: now },
    }, { projection: { _id: 1 } });
  });

  it('atomically consumes an independent, unexpired approval bound to actor, operation, and target', async () => {
    const updateOne = jest.fn().mockResolvedValue({ matchedCount: 1, modifiedCount: 1 });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ updateOne }),
    } as unknown as Db;
    const now = new Date('2026-11-29T10:00:00.000Z');
    await expect(database.consumePlatformAdminApproval({
      approvalId: 'approval-1', requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', now,
    })).resolves.toBe(true);
    expect(updateOne).toHaveBeenCalledWith({
      approvalId: 'approval-1', requestedBy: 'requester-1', approvedBy: { $ne: 'requester-1' },
      operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1',
      status: 'APPROVED', expiresAt: { $gt: now }, consumedAt: { $exists: false },
    }, { $set: { status: 'CONSUMED', consumedAt: now } });
  });

  it('rejects already consumed or mismatched approvals when the atomic update matches nothing', async () => {
    const updateOne = jest.fn().mockResolvedValue({ matchedCount: 0, modifiedCount: 0 });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ updateOne }),
    } as unknown as Db;
    await expect(database.consumePlatformAdminApproval({
      approvalId: 'approval-1', requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', now: new Date(),
    })).resolves.toBe(false);
  });
});


describe('MongoDatabaseService platform approval lifecycle persistence', () => {
  it('creates a bounded pending approval request without pre-populating an approver', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const now = new Date('2026-11-29T10:00:00.000Z');
    await database.createPlatformAdminApprovalRequest({
      approvalId: '123e4567-e89b-42d3-a456-426614174000', requestedBy: 'requester-1',
      operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1',
      now, expiresAt: new Date(now.getTime() + 600_000),
    });
    expect(insertOne).toHaveBeenCalledWith({
      approvalId: '123e4567-e89b-42d3-a456-426614174000', requestedBy: 'requester-1',
      operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1',
      status: 'PENDING', expiresAt: new Date(now.getTime() + 600_000),
    });
  });

  it('rejects approval requests outside the maximum lifetime or with invalid target mapping', async () => {
    const insertOne = jest.fn();
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const now = new Date('2026-11-29T10:00:00.000Z');
    await expect(database.createPlatformAdminApprovalRequest({
      approvalId: '123e4567-e89b-42d3-a456-426614174000', requestedBy: 'requester-1',
      operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1',
      now, expiresAt: new Date(now.getTime() + 900_001),
    })).rejects.toThrow('bounded request contract');
    expect(insertOne).not.toHaveBeenCalled();
  });

  it('atomically decides only pending, unexpired approvals by a distinct actor', async () => {
    const updateOne = jest.fn().mockResolvedValue({ modifiedCount: 1 });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ updateOne }),
    } as unknown as Db;
    const now = new Date('2026-11-29T10:00:00.000Z');
    await expect(database.decidePlatformAdminApproval({
      approvalId: '123e4567-e89b-42d3-a456-426614174000',
      approverId: 'approver-1', decision: 'APPROVED', now,
    })).resolves.toBe(true);
    expect(updateOne).toHaveBeenCalledWith({
      approvalId: '123e4567-e89b-42d3-a456-426614174000',
      requestedBy: { $ne: 'approver-1' }, status: 'PENDING',
      expiresAt: { $gt: now }, approvedBy: { $exists: false },
    }, { $set: { status: 'APPROVED', approvedBy: 'approver-1' } });
  });

  it('returns false when a pending approval has expired, already been decided, or belongs to the approver', async () => {
    const updateOne = jest.fn().mockResolvedValue({ modifiedCount: 0 });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ updateOne }),
    } as unknown as Db;
    await expect(database.decidePlatformAdminApproval({
      approvalId: '123e4567-e89b-42d3-a456-426614174000',
      approverId: 'approver-1', decision: 'REJECTED', now: new Date(),
    })).resolves.toBe(false);
  });
});


describe('MongoDatabaseService transactional platform grant lifecycle', () => {
  const makeGrantEvent = (operation: 'platform.grant.issue' | 'platform.grant.suspend' | 'platform.grant.revoke' | 'platform.grant.renew') => {
    const payload = {
      schemaVersion: 1 as const, eventId: '123e4567-e89b-42d3-a456-426614174010',
      occurredAt: new Date('2026-11-29T10:00:00.000Z'), action: 'platform.admin_action' as const,
      outcome: 'SUCCESS' as const, actorId: 'admin-1', operation, targetType: 'identity' as const,
      targetId: '123e4567-e89b-42d3-a456-426614174000', subjectActorId: 'staff-2',
      permission: 'audit.read', grantReference: '123e4567-e89b-42d3-a456-426614174000',
    };
    return { ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) } as PlatformAuditEvent;
  };

  const setup = () => {
    const insertGrant = jest.fn().mockResolvedValue({ acknowledged: true });
    const updateMany = jest.fn().mockResolvedValue({ modifiedCount: 0 });
    const updateGrant = jest.fn().mockResolvedValue({ modifiedCount: 1 });
    const insertAudit = jest.fn().mockResolvedValue({ acknowledged: true });
    const session = {
      withTransaction: jest.fn(async (callback: () => Promise<unknown>) => callback()),
      endSession: jest.fn().mockResolvedValue(undefined),
    };
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db; client: unknown }).database = {
      collection: jest.fn((name: string) => name === 'platform_admin_grants'
        ? { insertOne: insertGrant, updateMany, updateOne: updateGrant }
        : { insertOne: insertAudit }),
    } as unknown as Db;
    (database as unknown as { client: { startSession: () => typeof session } }).client = {
      startSession: jest.fn().mockReturnValue(session),
    };
    return { database, insertGrant, updateMany, updateGrant, insertAudit, session };
  };

  it('inserts a grant and its attributable integrity-checked audit event in one transaction', async () => {
    const state = setup();
    const grantReference = '123e4567-e89b-42d3-a456-426614174000';
    await state.database.createPlatformAdminGrantWithAudit({
      grant: {
        actorId: 'staff-2', permission: 'audit.read', status: 'ACTIVE',
        validFrom: new Date('2026-11-29T10:00:00.000Z'),
        validUntil: new Date('2027-02-27T10:00:00.000Z'),
        grantedBy: 'admin-1', grantReference,
      },
      event: makeGrantEvent('platform.grant.issue'),
    });
    expect(state.session.withTransaction).toHaveBeenCalledTimes(1);
    expect(state.updateMany).toHaveBeenCalledWith({
      actorId: 'staff-2', permission: 'audit.read', status: 'ACTIVE',
      validUntil: { $lte: new Date('2026-11-29T10:00:00.000Z') },
    }, { $set: { status: 'EXPIRED' } }, { session: state.session });
    expect(state.insertGrant).toHaveBeenCalledTimes(1);
    expect(state.insertAudit).toHaveBeenCalledTimes(1);
    expect(state.session.endSession).toHaveBeenCalledTimes(1);
  });

  it('rejects protected bootstrap permissions before opening a transaction', async () => {
    const state = setup();
    await expect(state.database.createPlatformAdminGrantWithAudit({
      grant: {
        actorId: 'staff-2', permission: 'platform.grant.manage', status: 'ACTIVE',
        validFrom: new Date('2026-11-29T10:00:00.000Z'),
        validUntil: new Date('2027-02-27T10:00:00.000Z'),
        grantedBy: 'admin-1', grantReference: '123e4567-e89b-42d3-a456-426614174000',
      },
      event: makeGrantEvent('platform.grant.issue'),
    })).rejects.toThrow('violates the persistence contract');
    expect(state.session.withTransaction).not.toHaveBeenCalled();
    expect(state.insertGrant).not.toHaveBeenCalled();
  });

  it('commits a grant status change and its audit evidence together', async () => {
    const state = setup();
    await expect(state.database.transitionPlatformAdminGrantWithAudit({
      actorId: 'staff-2', permission: 'audit.read',
      grantReference: '123e4567-e89b-42d3-a456-426614174000',
      nextStatus: 'REVOKED', changedBy: 'admin-1',
      now: new Date('2026-11-29T10:00:00.000Z'), event: makeGrantEvent('platform.grant.revoke'),
    })).resolves.toBe(true);
    expect(state.updateGrant).toHaveBeenCalledWith(expect.objectContaining({
      actorId: 'staff-2', permission: 'audit.read', status: { $in: ['ACTIVE', 'SUSPENDED'] },
    }), { $set: { status: 'REVOKED' } }, { session: state.session });
    expect(state.insertAudit).toHaveBeenCalledTimes(1);
  });

  it('does not write a success audit event when no grant state transition occurs', async () => {
    const state = setup();
    state.updateGrant.mockResolvedValue({ modifiedCount: 0 });
    await expect(state.database.transitionPlatformAdminGrantWithAudit({
      actorId: 'staff-2', permission: 'audit.read',
      grantReference: '123e4567-e89b-42d3-a456-426614174000',
      nextStatus: 'SUSPENDED', changedBy: 'admin-1',
      now: new Date('2026-11-29T10:00:00.000Z'), event: makeGrantEvent('platform.grant.suspend'),
    })).resolves.toBe(false);
    expect(state.insertAudit).not.toHaveBeenCalled();
  });
});
