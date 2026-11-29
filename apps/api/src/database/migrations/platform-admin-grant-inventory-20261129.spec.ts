import { Db } from 'mongodb';
import {
  applyPlatformAdminGrantInventoryMigration,
  PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION,
} from './platform-admin-grant-inventory-20261129';

describe('platform grant inventory migration', () => {
  const setup = (options?: {
    invalidGrant?: boolean; duplicateGrant?: boolean; invalidAudit?: boolean; strict?: boolean;
  }) => {
    const grantValidator = { $jsonSchema: {
      required: ['actorId', 'permission', 'status', 'validFrom', 'validUntil'],
      properties: { grantReference: { bsonType: 'string', minLength: 36, maxLength: 36 } },
    } };
    const auditValidator = { $jsonSchema: { properties: {
      operation: { enum: ['audit.read', 'platform.admin_action', 'platform.approval.consume'] },
      targetType: { enum: ['audit', 'identity'] },
    } } };
    const grantFindOne = jest.fn().mockResolvedValue(options?.invalidGrant ? { _id: 'invalid-grant' } : null);
    const auditFindOne = jest.fn().mockResolvedValue(options?.invalidAudit ? { _id: 'invalid-audit' } : null);
    const hasNext = jest.fn().mockResolvedValue(options?.duplicateGrant ?? false);
    const aggregate = jest.fn().mockReturnValue({ hasNext });
    const createIndex = jest.fn().mockResolvedValue('grant-reference-index');
    const grants = { findOne: grantFindOne, aggregate, createIndex };
    const audit = { findOne: auditFindOne };
    const command = jest.fn().mockResolvedValue({ ok: 1 });
    const db = {
      listCollections: jest.fn(({ name }: { name: string }) => ({ next: jest.fn().mockResolvedValue({
        options: {
          validator: name === 'platform_admin_grants' ? grantValidator : auditValidator,
          validationLevel: options?.strict === false ? 'moderate' : 'strict',
          validationAction: 'error',
        },
      }) })),
      collection: jest.fn((name: string) => name === 'platform_admin_grants' ? grants : audit),
      command,
    } as unknown as Db;
    return { db, grantFindOne, auditFindOne, aggregate, hasNext, createIndex, command };
  };

  it('requires unique canonical grant references and extends the strict audit operation enum', async () => {
    const state = setup();
    await applyPlatformAdminGrantInventoryMigration(state.db);
    expect(PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION).toBe('202611290008');
    expect(state.grantFindOne).toHaveBeenCalledWith({ $nor: [{ $jsonSchema: expect.any(Object) }] });
    expect(state.aggregate).toHaveBeenCalled();
    expect(state.auditFindOne).toHaveBeenCalledWith({ $nor: [{ $jsonSchema: expect.any(Object) }] });
    expect(state.command).toHaveBeenCalledTimes(2);
    const grantValidator = state.command.mock.calls[0][0].validator.$jsonSchema;
    expect(grantValidator.required).toContain('grantReference');
    expect(grantValidator.properties.grantReference.pattern).toMatch(/0-9a-f/);
    const auditValidator = state.command.mock.calls[1][0].validator.$jsonSchema;
    expect(auditValidator.properties.operation.enum).toContain('platform.grant.read');
    expect(auditValidator.properties.targetType.enum).toContain('identity');
    expect(state.createIndex).toHaveBeenCalledWith({ grantReference: 1 }, expect.objectContaining({
      name: 'platform_admin_grant_reference_unique', unique: true,
    }));
  });

  it('fails closed before DDL when grants are invalid, references duplicate, audit is invalid, or validators are not strict', async () => {
    const invalidGrant = setup({ invalidGrant: true });
    await expect(applyPlatformAdminGrantInventoryMigration(invalidGrant.db)).rejects.toThrow('existing grants lack a valid unique cursor reference');
    expect(invalidGrant.command).not.toHaveBeenCalled();

    const duplicates = setup({ duplicateGrant: true });
    await expect(applyPlatformAdminGrantInventoryMigration(duplicates.db)).rejects.toThrow('duplicate grant references exist');
    expect(duplicates.command).not.toHaveBeenCalled();

    const invalidAudit = setup({ invalidAudit: true });
    await expect(applyPlatformAdminGrantInventoryMigration(invalidAudit.db)).rejects.toThrow('existing platform audit records fail preflight');
    expect(invalidAudit.command).not.toHaveBeenCalled();

    const nonStrict = setup({ strict: false });
    await expect(applyPlatformAdminGrantInventoryMigration(nonStrict.db)).rejects.toThrow('existing strict grant validator');
    expect(nonStrict.command).not.toHaveBeenCalled();
  });
});
