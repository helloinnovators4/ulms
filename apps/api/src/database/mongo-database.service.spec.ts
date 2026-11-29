import { MongoDatabaseService } from './mongo-database.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { PlatformAuditEvent } from '../security/platform-audit-event.types';
import { createPlatformAuditIntegrityHash } from '../security/platform-audit-event-integrity';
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
