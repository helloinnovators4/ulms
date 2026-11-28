import { Db } from 'mongodb';
import { applyPlatformAuditSchemaMigration, PLATFORM_AUDIT_COLLECTION } from './platform-audit-events-20261128';

function makeDatabase(options?: { exists?: boolean; invalid?: boolean; duplicates?: unknown[] }) {
  const events = {
    findOne: jest.fn().mockResolvedValue(options?.invalid ? { _id: 'invalid' } : null),
    aggregate: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue(options?.duplicates ?? []) }),
    createIndex: jest.fn().mockResolvedValue('platform-audit-index'),
  };
  const db = {
    listCollections: jest.fn().mockReturnValue({ hasNext: jest.fn().mockResolvedValue(options?.exists ?? false) }),
    createCollection: jest.fn().mockResolvedValue({}),
    collection: jest.fn().mockReturnValue(events),
    command: jest.fn().mockResolvedValue({ ok: 1 }),
  } as unknown as Db;
  return { db, events };
}

describe('platform audit schema migration', () => {
  it('creates a strict collection with unique event and time/actor indexes and all bounded event types', async () => {
    const { db, events } = makeDatabase();
    await applyPlatformAuditSchemaMigration(db);
    const createCollection = (db as unknown as { createCollection: jest.Mock }).createCollection;
    expect(createCollection).toHaveBeenCalledWith(
      PLATFORM_AUDIT_COLLECTION,
      expect.objectContaining({ validationLevel: 'strict', validationAction: 'error', validator: expect.any(Object) }),
    );
    const validator = createCollection.mock.calls[0][1].validator.$jsonSchema;
    expect(validator.properties.action.enum).toContain('tenant.membership_selection.failed');
    expect(validator.properties.reasonCode.enum).toContain('MEMBERSHIP_LOOKUP_UNAVAILABLE');
    expect(validator.oneOf).toHaveLength(3);
    expect(events.createIndex).toHaveBeenCalledTimes(3);
    expect(events.createIndex).toHaveBeenCalledWith({ eventId: 1 }, expect.objectContaining({ unique: true }));
    expect((db as unknown as { command: jest.Mock }).command).toHaveBeenCalledWith(
      expect.objectContaining({ collMod: PLATFORM_AUDIT_COLLECTION }),
    );
  });

  it('preflights legacy data before modifying the collection', async () => {
    const { db, events } = makeDatabase({ exists: true, invalid: true });
    await expect(applyPlatformAuditSchemaMigration(db)).rejects.toThrow('existing records violate');
    expect((db as unknown as { command: jest.Mock }).command).not.toHaveBeenCalled();
    expect(events.createIndex).not.toHaveBeenCalled();
  });

  it('blocks duplicate event identifiers', async () => {
    const { db, events } = makeDatabase({ duplicates: [{ _id: 'duplicate', count: 2 }] });
    await expect(applyPlatformAuditSchemaMigration(db)).rejects.toThrow('duplicate event identifiers');
    expect(events.createIndex).not.toHaveBeenCalled();
  });
});
