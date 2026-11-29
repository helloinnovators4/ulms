import { Db } from 'mongodb';
import { applyPlatformAdminApprovalAuditMigration, PLATFORM_ADMIN_APPROVAL_AUDIT_MIGRATION_VERSION } from './platform-admin-approval-audit-coupling-20261129';

describe('platform approval audit migration', () => {
  const setup = (invalid = false, strict = true) => {
    const validator = { $jsonSchema: { properties: {
      operation: { enum: ['audit.read', 'platform.admin_action'] },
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
    return { db, findOne, command };
  };

  it('extends the strict audit enum additively after preflighting existing records', async () => {
    const state = setup();
    await applyPlatformAdminApprovalAuditMigration(state.db);
    expect(PLATFORM_ADMIN_APPROVAL_AUDIT_MIGRATION_VERSION).toBe('202611290007');
    expect(state.findOne).toHaveBeenCalledWith({ $nor: [{ $jsonSchema: expect.objectContaining({
      properties: expect.objectContaining({ operation: expect.any(Object), targetType: expect.any(Object) }),
    }) }] });
    expect(state.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_audit_events', validationLevel: 'strict', validationAction: 'error',
      validator: expect.objectContaining({ $jsonSchema: expect.any(Object) }),
    }));
    const proposed = state.command.mock.calls[0][0].validator.$jsonSchema.properties.operation.enum;
    expect(proposed).toEqual(expect.arrayContaining([
      'platform.approval.request', 'platform.approval.approve', 'platform.approval.reject', 'platform.approval.consume',
    ]));
  });

  it('fails closed before DDL when strict validation is unavailable or legacy records fail preflight', async () => {
    const invalid = setup(true);
    await expect(applyPlatformAdminApprovalAuditMigration(invalid.db)).rejects.toThrow('existing platform audit records fail preflight');
    expect(invalid.command).not.toHaveBeenCalled();
    const nonStrict = setup(false, false);
    await expect(applyPlatformAdminApprovalAuditMigration(nonStrict.db)).rejects.toThrow('existing strict platform audit validator');
    expect(nonStrict.command).not.toHaveBeenCalled();
  });
});
