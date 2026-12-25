import { MongoDatabaseService, isMongoDuplicateKeyError } from './mongo-database.service';import { TenantRequestContext } from '../security/tenant-request-context';
import { PlatformAuditEvent } from '../security/platform-audit-event.types';
import { createPlatformAuditIntegrityHash } from '../security/platform-audit-event-integrity';
import { createAuditIntegrityHash } from '../security/audit-event-integrity';
import { TenantAuditEvent } from '../security/audit-event.types';
import { Db, Document } from 'mongodb';

describe('MongoDatabaseService configuration', () => {
  it('keeps raw MongoDB handles runtime-private and disables test injection outside tests', () => {
    const service = new MongoDatabaseService();
    expect(Object.keys(service)).toEqual([]);
    expect(Object.getOwnPropertyNames(service)).toEqual([]);
    expect(Reflect.get(service, 'database')).toBeUndefined();
    expect(Reflect.get(service, 'client')).toBeUndefined();

    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      expect(() => Reflect.set(service, 'database', {})).toThrow(
        'MongoDB database test injection is disabled outside the test environment',
      );
      expect(() => Reflect.set(service, 'client', {})).toThrow(
        'MongoDB client test injection is disabled outside the test environment',
      );
    } finally {
      if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = originalNodeEnv;
    }
  });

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
    expect(() => service.tenantCollection('records', context)).toThrow('A verified tenant request context is required');
  });

  it('builds tenant collections only from the verified request context', async () => {
    const findOne = jest.fn().mockResolvedValue(null);
    const collection = jest.fn().mockReturnValue({ findOne });
    const service = new MongoDatabaseService();
    (service as unknown as { database: Db }).database = { collection } as unknown as Db;
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'],
    });
    const repository = service.tenantCollection<{ tenantId: string; recordId: string } & Document>('institutional_records', context);
    await repository.findOne({ recordId: 'record-1' });
    expect(collection).toHaveBeenCalledWith('institutional_records');
    expect(findOne).toHaveBeenCalledWith({
      $and: [{ recordId: 'record-1' }, { tenantId: 'tenant-a' }],
    }, undefined);
  });

  it('loads institutional resources only through the verified tenant collection boundary', async () => {
    const findOne = jest.fn().mockResolvedValue({
      tenantId: 'tenant-a', resourceId: '123e4567-e89b-42d3-a456-426614174099',
      resourceType: 'course', status: 'ACTIVE', attributes: { code: 'CS101' },
    });
    const collection = jest.fn().mockReturnValue({ findOne });
    const service = new MongoDatabaseService();
    (service as unknown as { database: Db }).database = { collection } as unknown as Db;
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['registrar'],
    });
    await expect(service.findTenantInstitutionalResource(
      '123e4567-e89b-42d3-a456-426614174099', context,
    )).resolves.toMatchObject({ resourceType: 'course', status: 'ACTIVE' });
    expect(collection).toHaveBeenCalledWith('tenant_resource_registry');
    expect(findOne).toHaveBeenCalledWith({
      $and: [{ resourceId: '123e4567-e89b-42d3-a456-426614174099', status: 'ACTIVE' }, { tenantId: 'tenant-a' }],
    }, { projection: { _id: 0, tenantId: 1, resourceId: 1, resourceType: 1, status: 1, attributes: 1 } });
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

  it('inserts tenant audit evidence using the supplied transaction session', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-1', membershipId: 'membership-1', roleIds: ['lecturer'],
    });
    const event = makeTenantEvent(context);
    const session = { id: 'transaction-session' } as never;
    await database.appendTenantAuditEvent(event, context, session);
    expect(insertOne).toHaveBeenCalledWith({ ...event }, { session });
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

