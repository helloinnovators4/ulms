import { Db } from 'mongodb';
import {
  applyStudentIdentityLinkRevocationMigration,
  STUDENT_IDENTITY_LINK_REVOCATION_MIGRATION_VERSION,
} from './student-identity-link-revocation-20261130';
import { STUDENT_IDENTITY_LINKS_COLLECTION } from './student-identity-links-20261130';

describe('student identity-link revocation migration', () => {
  it('adds strict active-versus-revoked lifecycle validation', async () => {
    const links = { findOne: jest.fn().mockResolvedValue(null) };
    const db = {
      listCollections: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(true) })),
      collection: jest.fn(() => links),
      command: jest.fn().mockResolvedValue({ ok: 1 }),
    } as unknown as Db;
    await applyStudentIdentityLinkRevocationMigration(db);
    expect(STUDENT_IDENTITY_LINK_REVOCATION_MIGRATION_VERSION).toBe('202611300010');
    expect(db.command).toHaveBeenCalledWith(expect.objectContaining({
      collMod: STUDENT_IDENTITY_LINKS_COLLECTION,
      validationLevel: 'strict',
      validationAction: 'error',
      validator: expect.objectContaining({ $and: expect.any(Array) }),
    }));
  });

  it('blocks migration when existing revoked links lack required revocation evidence', async () => {
    const links = { findOne: jest.fn().mockResolvedValue({ _id: 'invalid' }) };
    const db = {
      listCollections: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(true) })),
      collection: jest.fn(() => links),
      command: jest.fn(),
    } as unknown as Db;
    await expect(applyStudentIdentityLinkRevocationMigration(db)).rejects.toThrow(
      'existing links violate the revocation lifecycle schema',
    );
    expect(db.command).not.toHaveBeenCalled();
  });

  it('fails closed if the base identity-link collection is missing', async () => {
    const db = {
      listCollections: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(false) })),
      collection: jest.fn(),
      command: jest.fn(),
    } as unknown as Db;
    await expect(applyStudentIdentityLinkRevocationMigration(db)).rejects.toThrow(
      'base identity-link collection is missing',
    );
    expect(db.command).not.toHaveBeenCalled();
  });
});
