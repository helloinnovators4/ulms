import { Db } from 'mongodb';
import {
  applyPlatformAdminAuthorizationMigration,
  PLATFORM_ADMIN_AUTHORIZATION_MIGRATION_VERSION,
} from './platform-admin-authorization-20261129';

describe('platform administrator authorization migration', () => {
  it('creates strict grant and approval collections and indexes', async () => {
    const grantIndexes = { createIndex: jest.fn().mockResolvedValue('grant-index') };
    const approvalIndexes = { createIndex: jest.fn().mockResolvedValue('approval-index') };
    const db = {
      listCollections: jest.fn().mockImplementation(() => ({ hasNext: jest.fn().mockResolvedValue(false) })),
      createCollection: jest.fn().mockResolvedValue({}),
      collection: jest.fn((name: string) => name === 'platform_admin_grants' ? grantIndexes : approvalIndexes),
    } as unknown as Db;
    await applyPlatformAdminAuthorizationMigration(db);
    expect(PLATFORM_ADMIN_AUTHORIZATION_MIGRATION_VERSION).toBe('202611290003');
    expect(db.createCollection).toHaveBeenCalledTimes(2);
    expect(db.createCollection).toHaveBeenCalledWith('platform_admin_grants', expect.objectContaining({
      validationLevel: 'strict', validationAction: 'error', validator: expect.any(Object),
    }));
    expect(grantIndexes.createIndex).toHaveBeenCalledWith(
      expect.objectContaining({ actorId: 1, permission: 1 }),
      expect.objectContaining({ name: 'platform_admin_grant_lookup' }),
    );
    expect(approvalIndexes.createIndex).toHaveBeenCalledWith(
      { approvalId: 1 }, expect.objectContaining({ unique: true }),
    );
  });

  it('preflights existing records before changing strict validators', async () => {
    const collection = { findOne: jest.fn().mockResolvedValue({ _id: 'invalid' }), createIndex: jest.fn() };
    const db = {
      listCollections: jest.fn().mockReturnValue({ hasNext: jest.fn().mockResolvedValue(true) }),
      collection: jest.fn().mockReturnValue(collection),
      command: jest.fn(),
    } as unknown as Db;
    await expect(applyPlatformAdminAuthorizationMigration(db)).rejects.toThrow('existing records violate');
    expect(db.command).not.toHaveBeenCalled();
  });
});
