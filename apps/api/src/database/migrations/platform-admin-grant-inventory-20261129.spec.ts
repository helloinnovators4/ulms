import { Db } from 'mongodb';
import {
  applyPlatformAdminGrantInventoryMigration,
  PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION,
} from './platform-admin-grant-inventory-20261129';

describe('platform grant inventory audit migration', () => {
  const setup = (invalid = false, strict = true) => {
    const validator = { $jsonSchema: { properties: {
      operation: { enum: ['audit.read', 'platform.admin_action', 'platform.approval.consume'] },
      targetType: { enum: ['audit', 'identity'] },
    } } };
    const findOne = jest.fn().mockResolvedValue(invalid ? { _id: 'legacy-invalid' } : null);
    const command = jest.fn().mockResolvedValue({ ok: 1 });
    const db = {
      listCollections: jest.fn(() => ({ next: jest.fn().mockResolvedValue({
        options: { validator, validationLevel: strict ? 'strict' : 'moderate', validationAction: 'error' },
      }) })),
      collection: jest.fn(() => ({ findOne })),
      command,
    } as unknown as Db;
    return { db, findOne, command, validator };
  };

  it('adds only the grant-read audit operation after strict legacy-record preflight', async () => {
    const state = setup();
    await applyPlatformAdminGrantInventoryMigration(state.db);
    expect(PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION).toBe('202611290008');
    expect(state.findOne).toHaveBeenCalledWith({ $nor: [{ $jsonSchema: expect.any(Object) }] });
    expect(state.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_audit_events', validationLevel: 'strict', validationAction: 'error',
    }));
    const proposed = state.command.mock.calls[0][0].validator.$jsonSchema;
    expect(proposed.properties.operation.enum).toContain('platform.grant.read');
    expect(proposed.properties.targetType.enum).toContain('identity');
    expect(proposed.properties.operation.enum).toContain('platform.approval.consume');
  });

  it('is idempotent and fails closed before DDL for non-strict or invalid legacy data', async () => {
    const repeat = setup();
    await applyPlatformAdminGrantInventoryMigration(repeat.db);
    await applyPlatformAdminGrantInventoryMigration(repeat.db);
    expect(repeat.command).toHaveBeenCalledTimes(2);
    const invalid = setup(true);
    await expect(applyPlatformAdminGrantInventoryMigration(invalid.db)).rejects.toThrow('existing platform audit records fail preflight');
    expect(invalid.command).not.toHaveBeenCalled();
    const nonStrict = setup(false, false);
    await expect(applyPlatformAdminGrantInventoryMigration(nonStrict.db)).rejects.toThrow('existing strict platform audit validator');
    expect(nonStrict.command).not.toHaveBeenCalled();
  });
});
