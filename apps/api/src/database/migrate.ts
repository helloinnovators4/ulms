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
    const applied = await runSchemaMigrations(client.db(databaseName));
    process.stdout.write(
      applied.length
        ? `Applied ULMS schema migrations: ${applied.join(', ')}\\n`
        : 'ULMS database schema is already up to date\\n',
    );
  } finally {
    await client.close();
  }
}

void migrate().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  process.stderr.write(`ULMS database migration failed: ${message}\\n`);
  process.exitCode = 1;
});