describe('MongoDatabaseService platform grant inventory', () => {
  it('uses bounded filters, a safe projection, and stable grant-reference cursor pagination', async () => {
    const rows = [
      { actorId: 'staff-1', permission: 'audit.read', status: 'ACTIVE', validFrom: new Date(), validUntil: new Date(), grantedBy: 'admin-1', grantReference: '123e4567-e89b-42d3-a456-426614174001' },
      { actorId: 'staff-2', permission: 'audit.export', status: 'ACTIVE', validFrom: new Date(), validUntil: new Date(), grantedBy: 'admin-1', grantReference: '123e4567-e89b-42d3-a456-426614174002' },
    ];
    const toArray = jest.fn().mockResolvedValue(rows);
    const limit = jest.fn().mockReturnValue({ toArray });
    const sort = jest.fn().mockReturnValue({ limit });
    const find = jest.fn().mockReturnValue({ sort });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ find }),
    } as unknown as Db;
    const now = new Date('2026-11-29T12:00:00.000Z');
    await expect(database.listPlatformAdminGrants({
      actorId: 'staff-1', permission: 'audit.read', status: 'ACTIVE',
      afterGrantReference: '123e4567-e89b-42d3-a456-426614174000', limit: 1, now,
    })).resolves.toEqual({ items: rows.slice(0, 1), nextCursor: rows[0].grantReference });
    expect(find).toHaveBeenCalledWith({
      actorId: 'staff-1', permission: 'audit.read',
      grantReference: { $gt: '123e4567-e89b-42d3-a456-426614174000' },
      status: 'ACTIVE', validFrom: { $lte: now }, validUntil: { $gt: now },
    }, { projection: {
      _id: 0, actorId: 1, permission: 1, status: 1, validFrom: 1,
      validUntil: 1, grantedBy: 1, grantReference: 1,
    } });
    expect(sort).toHaveBeenCalledWith({ grantReference: 1 });
    expect(limit).toHaveBeenCalledWith(2);
  });

  it('rejects invalid limits and cursors at the persistence boundary', async () => {
    const database = new MongoDatabaseService();
    const find = jest.fn();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ find }),
    } as unknown as Db;
    const now = new Date('2026-11-29T12:00:00.000Z');
    await expect(database.listPlatformAdminGrants({ limit: 101, now })).rejects.toThrow('pagination or filter bounds');
    await expect(database.listPlatformAdminGrants({ limit: 10, afterGrantReference: 'invalid', now })).rejects.toThrow('pagination or filter bounds');
    expect(find).not.toHaveBeenCalled();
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
});

