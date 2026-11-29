import { Db } from 'mongodb';
import {
  applyTenantAuditSchemaMigration,
  TENANT_AUDIT_COLLECTION,
} from './tenant-audit-events-20261128';

function makeDatabase(options?: { exists?: boolean; invalid?: boolean }) {
  const events = {
    findOne: jest.fn().mockResolvedValue(options?.invalid ? { _id: 'invalid' } : null),
    createIndex: jest.fn().mockResolvedValue('audit-index'),
    aggregate: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue([]) }),
  };
  const db = {
    listCollections: jest.fn().mockReturnValue({
      hasNext: jest.fn().mockResolvedValue(options?.exists ?? false),
    }),
    createCollection: jest.fn().mockResolvedValue({}),
    collection: jest.fn().mockReturnValue(events),
    command: jest.fn().mockResolvedValue({ ok: 1 }),
  } as unknown as Db;
  return { db, events };
}

describe('tenant audit schema migration', () => {
  it('creates a strict validated audit collection and query indexes', async () => {
    const { db, events } = makeDatabase();
    const createCollection = (db as unknown as { createCollection: jest.Mock }).createCollection;
    const command = (db as unknown as { command: jest.Mock }).command;
    await applyTenantAuditSchemaMigration(db);
    expect(createCollection).toHaveBeenCalledWith(
      TENANT_AUDIT_COLLECTION,
      expect.objectContaining({
        validationLevel: 'strict',
        validationAction: 'error',
        validator: expect.objectContaining({ $jsonSchema: expect.any(Object) }),
      }),
    );
    expect(command).toHaveBeenCalledWith(expect.objectContaining({ collMod: TENANT_AUDIT_COLLECTION }));
    expect(events.createIndex).toHaveBeenCalledTimes(3);
    expect(events.createIndex).toHaveBeenCalledWith(
      { eventId: 1 }, expect.objectContaining({ unique: true }),
    );
    expect(events.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, occurredAt: -1 }, expect.any(Object),
    );
    expect(events.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, actorId: 1, occurredAt: -1 }, expect.any(Object),
    );
  });

  it('preflights existing audit data before changing the validator', async () => {
    const { db, events } = makeDatabase({ exists: true });
    const command = (db as unknown as { command: jest.Mock }).command;
    await applyTenantAuditSchemaMigration(db);
    expect(events.findOne).toHaveBeenCalledWith({ $nor: [{ $jsonSchema: expect.any(Object) }] });
    expect(command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: TENANT_AUDIT_COLLECTION,
      validationLevel: 'strict',
      validationAction: 'error',
    }));
  });

  it('blocks duplicate event identifiers before installing unique indexes', async () => {
    const { db, events } = makeDatabase();
    events.aggregate.mockReturnValue({
      toArray: jest.fn().mockResolvedValue([{ _id: 'duplicate-event', count: 2 }]),
    });
    await expect(applyTenantAuditSchemaMigration(db)).rejects.toThrow(
      'duplicate event identifiers detected',
    );
    expect(events.createIndex).not.toHaveBeenCalled();
  });

  it('blocks malformed existing audit data without changing it', async () => {
    const { db, events } = makeDatabase({ exists: true, invalid: true });
    const command = (db as unknown as { command: jest.Mock }).command;
    await expect(applyTenantAuditSchemaMigration(db)).rejects.toThrow(
      'existing records violate the required audit schema',
    );
    expect(command).not.toHaveBeenCalled();
    expect(events.createIndex).not.toHaveBeenCalled();
  });
});
