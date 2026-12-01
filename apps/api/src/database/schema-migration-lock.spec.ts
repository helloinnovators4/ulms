import { Db, ObjectId } from 'mongodb';
import { withSchemaMigrationLock } from './schema-migration-lock';

describe('withSchemaMigrationLock', () => {
  function makeDatabase() {
    const locks = {
      insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
      deleteOne: jest.fn().mockResolvedValue({ acknowledged: true, deletedCount: 1 }),
    };
    const db = {
      collection: jest.fn().mockReturnValue(locks),
    } as unknown as Db;
    return { db, locks };
  }

  it('acquires a majority-acknowledged singleton lock before running migrations and releases only its own lock', async () => {
    const { db, locks } = makeDatabase();
    const migrate = jest.fn().mockResolvedValue(['migration-1']);

    await expect(withSchemaMigrationLock(db, migrate)).resolves.toEqual(['migration-1']);

    expect(locks.insertOne).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: expect.any(ObjectId),
        owner: expect.any(String),
        acquiredAt: expect.any(Date),
      }),
      { writeConcern: { w: 'majority' } },
    );
    const lock = locks.insertOne.mock.calls[0][0] as { _id: ObjectId; owner: string };
    expect(lock._id.toHexString()).toBe('000000000000000000000001');
    const owner = lock.owner;
    expect(migrate).toHaveBeenCalledTimes(1);
    expect(locks.deleteOne).toHaveBeenCalledWith(
      { _id: expect.any(ObjectId), owner },
      { writeConcern: { w: 'majority' } },
    );
  });

  it('fails closed without running migrations when another runner owns the lock', async () => {
    const { db, locks } = makeDatabase();
    locks.insertOne.mockRejectedValue({ code: 11000 });
    const migrate = jest.fn();

    await expect(withSchemaMigrationLock(db, migrate)).rejects.toThrow(
      'Another ULMS schema migration runner holds the database lock',
    );
    expect(migrate).not.toHaveBeenCalled();
    expect(locks.deleteOne).not.toHaveBeenCalled();
  });

  it('releases its lock after a migration failure and preserves the migration error', async () => {
    const { db, locks } = makeDatabase();
    const failure = new Error('migration failed');

    await expect(withSchemaMigrationLock(db, async () => { throw failure; })).rejects.toBe(failure);
    expect(locks.deleteOne).toHaveBeenCalledTimes(1);
  });

  it('surfaces an explicit recovery error when migration and lock release both fail', async () => {
    const { db, locks } = makeDatabase();
    locks.deleteOne.mockRejectedValue(new Error('database unavailable'));

    await expect(
      withSchemaMigrationLock(db, async () => { throw new Error('migration failed'); }),
    ).rejects.toThrow('migration failed and its lock could not be released');
  });

  it('fails closed if it cannot confirm lock release', async () => {
    const { db, locks } = makeDatabase();
    locks.deleteOne.mockResolvedValue({ acknowledged: true, deletedCount: 0 });

    await expect(withSchemaMigrationLock(db, async () => 'done')).rejects.toThrow(
      'lock ownership could not be confirmed during release',
    );
  });
});