describe('MongoDatabaseService transactional platform approval lifecycle persistence', () => {
  const approvalId = '123e4567-e89b-42d3-a456-426614174000';
  const now = new Date('2026-11-29T10:00:00.000Z');
  const makeApprovalEvent = (
    operation: 'platform.approval.request' | 'platform.approval.approve' | 'platform.approval.reject' | 'platform.approval.consume',
    actorId: string,
  ): PlatformAuditEvent => {
    const payload = {
      schemaVersion: 1 as const, eventId: '123e4567-e89b-42d3-a456-426614174001',
      occurredAt: now, action: 'platform.admin_action' as const, outcome: 'SUCCESS' as const,
      actorId, operation, targetType: 'audit' as const, targetId: approvalId,
    };
    return { ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) };
  };
  const setup = (modifiedCount = 1) => {
    const insertApproval = jest.fn().mockResolvedValue({ acknowledged: true });
    const updateApproval = jest.fn().mockResolvedValue({ modifiedCount });
    const insertAudit = jest.fn().mockResolvedValue({ acknowledged: true });
    const session = {
      withTransaction: jest.fn(async (callback: () => Promise<void>) => callback()),
      endSession: jest.fn().mockResolvedValue(undefined),
    };
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db; client: { startSession: jest.Mock } }).database = {
      collection: jest.fn((name: string) => name === 'platform_admin_approvals'
        ? { insertOne: insertApproval, updateOne: updateApproval }
        : { insertOne: insertAudit }),
    } as unknown as Db;
    (database as unknown as { client: { startSession: jest.Mock } }).client = {
      startSession: jest.fn(() => session),
    };
    return { database, insertApproval, updateApproval, insertAudit, session };
  };

  it('commits a pending request and its success audit event in one transaction', async () => {
    const state = setup();
    await state.database.createPlatformAdminApprovalRequest({
      approvalId, requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', now, expiresAt: new Date(now.getTime() + 600_000),
      event: makeApprovalEvent('platform.approval.request', 'requester-1'),
    });
    expect(state.session.withTransaction).toHaveBeenCalledTimes(1);
    expect(state.insertApproval).toHaveBeenCalledWith(expect.objectContaining({
      approvalId, requestedBy: 'requester-1', status: 'PENDING',
    }), { session: state.session });
    expect(state.insertAudit).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.approval.request', actorId: 'requester-1', targetId: approvalId,
    }), { session: state.session });
    expect(state.session.endSession).toHaveBeenCalled();
  });

  it('aborts request persistence when the transaction-bound audit insert fails', async () => {
    const state = setup();
    state.insertAudit.mockRejectedValue(new Error('audit unavailable'));
    await expect(state.database.createPlatformAdminApprovalRequest({
      approvalId, requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', now, expiresAt: new Date(now.getTime() + 600_000),
      event: makeApprovalEvent('platform.approval.request', 'requester-1'),
    })).rejects.toThrow('audit unavailable');
    expect(state.session.withTransaction).toHaveBeenCalledTimes(1);
    expect(state.session.endSession).toHaveBeenCalled();
  });

  it('commits approval and rejection decisions with their matching audit event', async () => {
    for (const decision of ['APPROVED', 'REJECTED'] as const) {
      const state = setup();
      const operation = decision === 'APPROVED' ? 'platform.approval.approve' : 'platform.approval.reject';
      await expect(state.database.decidePlatformAdminApproval({
        approvalId, approverId: 'approver-1', decision, now,
        event: makeApprovalEvent(operation, 'approver-1'),
      })).resolves.toBe(true);
      expect(state.updateApproval).toHaveBeenCalledWith(expect.objectContaining({
        approvalId, requestedBy: { $ne: 'approver-1' }, status: 'PENDING', expiresAt: { $gt: now },
      }), { $set: { status: decision, ...(decision === 'APPROVED' ? { approvedBy: 'approver-1' } : {}) } }, { session: state.session });
      expect(state.insertAudit).toHaveBeenCalledWith(expect.objectContaining({ operation, actorId: 'approver-1' }), { session: state.session });
    }
  });

  it('rejects unsupported decision values at the persistence boundary', async () => {
    const state = setup();
    await expect(state.database.decidePlatformAdminApproval({
      approvalId, approverId: 'approver-1', decision: 'PENDING' as never, now,
      event: makeApprovalEvent('platform.approval.reject', 'approver-1'),
    })).resolves.toBe(false);
    expect(state.updateApproval).not.toHaveBeenCalled();
    expect(state.insertAudit).not.toHaveBeenCalled();
  });

  it('does not emit success evidence when no pending decision is changed', async () => {
    const state = setup(0);
    await expect(state.database.decidePlatformAdminApproval({
      approvalId, approverId: 'approver-1', decision: 'REJECTED', now,
      event: makeApprovalEvent('platform.approval.reject', 'approver-1'),
    })).resolves.toBe(false);
    expect(state.insertAudit).not.toHaveBeenCalled();
  });

  it('rejects approval lifecycle events from the generic non-transactional audit append path', async () => {
    const state = setup();
    await expect(state.database.appendPlatformAuditEvent(makeApprovalEvent('platform.approval.request', 'requester-1')))
      .rejects.toThrow('Platform audit event violates the platform evidence contract');
    expect(state.insertAudit).not.toHaveBeenCalled();
  });

  it('aborts an approval decision when its transaction-bound audit insert fails', async () => {
    const state = setup();
    state.insertAudit.mockRejectedValue(new Error('audit unavailable'));
    await expect(state.database.decidePlatformAdminApproval({
      approvalId, approverId: 'approver-1', decision: 'APPROVED', now,
      event: makeApprovalEvent('platform.approval.approve', 'approver-1'),
    })).rejects.toThrow('audit unavailable');
    expect(state.session.endSession).toHaveBeenCalled();
  });

  it('does not emit consumption evidence when no approved request is consumed', async () => {
    const state = setup(0);
    await expect(state.database.consumePlatformAdminApproval({
      approvalId, requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', now,
      event: makeApprovalEvent('platform.approval.consume', 'requester-1'),
    })).resolves.toBe(false);
    expect(state.insertAudit).not.toHaveBeenCalled();
  });

  it('aborts approval consumption when its transaction-bound audit insert fails', async () => {
    const state = setup();
    state.insertAudit.mockRejectedValue(new Error('audit unavailable'));
    await expect(state.database.consumePlatformAdminApproval({
      approvalId, requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', now,
      event: makeApprovalEvent('platform.approval.consume', 'requester-1'),
    })).rejects.toThrow('audit unavailable');
    expect(state.session.endSession).toHaveBeenCalled();
  });

  it('consumes an approved request and records consumption in the same transaction', async () => {
    const state = setup();
    await expect(state.database.consumePlatformAdminApproval({
      approvalId, requestedBy: 'requester-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-1', now,
      event: makeApprovalEvent('platform.approval.consume', 'requester-1'),
    })).resolves.toBe(true);
    expect(state.updateApproval).toHaveBeenCalledWith(expect.objectContaining({
      approvalId, requestedBy: 'requester-1', status: 'APPROVED',
      expiresAt: { $gt: now }, consumedAt: { $exists: false },
    }), { $set: { status: 'CONSUMED', consumedAt: now } }, { session: state.session });
    expect(state.insertAudit).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'platform.approval.consume', actorId: 'requester-1',
    }), { session: state.session });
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
    const updateGrant = jest.fn().mockResolvedValue({ modifiedCount: 1 });
    const insertAudit = jest.fn().mockResolvedValue({ acknowledged: true });
    const session = {
      withTransaction: jest.fn(async (callback: () => Promise<unknown>) => callback()),
      endSession: jest.fn().mockResolvedValue(undefined),
    };
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db; client: unknown }).database = {
      collection: jest.fn((name: string) => name === 'platform_admin_grants'
        ? { insertOne: insertGrant, updateOne: updateGrant }
        : { insertOne: insertAudit }),
    } as unknown as Db;
    (database as unknown as { client: { startSession: () => typeof session } }).client = {
      startSession: jest.fn().mockReturnValue(session),
    };
    return { database, insertGrant, updateGrant, insertAudit, session };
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


