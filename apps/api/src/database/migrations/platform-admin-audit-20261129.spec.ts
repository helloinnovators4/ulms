import { Db } from 'mongodb';
import { applyPlatformAdminAuditMigration, PLATFORM_ADMIN_AUDIT_MIGRATION_VERSION } from './platform-admin-audit-20261129';
import { PLATFORM_AUDIT_COLLECTION } from './platform-audit-events-20261128';

function makeDatabase(invalid = false) {
  const events = { findOne: jest.fn().mockResolvedValue(invalid ? { _id: 'invalid' } : null) };
  const db = { collection: jest.fn().mockReturnValue(events), command: jest.fn().mockResolvedValue({ ok: 1 }) } as unknown as Db;
  return { db };
}

describe('platform administrator audit migration', () => {
  it('adds the privileged action contract without changing earlier migration versions', async () => {
    const { db } = makeDatabase();
    await applyPlatformAdminAuditMigration(db);
    expect(PLATFORM_ADMIN_AUDIT_MIGRATION_VERSION).toBe('202611290002');
    expect((db as unknown as { collection: jest.Mock }).collection).toHaveBeenCalledWith(PLATFORM_AUDIT_COLLECTION);
    const command = (db as unknown as { command: jest.Mock }).command;
    const validator = command.mock.calls[0][0].validator.$jsonSchema;
    expect(validator.properties.action.enum).toContain('platform.admin_action');
    expect(validator.properties.operation.enum).toContain('tenant.suspend');
    expect(validator.oneOf[3].required).toEqual(expect.arrayContaining(['actorId', 'operation', 'targetType', 'targetId']));
    expect(command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: PLATFORM_AUDIT_COLLECTION, validationLevel: 'strict', validationAction: 'error',
    }));
  });

  it('refuses to change the validator when existing records fail preflight', async () => {
    const { db } = makeDatabase(true);
    await expect(applyPlatformAdminAuditMigration(db)).rejects.toThrow('existing records violate');
    expect((db as unknown as { command: jest.Mock }).command).not.toHaveBeenCalled();
  });
});
