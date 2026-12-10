import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const SOURCE_ROOT = join(__dirname, '..');
const APPROVED_MIGRATION_ENTRYPOINT_FILES = new Set([
  'database/migrate.ts',
  'database/schema-migration-runner.ts',
]);

function collectProductionTypeScriptFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return collectProductionTypeScriptFiles(path);
    if (!entry.isFile() || !path.endsWith('.ts') || path.endsWith('.spec.ts')) return [];
    return [path];
  });
}

describe('schema migration entrypoint boundary', () => {
  it('keeps the migration runner reachable only from the locked migration CLI', () => {
    const violations = collectProductionTypeScriptFiles(SOURCE_ROOT).flatMap((path) => {
      const source = readFileSync(path, 'utf8');
      if (!/\brunSchemaMigrations\b/.test(source)) return [];

      const relativePath = relative(SOURCE_ROOT, path).split(/[\\/]/).join('/');
      return APPROVED_MIGRATION_ENTRYPOINT_FILES.has(relativePath) ? [] : [relativePath];
    });

    expect(violations).toEqual([]);
  });
});