describe('MongoDatabaseService tenant demo fixture read boundary', () => {
  const datasetId = '123e4567-e89b-42d3-a456-426614174000';
  const dataset = {
    datasetId, name: 'ULMS autonomous test fixtures', description: 'Fictional data', environment: 'TEST',
    records: [{ fixtureId: 'demo-student-001', entityType: 'student', demoOnly: true,
      displayName: 'Avery Example', attributes: { studentNumber: 'DEMO-STU-001', email: 'avery@example.invalid' } }],
  };

  it('queries only enabled and visible TEST/SANDBOX datasets and returns validated demo records', async () => {
    const findOne = jest.fn().mockResolvedValue(dataset);
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ findOne }),
    } as unknown as Db;
    await expect(database.findConsumableDemoDataDataset(datasetId)).resolves.toEqual(dataset);
    expect(findOne).toHaveBeenCalledWith({
      datasetId, enabled: true, hidden: false, environment: { $in: ['TEST', 'SANDBOX'] },
    }, { projection: { _id: 0, datasetId: 1, name: 1, description: 1, environment: 1, records: 1 } });
  });

  it('rejects unavailable or malformed fixture datasets and invalid identifiers', async () => {
    const findOne = jest.fn().mockResolvedValue(null);
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ findOne }),
    } as unknown as Db;
    await expect(database.findConsumableDemoDataDataset(datasetId)).resolves.toBeNull();
    findOne.mockResolvedValue({ ...dataset, records: [{ ...dataset.records[0], demoOnly: false }] });
    await expect(database.findConsumableDemoDataDataset(datasetId)).resolves.toBeNull();
    findOne.mockResolvedValue({ ...dataset, records: [{ ...dataset.records[0], attributes: { password: 'not-allowed' } }] });
    await expect(database.findConsumableDemoDataDataset(datasetId)).resolves.toBeNull();
    findOne.mockResolvedValue({ ...dataset, records: [{ ...dataset.records[0], attributes: { emailAddress: 'real-person@example.com' } }] });
    await expect(database.findConsumableDemoDataDataset(datasetId)).resolves.toBeNull();
    findOne.mockResolvedValue({ ...dataset, records: [{ ...dataset.records[0], attributes: { birthDate: '2000-01-01' } }] });
    await expect(database.findConsumableDemoDataDataset(datasetId)).resolves.toBeNull();
    await expect(database.findConsumableDemoDataDataset('invalid')).resolves.toBeNull();
    expect(findOne).toHaveBeenCalledTimes(5);
  });
});


