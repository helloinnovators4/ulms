import { resolveMongoDatabaseName, resolveMongoMigrationUri } from './mongo-database-config';

describe('resolveMongoDatabaseName', () => {
  it('uses an explicit database override before the URI path', () => {
    expect(resolveMongoDatabaseName('mongodb://localhost:27017/from-uri', 'configured')).toBe('configured');
  });
  it('uses the URI database path when no override is supplied', () => {
    expect(resolveMongoDatabaseName('mongodb://localhost:27017/ulms')).toBe('ulms');
  });
  it.each(['', 'bad/name', `bad${String.fromCharCode(92)}name`, 'bad.name', 'bad$name', 'bad?name'])(
    'rejects unsafe database names: %s',
    (name) => {
      expect(() => resolveMongoDatabaseName('mongodb://localhost:27017', name)).toThrow(
        'MONGODB_DATABASE or a safe database name in MONGODB_URI is required',
      );
    },
  );
  it('rejects malformed URIs without exposing their contents', () => {
    expect(() => resolveMongoDatabaseName('mongodb://[bad')).toThrow('MONGODB_URI is invalid');
  });
});


describe('resolveMongoMigrationUri', () => {
  it('requires a dedicated migration URI and does not fall back to the runtime URI', () => {
    expect(() => resolveMongoMigrationUri(undefined)).toThrow('MONGODB_MIGRATION_URI is required');
    expect(() => resolveMongoMigrationUri('  ')).toThrow('MONGODB_MIGRATION_URI is required');
  });
  it('accepts supported MongoDB URI schemes', () => {
    expect(resolveMongoMigrationUri(' mongodb://migration@localhost:27017/ulms ')).toBe('mongodb://migration@localhost:27017/ulms');
    expect(resolveMongoMigrationUri('mongodb+srv://migration.example/ulms')).toBe('mongodb+srv://migration.example/ulms');
  });
  it('rejects unsupported URI schemes without echoing the supplied value', () => {
    expect(() => resolveMongoMigrationUri('https://secret.invalid')).toThrow('MONGODB_MIGRATION_URI must use mongodb:// or mongodb+srv://');
  });
});
