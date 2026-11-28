import { MongoDatabaseService } from './mongo-database.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { PlatformAuditEvent } from '../security/platform-audit-event.types';
import { createPlatformAuditIntegrityHash } from '../security/platform-audit-event-integrity';
import { createAuditIntegrityHash } from '../security/audit-event-integrity';
import { TenantAuditEventPayload } from '../security/audit-event.types';
import { Db, MongoClient } from 'mongodb';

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
    await expect(new MongoDatabaseService().onModuleInit()).rejects.toThrow('MONGODB_URI is required in production');
  });

  it('rejects unsupported URI schemes', async () => {
    process.env.MONGODB_URI = 'https://example.invalid/database';
    process.env.NODE_ENV = 'test';
    await expect(new MongoDatabaseService().onModuleInit()).rejects.toThrow('MONGODB_URI must use mongodb:// or mongodb+srv://');
  });

  it('rejects malformed MongoDB URIs without exposing the connection string', async () => {
    process.env.MONGODB_URI = 'mongodb://[malformed/database';
    process.env.NODE_ENV = 'test';
    await expect(new MongoDatabaseService().onModuleInit()).rejects.toThrow('MONGODB_URI is invalid');
  });

  it('requires an explicit database name', async () => {
    process.env.MONGODB_URI = 'mongodb://localhost:27017';
    delete process.env.MONGODB_DATABASE;
    process.env.NODE_ENV = 'test';
    await expect(new MongoDatabaseService().onModuleInit()).rejects.toThrow('MONGODB_DATABASE or a safe database name in MONGODB_URI is required');
  });

  it('does not expose MongoDB URI credentials when the connection fails', async () => {
    const savedUri = process.env.MONGODB_URI;
    const savedNodeEnv = process.env.NODE_ENV;
    process.env.MONGODB_URI = 'mongodb://sensitive-user:sensitive-password@localhost:27017/ulms';
    process.env.NODE_ENV = 'test';
    const connect = jest.spyOn(MongoClient.prototype, 'connect').mockRejectedValue(new Error('sensitive-password leaked by driver'));
    const close = jest.spyOn(MongoClient.prototype, 'close').mockResolvedValue(undefined);
    try {
      const error = await new MongoDatabaseService().onModuleInit().then(
        () => new Error('expected connection failure'),
        (reason: unknown) => reason as Error,
      );
      expect(error.message).toBe('ULMS could not connect to MongoDB; verify database availability and configuration');
      expect(error.stack).not.toContain('sensitive-password');
      expect(error.cause).toBeUndefined();
    } finally {
      connect.mockRestore();
      close.mockRestore();
      if (savedUri === undefined) delete process.env.MONGODB_URI;
      else process.env.MONGODB_URI = savedUri;
      if (savedNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = savedNodeEnv;
    }
  });
});

describe('MongoDatabaseService audit write boundaries', () => {
  const makePlatformEvent = (overrides: Partial<PlatformAuditEvent> = {}): PlatformAuditEvent => {
    const payload = {
      schemaVersion: 1 as const,
      eventId: '123e4567-e89b-42d3-a456-426614174000',
      occurredAt: new Date(),
      action: 'authentication.succeeded' as const,
      outcome: 'SUCCESS' as const,
      actorId: 'actor-1',
      ...overrides,
    };
    return { ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) };
  };

  const withDatabase = (insertOne: jest.Mock) => {
    const database = new MongoDatabaseService();
    (database as unknown as { database: Db }).database = {
      collection: jest.fn().mockReturnValue({ insertOne }),
    } as unknown as Db;
    return database;
  };

  it('inserts valid platform authentication evidence into the separate platform collection', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = withDatabase(insertOne);
    const event = makePlatformEvent();
    await database.appendPlatformAuditEvent(event);
    expect(insertOne).toHaveBeenCalledWith({ ...event });
  });

  it('inserts failed tenant selection evidence with verified actor attribution only', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = withDatabase(insertOne);
    const event = makePlatformEvent({
      action: 'tenant.membership_selection.failed', outcome: 'FAILURE',
      reasonCode: 'MEMBERSHIP_NOT_AVAILABLE',
    });
    await database.appendPlatformAuditEvent(event);
    expect(insertOne).toHaveBeenCalledWith({ ...event });
  });

  it('rejects platform audit records whose digest does not match the event payload', async () => {
    const insertOne = jest.fn();
    const database = withDatabase(insertOne);
    const valid = makePlatformEvent();
    const invalid = { ...valid, actorId: 'changed-after-hash' };
    await expect(database.appendPlatformAuditEvent(invalid)).rejects.toThrow('platform security evidence contract');
    expect(insertOne).not.toHaveBeenCalled();
  });

  it('rejects inconsistent or unverified platform attribution before writing', async () => {
    const insertOne = jest.fn();
    const database = withDatabase(insertOne);
    await expect(database.appendPlatformAuditEvent(makePlatformEvent({
      action: 'authentication.failed', outcome: 'FAILURE', actorId: 'unverified',
      reasonCode: 'INVALID_OR_EXPIRED_TOKEN',
    }))).rejects.toThrow('platform security evidence contract');
    await expect(database.appendPlatformAuditEvent(makePlatformEvent({
      action: 'tenant.membership_selection.failed', outcome: 'FAILURE',
      actorId: undefined, reasonCode: 'MEMBERSHIP_NOT_AVAILABLE',
    }))).rejects.toThrow('platform security evidence contract');
    expect(insertOne).not.toHaveBeenCalled();
  });

  it('requires valid tenant audit integrity evidence in addition to trusted attribution', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = withDatabase(insertOne);
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: [],
    });
    const payload: TenantAuditEventPayload = {
      schemaVersion: 1, eventId: '123e4567-e89b-42d3-a456-426614174001',
      occurredAt: new Date(), tenantId: 'tenant-a', actorId: 'actor-1',
      membershipId: 'membership-1', action: 'record.created', resourceType: 'record',
      outcome: 'SUCCESS',
    };
    const event = { ...payload, integrityHash: createAuditIntegrityHash(payload) };
    await database.appendTenantAuditEvent(event, context);
    await expect(database.appendTenantAuditEvent({ ...event, action: 'record.deleted' }, context))
      .rejects.toThrow('verified request context');
    expect(insertOne).toHaveBeenCalledTimes(1);
  });
});
