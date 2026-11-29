import { Db } from 'mongodb';
import { applyPlatformMembershipAuditSchemaMigration } from './platform-membership-audit-events-20261128';

function makeDatabase(options?: { invalid?: boolean; duplicates?: unknown[] }) {
  const events = {
    findOne: jest.fn().mockResolvedValue(options?.invalid ? { _id: 'invalid' } : null),
    aggregate: jest.fn().mockReturnValue({ toArray: jest.fn().mockResolvedValue(options?.duplicates ?? []) }),
  };
  const db = {
    collection: jest.fn().mockReturnValue(events),
    command: jest.fn().mockResolvedValue({ ok: 1 }),
  } as unknown as Db;
  return { db, events };
}

describe('platform membership audit schema migration 004', () => {
  it('preflights and expands the existing platform event schema', async () => {
    const { db } = makeDatabase();
    await applyPlatformMembershipAuditSchemaMigration(db);
    const command = (db as unknown as { command: jest.Mock }).command;
    const validator = command.mock.calls[0][0].validator.$jsonSchema;
    expect(validator.properties.action.enum).toContain('tenant.membership_selection.failed');
    expect(validator.properties.reasonCode.enum).toContain('MEMBERSHIP_LOOKUP_UNAVAILABLE');
    expect(validator.oneOf).toHaveLength(3);
    expect(command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_audit_events', validationLevel: 'strict', validationAction: 'error',
    }));
  });

  it('blocks legacy records incompatible with the expanded schema before collMod', async () => {
    const { db } = makeDatabase({ invalid: true });
    await expect(applyPlatformMembershipAuditSchemaMigration(db)).rejects.toThrow('expanded platform audit schema');
    expect((db as unknown as { command: jest.Mock }).command).not.toHaveBeenCalled();
  });

  it('blocks duplicate event IDs before collMod', async () => {
    const { db } = makeDatabase({ duplicates: [{ _id: 'duplicate', count: 2 }] });
    await expect(applyPlatformMembershipAuditSchemaMigration(db)).rejects.toThrow('duplicate event identifiers');
    expect((db as unknown as { command: jest.Mock }).command).not.toHaveBeenCalled();
  });
});
