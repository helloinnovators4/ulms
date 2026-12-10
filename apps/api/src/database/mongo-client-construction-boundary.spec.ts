import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const SOURCE_ROOT = join(__dirname, '..');
const APPROVED_MONGO_CLIENT_CONSTRUCTORS = new Set([
  'database/mongo-database.service.ts',
  'database/migrate.ts',
  'database/verify-mongodb-audit-privileges.ts',
]);

function collectProductionTypeScriptFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return collectProductionTypeScriptFiles(path);
    if (!entry.isFile() || !path.endsWith('.ts') || path.endsWith('.spec.ts')) return [];
    return [path];
  });
}

describe('MongoDB client construction boundary', () => {
  it('keeps production MongoClient construction within approved persistence and operational entry points', () => {
    const violations = collectProductionTypeScriptFiles(SOURCE_ROOT).flatMap((path) => {
      const source = readFileSync(path, 'utf8');
      if (!/\bnew\s+MongoClient\s*\(/.test(source)) return [];

      const relativePath = relative(SOURCE_ROOT, path).split(/[\\/]/).join('/');
      return APPROVED_MONGO_CLIENT_CONSTRUCTORS.has(relativePath) ? [] : [relativePath];
    });

    expect(violations).toEqual([]);
  });
});
