import { Db } from 'mongodb';
import {
  applyPlatformAdminApprovalLifecycleMigration,
  PLATFORM_ADMIN_APPROVAL_LIFECYCLE_MIGRATION_VERSION,
} from './platform-admin-approval-lifecycle-20261129';

describe('platform administrator approval lifecycle migration', () => {
  it('adds the pending state and dedicated approval permission after legacy preflight', async () => {
    const grants = { findOne: jest.fn().mockResolvedValue(null), createIndex: jest.fn() };
    const approvals = { findOne: jest.fn().mockResolvedValue(null), createIndex: jest.fn() };
    const db = {
      collection: jest.fn((name: string) => name === 'platform_admin_grants' ? grants : approvals),
      command: jest.fn().mockResolvedValue({ ok: 1 }),
    } as unknown as Db;
    await applyPlatformAdminApprovalLifecycleMigration(db);
    expect(PLATFORM_ADMIN_APPROVAL_LIFECYCLE_MIGRATION_VERSION).toBe('202611290004');
    expect(db.command).toHaveBeenCalledTimes(2);
    expect(db.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_admin_grants', validationLevel: 'strict', validationAction: 'error',
    }));
    expect(db.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: 'platform_admin_approvals', validationLevel: 'strict', validationAction: 'error',
    }));
    expect(approvals.createIndex).toHaveBeenCalledWith(
      { status: 1, expiresAt: 1, requestedBy: 1 },
      expect.objectContaining({ name: 'platform_admin_approval_pending_lookup' }),
    );
  });

  it('does not modify strict validators when existing grant records fail preflight', async () => {
    const grants = { findOne: jest.fn().mockResolvedValue({ _id: 'legacy-invalid' }) };
    const approvals = { findOne: jest.fn().mockResolvedValue(null) };
    const db = {
      collection: jest.fn((name: string) => name === 'platform_admin_grants' ? grants : approvals),
      command: jest.fn(),
    } as unknown as Db;
    await expect(applyPlatformAdminApprovalLifecycleMigration(db)).rejects.toThrow(
      'existing grant records violate the extended schema',
    );
    expect(db.command).not.toHaveBeenCalled();
  });
});
