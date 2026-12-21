import { Db } from 'mongodb';
import {
  applyPlatformIntegrationGovernanceMigration,
  PLATFORM_INTEGRATION_GOVERNANCE_MIGRATION_VERSION,
} from './platform-integration-governance-20261221';

function makeDatabase(invalidCollection?: string) {
  type TestValidator = { $jsonSchema: { properties: Record<string, { enum: string[] }> } };
  const validators: Record<string, TestValidator> = {
    platform_admin_grants: { $jsonSchema: { properties: { permission: { enum: ['platform.grant.manage', 'audit.read'] } } } },
    platform_admin_approvals: { $jsonSchema: { properties: {
      operation: { enum: ['platform.grant.issue', 'audit.read'] },
      targetType: { enum: ['identity', 'audit'] },
    } } },
    platform_audit_events: { $jsonSchema: { properties: {
      operation: { enum: ['platform.grant.issue', 'audit.read'] },
      targetType: { enum: ['identity', 'audit'] },
    } } },
  };
  const collMod = jest.fn().mockResolvedValue({ ok: 1 });
  const db = {
    listCollections: jest.fn(({ name }: { name: string }) => ({
      next: jest.fn().mockResolvedValue({
        options: { validator: validators[name], validationLevel: 'strict', validationAction: 'error' },
      }),
    })),
    collection: jest.fn((name: string) => ({
      findOne: jest.fn().mockResolvedValue(invalidCollection === name ? { invalid: true } : null),
    })),
    command: collMod,
  } as unknown as Db;
  return { db, collMod, validators };
}

describe('platform integration governance schema migration', () => {
  it('extends grant, approval and audit validators additively', async () => {
    const { db, collMod } = makeDatabase();
    await expect(applyPlatformIntegrationGovernanceMigration(db)).resolves.toBeUndefined();
    expect(PLATFORM_INTEGRATION_GOVERNANCE_MIGRATION_VERSION).toBe('202612210001');
    const applied = new Map(collMod.mock.calls.map(([command]) => [command.collMod, command.validator.$jsonSchema.properties]));
    expect(applied.get('platform_admin_grants')?.permission.enum).toContain('platform.integration.manage');
    expect(applied.get('platform_admin_grants')?.permission.enum).toContain('platform.infrastructure.manage');
    expect(applied.get('platform_admin_approvals')?.operation.enum).toContain('platform.integration.activate');
    expect(applied.get('platform_admin_approvals')?.targetType.enum).toContain('integration_provider');
    expect(applied.get('platform_audit_events')?.operation.enum).toContain('platform.infrastructure.read');
    expect(applied.get('platform_audit_events')?.targetType.enum).toContain('infrastructure_service');
    expect(collMod).toHaveBeenCalledTimes(3);
  });

  it('preflights all collections before changing any validator', async () => {
    const { db, collMod } = makeDatabase('platform_audit_events');
    await expect(applyPlatformIntegrationGovernanceMigration(db)).rejects.toThrow(/schema preflight/);
    expect(collMod).not.toHaveBeenCalled();
  });

  it('fails closed when an existing collection does not have a strict validator', async () => {
    const { db, collMod } = makeDatabase();
    (db.listCollections as jest.Mock).mockImplementation(() => ({
      next: jest.fn().mockResolvedValue({
        options: { validator: {}, validationLevel: 'moderate', validationAction: 'warn' },
      }),
    }));
    await expect(applyPlatformIntegrationGovernanceMigration(db)).rejects.toThrow(/strict validator/);
    expect(collMod).not.toHaveBeenCalled();
  });
});
