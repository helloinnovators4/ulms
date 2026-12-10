import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const SOURCE_ROOT = join(__dirname, '..');
const APPROVED_MONGODB_TYPE_IMPORTS = new Set([
  'ClientSession',
  'Document',
  'Filter',
]);

function collectProductionTypeScriptFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return collectProductionTypeScriptFiles(path);
    if (!entry.isFile() || !path.endsWith('.ts') || path.endsWith('.spec.ts')) return [];
    return [path];
  });
}

function importedMongoSymbols(statement: string): string[] | null {
  const match = statement.match(/\\bfrom\\s+['"]mongodb['"]\\s*$/);
  if (!match) return null;

  const clause = statement
    .replace(/^\\s*(?:import|export)\\s+/, '')
    .replace(/\\s+from\\s+['"]mongodb['"]\\s*$/, '')
    .replace(/^type\\s+/, '')
    .trim();
  const named = clause.match(/^\\{([\\s\\S]*)\\}$/);
  if (!named) return [];

  return named[1]
    .split(',')
    .map((specifier) => specifier.trim().replace(/^type\\s+/, '').split(/\\s+as\\s+/)[0].trim())
    .filter(Boolean);
}

describe('MongoDB driver import boundary', () => {
  it('keeps raw database, collection and client handles inside the database layer', () => {
    const violations = collectProductionTypeScriptFiles(SOURCE_ROOT).flatMap((path) => {
      const relativePath = relative(SOURCE_ROOT, path).split(/[\\\\/]/).join('/');
      if (relativePath.startsWith('database/')) return [];

      const source = readFileSync(path, 'utf8');
      const statements = [...source.matchAll(/^\\s*(?:import|export)\\s+([\\s\\S]*?);/gm)]
        .map((match) => match[0]);

      return statements.flatMap((statement) => {
        const symbols = importedMongoSymbols(statement);
        if (symbols === null) return [];
        if (symbols.length === 0) return [relativePath];

        const unsafe = symbols.filter((symbol) => !APPROVED_MONGODB_TYPE_IMPORTS.has(symbol));
        return unsafe.length > 0 ? [`${relativePath}: ${unsafe.join(', ')}`] : [];
      });
    });

    expect(violations).toEqual([]);
  });
});
