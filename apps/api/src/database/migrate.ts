import { MongoClient } from 'mongodb';
import { resolveMongoDatabaseName } from './mongo-database-config';
import { runSchemaMigrations } from './schema-migration-runner';

async function migrate(): Promise<void> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error('MONGODB_URI is required to run database migrations');
  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error('MONGODB_URI must use mongodb:// or mongodb+srv://');
  }

  const databaseName = resolveMongoDatabaseName(uri, process.env.MONGODB_DATABASE);
  const client = new MongoClient(uri, {
    appName: 'ulms-schema-migrator',
    retryWrites: true,
    serverSelectionTimeoutMS: 5000,
  });

  try {
    await client.connect();
  } catch {
    await client.close().catch(() => undefined);
    throw new Error('ULMS migration runner could not connect to MongoDB; verify database availability and configuration');
  }

  try {
    const applied = await runSchemaMigrations(client.db(databaseName));
    const message = applied.length
      ? `Applied ULMS schema migrations: ${applied.join(', ')}`
      : 'ULMS database schema is already up to date';
    process.stdout.write(message + String.fromCharCode(10));
  } finally {
    await client.close();
  }
}

void migrate().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  process.stderr.write(`ULMS database migration failed: ${message}` + String.fromCharCode(10));
  process.exitCode = 1;
});
