import { Db } from 'mongodb';
import {
  applyPlatformMembershipFailureAuditMigration,
  PLATFORM_MEMBERSHIP_FAILURE_MIGRATION_VERSION,
} from './platform-audit-membership-failure-20261129';
import { PLATFORM_AUDIT_COLLECTION } from './platform-audit-events-20261128';

function makeDatabase(invalid = false) {
  const events = { findOne: jest.fn().mockResolvedValue(invalid ? { _id: 'invalid' } : null) };
  const db = {
    collection: jest.fn().mockReturnValue(events),
    command: jest.fn().mockResolvedValue({ ok: 1 }),
  } as unknown as Db;
  return { db, events };
}

describe('platform membership failure audit migration', () => {
  it('uses a new additive version and upgrades the existing strict validator', async () => {
    const { db } = makeDatabase();
    await applyPlatformMembershipFailureAuditMigration(db);
    expect(PLATFORM_MEMBERSHIP_FAILURE_MIGRATION_VERSION).toBe('202611290001');
    expect((db as unknown as { collection: jest.Mock }).collection).toHaveBeenCalledWith(PLATFORM_AUDIT_COLLECTION);
    const command = (db as unknown as { command: jest.Mock }).command;
    expect(command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: PLATFORM_AUDIT_COLLECTION, validationLevel: 'strict', validationAction: 'error',
      validator: expect.objectContaining({ $jsonSchema: expect.any(Object) }),
    }));
    const validator = command.mock.calls[0][0].validator.$jsonSchema;
    expect(validator.properties.action.enum).toContain('tenant.membership_selection.failed');
    expect(validator.properties.reasonCode.enum).toContain('MEMBERSHIP_LOOKUP_UNAVAILABLE');
    expect(validator.oneOf[1].properties.reasonCode.enum).toEqual([
      'MISSING_BEARER_TOKEN', 'MALFORMED_AUTHORIZATION_HEADER', 'INVALID_OR_EXPIRED_TOKEN',
    ]);
    expect(validator.oneOf[2].properties.reasonCode.enum).toEqual([
      'REQUEST_INVALID', 'NO_ACTIVE_MEMBERSHIP', 'AMBIGUOUS_OR_INVALID_MEMBERSHIP', 'MEMBERSHIP_LOOKUP_UNAVAILABLE',
    ]);
  });

  it('preflights existing records and does not modify an invalid collection', async () => {
    const { db } = makeDatabase(true);
    await expect(applyPlatformMembershipFailureAuditMigration(db)).rejects.toThrow('existing records violate');
    expect((db as unknown as { command: jest.Mock }).command).not.toHaveBeenCalled();
  });
});