describe('MongoDatabaseService tenant authorization policy lookup', () => {
  const input = {
    action: 'demo_data.consume',
    subject: { actorId: 'actor-1', membershipId: 'membership-1', roleIds: ['student'] },
    context: { tenantId: 'tenant-a', requestId: 'request-1' },
    resource: { tenantId: 'tenant-a', type: 'demo_dataset', id: 'dataset-1', attributes: { enabled: true, hidden: false } },
  };

  it('binds lookup to trusted tenant/action/resource and prioritizes DENY before the bounded result limit', async () => {
    const rows = [{ id: 'deny-1', effect: 'DENY', action: input.action, resourceType: 'demo_dataset' }];
    const toArray = jest.fn().mockResolvedValue(rows);
    const limit = jest.fn().mockReturnValue({ toArray });
    const sort = jest.fn().mockReturnValue({ limit });
    const find = jest.fn().mockReturnValue({ sort });
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ find }),
    } as unknown as Db;
    const now = new Date('2026-11-29T12:00:00.000Z');
    await expect(database.findAuthorizationPolicies(input, now)).resolves.toEqual(rows);
    expect(find).toHaveBeenCalledWith({
      tenantId: 'tenant-a', status: 'ACTIVE', action: 'demo_data.consume',
      resourceType: 'demo_dataset', validFrom: { $lte: now }, validUntil: { $gt: now },
    }, { projection: { _id: 0, id: 1, effect: 1, action: 1, resourceType: 1, roleIds: 1, conditions: 1 } });
    expect(sort).toHaveBeenCalledWith({ effect: -1, id: 1 });
    expect(limit).toHaveBeenCalledWith(100);
  });

  it('returns no policies for malformed tenant/action/resource or clock input', async () => {
    const find = jest.fn();
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ find }),
    } as unknown as Db;
    await expect(database.findAuthorizationPolicies({ ...input, context: { tenantId: '  ' } } as typeof input)).resolves.toEqual([]);
    await expect(database.findAuthorizationPolicies(input, new Date(Number.NaN))).resolves.toEqual([]);
    expect(find).not.toHaveBeenCalled();
  });
});


describe('MongoDatabaseService Master Admin Dashboard read model', () => {
  const now = new Date('2026-11-29T12:00:00.000Z');

  it('returns aggregate counts only and binds active records to the evaluation window', async () => {
    const calls: Array<{ collection: string; query: Record<string, unknown>; options: { maxTimeMS: number; limit: number } }> = [];
    const collections = new Map<string, { countDocuments: jest.Mock }>();
    const database = new MongoDatabaseService();
    const db = {
      collection: jest.fn((name: string) => {
        if (!collections.has(name)) {
          collections.set(name, {
            countDocuments: jest.fn((query: Record<string, unknown>, options: { maxTimeMS: number; limit: number }) => {
              calls.push({ collection: name, query, options });
              if (name === 'platform_admin_grants') return Promise.resolve(4);
              if (name === 'platform_admin_approvals') return Promise.resolve(2);
              if (name === 'tenant_memberships') return Promise.resolve(9);
              if (name === 'platform_audit_events') {
                return Promise.resolve(query.outcome === 'SUCCESS' ? 20 : query.outcome === 'DENIED' ? 4 : 2);
              }
              if (name === 'platform_demo_datasets') {
                if (query.enabled === true) return Promise.resolve(7);
                if (query.enabled === false) return Promise.resolve(5);
                if (query.hidden === true) return Promise.resolve(3);
                if (query.hidden === false) return Promise.resolve(9);
                if (query.environment === 'TEST') return Promise.resolve(8);
                if (query.environment === 'SANDBOX') return Promise.resolve(4);
                return Promise.resolve(12);
              }
              return Promise.resolve(0);
            }),
          });
        }
        return collections.get(name)!;
      }),
    };
    (database as unknown as { database: Db }).database = db as unknown as Db;

    await expect(database.getMasterAdminDashboardCounts(now)).resolves.toEqual({
      activePlatformGrants: 4,
      pendingPlatformApprovals: 2,
      activeTenantMemberships: 9,
      demoDatasets: { total: 12, enabled: 7, disabled: 5, hidden: 3, visible: 9, test: 8, sandbox: 4 },
      platformAdminActions: { success: 20, denied: 4, failure: 2 },
    });
    expect(calls).toHaveLength(13);
    expect(calls.every(call => call.options.maxTimeMS === 5_000)).toBe(true);
    expect(calls.filter(call => call.collection !== 'tenant_memberships').every(call => call.options.limit === 100_001)).toBe(true);
    expect(calls.filter(call => call.collection === 'tenant_memberships').every(call => call.options.limit === 1_000_001)).toBe(true);
    expect(calls).toContainEqual({
      collection: 'platform_admin_grants',
      query: { status: 'ACTIVE', validFrom: { $lte: now }, validUntil: { $gt: now } },
      options: { maxTimeMS: 5_000, limit: 100_001 },
    });
    expect(calls).toContainEqual({
      collection: 'tenant_memberships',
      query: { status: 'ACTIVE', validFrom: { $lte: now }, validUntil: { $gt: now } },
      options: { maxTimeMS: 5_000, limit: 1_000_001 },
    });
    expect(calls).toContainEqual({
      collection: 'platform_admin_approvals',
      query: { status: 'PENDING', expiresAt: { $gt: now } },
      options: { maxTimeMS: 5_000, limit: 100_001 },
    });
    expect(calls).toContainEqual({
      collection: 'platform_audit_events',
      query: { action: 'platform.admin_action', outcome: 'DENIED' },
      options: { maxTimeMS: 5_000, limit: 100_001 },
    });
  });

  it('rejects dashboard counts that exceed bounded aggregate limits', async () => {
    const countDocuments = jest.fn().mockResolvedValue(100_001);
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ countDocuments }),
    } as unknown as Db;
    await expect(database.getMasterAdminDashboardCounts(now))
      .rejects.toThrow('Master Admin Dashboard aggregate exceeds its verified result bounds');
    expect(countDocuments).toHaveBeenCalledTimes(13);
    expect(countDocuments).toHaveBeenCalledWith(expect.any(Object), { maxTimeMS: 5_000, limit: 100_001 });
  });

  it('rejects invalid evaluation time before accessing collections', async () => {
    const collection = jest.fn();
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = { collection } as unknown as Db;
    await expect(database.getMasterAdminDashboardCounts(new Date(Number.NaN)))
      .rejects.toThrow('Master Admin Dashboard query requires a valid evaluation time');
    expect(collection).not.toHaveBeenCalled();
  });
});


