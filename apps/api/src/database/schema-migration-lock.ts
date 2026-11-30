import { randomUUID } from 'node:crypto';
import { Db, Document, ObjectId } from 'mongodb';

interface SchemaMigrationLockRecord extends Document {
  _id: ObjectId;
  owner: string;
  acquiredAt: Date;
}

const MIGRATION_LOCK_COLLECTION = 'schema_migration_locks';
const MIGRATION_LOCK_ID = new ObjectId('000000000000000000000001');

/**
 * Serializes the CLI migration process across application instances.
 *
 * The lock deliberately has no TTL: an expired lease could let a paused but
 * still-running migrator overlap a replacement process. A crashed process can
 * therefore leave a lock requiring operator recovery; this is fail-closed.
 */
export async function withSchemaMigrationLock<T>(
  db: Db,
  migrate: () => Promise<T>,
): Promise<T> {
  const locks = db.collection<SchemaMigrationLockRecord>(MIGRATION_LOCK_COLLECTION);
  const owner = randomUUID();

  try {
    await locks.insertOne({
      _id: MIGRATION_LOCK_ID,
      owner,
      acquiredAt: new Date(),
    }, { writeConcern: { w: 'majority' } });
  } catch (error) {
    if (
      typeof error === 'object'
      && error !== null
      && 'code' in error
      && error.code === 11000
    ) {
      throw new Error(
        'Another ULMS schema migration runner holds the database lock; verify the active runner before retrying',
      );
    }
    throw error;
  }

  let result!: T;
  let migrationFailed = false;
  let migrationError: unknown;
  try {
    result = await migrate();
  } catch (error) {
    migrationFailed = true;
    migrationError = error;
  }

  let releaseError: unknown;
  try {
    const released = await locks.deleteOne(
      { _id: MIGRATION_LOCK_ID, owner },
      { writeConcern: { w: 'majority' } },
    );
    if (released.deletedCount !== 1) {
      throw new Error(
        'ULMS schema migration lock ownership could not be confirmed during release; inspect the lock before retrying',
      );
    }
  } catch (error) {
    releaseError = error;
  }

  if (releaseError) {
    if (migrationFailed) {
      throw new Error(
        'ULMS schema migration failed and its lock could not be released; inspect migration state and lock ownership before retrying',
      );
    }
    throw releaseError;
  }
  if (migrationFailed) throw migrationError;

  return result;
}
