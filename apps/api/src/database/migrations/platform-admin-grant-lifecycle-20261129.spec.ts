import { Db } from 'mongodb';
import {
  applyPlatformAdminGrantLifecycleMigration,
  PLATFORM_ADMIN_GRANT_LIFECYCLE_MIGRATION_VERSION,
} from './platform-admin-grant-lifecycle-20261129';

describe('platform administrator grant lifecycle migration', () => {
  const validatorFor = (name: string) => ({
    $jsonSchema: {
      properties: name === 'platform_admin_grants'
        ? { permission: { enum: ['audit.read'] }, status: { enum: ['ACTIVE', 'SUSPENDED', 'REVOKED'] } }
        : name === 'platform_admin_approvals'
          ? { operation: { enum: ['audit.read'] } }
          : { operation: { enum: ['platform.admin_action'] } },
    },
  });

  const setup = (invalidCollection?: string) => {
    const findOne = jest.fn((filter: unknown) => Promise.resolve(invalidCollection ? { _id: invalidCollection } : null));
    const createIndex = jest.fn().mockResolvedValue('index');
    const db = {
      listCollections: jest.fn(({ name }: { name: string }) => ({
        next: jest.fn().mockResolvedValue({ options: { validator: validatorFor(name), validationLevel: 'strict', validationAction: 'error' } }),
      })),
      collection: jest.fn(() => ({ findOne, createIndex, aggregate: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(false) })) })),
      command: jest.fn().mockResolvedValue({ ok: 1 }),
    } as unknown as Db;
    return { db, findOne, createIndex };
  };

  it('extends strict grant, approval and audit validators and creates unique grant references', async () => {
    const state = setup();
    await applyPlatformAdminGrantLifecycleMigration(state.db);
    expect(PLATFORM_ADMIN_GRANT_LIFECYCLE_MIGRATION_VERSION).toBe('202611290005');
    expect(state.db.command).toHaveBeenCalledTimes(3);
    expect(state.db.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_admin_grants', validationLevel: 'strict', validationAction: 'error',
    }));
    expect(state.db.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_admin_approvals', validationLevel: 'strict', validationAction: 'error',
    }));
    expect(state.db.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_audit_events', validationLevel: 'strict', validationAction: 'error',
    }));
    expect(state.createIndex).toHaveBeenCalledWith(
      { grantReference: 1 },
      expect.objectContaining({
        name: 'platform_admin_grant_reference_unique', unique: true,
        partialFilterExpression: { grantReference: { $type: 'string' } },
      }),
    );
  });

  it('does not modify any validator if the grant preflight finds invalid legacy data', async () => {
    const state = setup('platform_admin_grants');
    await expect(applyPlatformAdminGrantLifecycleMigration(state.db)).rejects.toThrow(
      'existing grant data fails preflight',
    );
    expect(state.db.command).not.toHaveBeenCalled();
  });
});