describe('MongoDatabaseService transaction-bound institutional resource reads', () => {
  const context = () => {
    const tenant = new TenantRequestContext();
    tenant.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['lecturer'],
    });
    return tenant;
  };

  it('passes the caller transaction session to active institutional resource lookup', async () => {
    const findOne = jest.fn().mockResolvedValue(null);
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ findOne }),
    } as unknown as Db;
    const session = { id: 'transaction-session' } as never;
    await database.findTenantInstitutionalResource(
      '123e4567-e89b-42d3-a456-426614174099', context(), session,
    );
    expect(findOne).toHaveBeenCalledWith(
      { $and: [{ resourceId: '123e4567-e89b-42d3-a456-426614174099', status: 'ACTIVE' }, { tenantId: 'tenant-a' }] },
      { projection: { _id: 0, tenantId: 1, resourceId: 1, resourceType: 1, status: 1, attributes: 1 }, session },
    );
  });

  it('passes the caller transaction session to the bounded active enrollment roster query', async () => {
    const toArray = jest.fn().mockResolvedValue([]);
    const cursor = {
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      toArray,
    };
    const limit = cursor.limit;
    const find = jest.fn().mockReturnValue(cursor);
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ find }),
    } as unknown as Db;
    const session = { id: 'transaction-session' } as never;
    await database.listTenantInstitutionalResources(
      'enrollment', '123e4567-e89b-42d3-a456-426614174000', context(), 201, session,
    );
    expect(find).toHaveBeenCalledWith(
      { $and: [
        { resourceType: 'enrollment', status: 'ACTIVE', 'attributes.parentResourceId': '123e4567-e89b-42d3-a456-426614174000' },
        { tenantId: 'tenant-a' },
      ] },
      { projection: { _id: 0, tenantId: 1, resourceId: 1, resourceType: 1, status: 1, attributes: 1 }, session },
    );
    expect(limit).toHaveBeenCalledWith(201);
  });
});


describe('MongoDB duplicate-key error boundary', () => {
  it('recognises duplicate-key errors without exposing driver imports to domain services', () => {
    const duplicate = Object.assign(new Error('duplicate key'), { code: 11000 });
    const other = Object.assign(new Error('other database error'), { code: 11001 });
    expect(isMongoDuplicateKeyError(duplicate)).toBe(true);
    expect(isMongoDuplicateKeyError(other)).toBe(false);
    expect(isMongoDuplicateKeyError({ code: 11000 })).toBe(false);
    expect(isMongoDuplicateKeyError(new Error('ordinary error'))).toBe(false);
  });
});
