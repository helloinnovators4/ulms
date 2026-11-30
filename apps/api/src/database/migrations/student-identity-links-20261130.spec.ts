import { Db } from 'mongodb';
import {
  applyStudentIdentityLinkMigration,
  STUDENT_IDENTITY_LINK_MIGRATION_VERSION,
  STUDENT_IDENTITY_LINKS_COLLECTION,
} from './student-identity-links-20261130';

describe('student identity-link migration', () => {
  it('creates strict validation and unique active actor/student assignments', async () => {
    const links = { createIndex: jest.fn().mockResolvedValue('index') };
    const db = {
      listCollections: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(false) })),
      createCollection: jest.fn().mockResolvedValue({}),
      collection: jest.fn(() => links),
    } as unknown as Db;
    await applyStudentIdentityLinkMigration(db);
    expect(STUDENT_IDENTITY_LINK_MIGRATION_VERSION).toBe('202611300009');
    expect(db.createCollection).toHaveBeenCalledWith(STUDENT_IDENTITY_LINKS_COLLECTION, expect.objectContaining({
      validationLevel: 'strict', validationAction: 'error',
    }));
    expect(links.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, actorId: 1, membershipId: 1, status: 1 },
      expect.objectContaining({ unique: true, partialFilterExpression: { status: 'ACTIVE' } }),
    );
    expect(links.createIndex).toHaveBeenCalledWith(
      { tenantId: 1, studentResourceId: 1, status: 1 },
      expect.objectContaining({ unique: true, partialFilterExpression: { status: 'ACTIVE' } }),
    );
  });

  it('blocks duplicate active identity assignments before applying strict validation', async () => {
    const links = {
      findOne: jest.fn().mockResolvedValue(null),
      aggregate: jest.fn()
        .mockReturnValueOnce({ toArray: jest.fn().mockResolvedValue([{ count: 2 }]) }),
      createIndex: jest.fn(),
    };
    const db = {
      listCollections: jest.fn(() => ({ hasNext: jest.fn().mockResolvedValue(true) })),
      collection: jest.fn(() => links),
      command: jest.fn(),
    } as unknown as Db;
    await expect(applyStudentIdentityLinkMigration(db)).rejects.toThrow('duplicate active account-to-student links');
    expect(db.command).not.toHaveBeenCalled();
    expect(links.createIndex).not.toHaveBeenCalled();
  });
});
