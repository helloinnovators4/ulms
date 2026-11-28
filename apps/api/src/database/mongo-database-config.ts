const INVALID_DATABASE_CHARACTERS = ['/', String.fromCharCode(92), '.', '"', '$', '*', '<', '>', ':', '|', '?'];

export function resolveMongoDatabaseName(uri: string, configuredName?: string): string {
  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error('MONGODB_URI is invalid');
  }
  const databaseName = configuredName?.trim() || parsed.pathname.slice(1);
  if (
    !databaseName ||
    INVALID_DATABASE_CHARACTERS.some((character) => databaseName.includes(character)) ||
    databaseName.includes(String.fromCharCode(0))
  ) {
    throw new Error('MONGODB_DATABASE or a safe database name in MONGODB_URI is required');
  }
  return databaseName;
}

export function resolveMongoMigrationUri(value?: string): string {
  const uri = value?.trim();
  if (!uri) {
    throw new Error('MONGODB_MIGRATION_URI is required to run database migrations');
  }
  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error('MONGODB_MIGRATION_URI must use mongodb:// or mongodb+srv://');
  }
  return uri;
}
