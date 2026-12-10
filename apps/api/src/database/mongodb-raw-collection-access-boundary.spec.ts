import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as ts from 'typescript';

const SOURCE_ROOT = join(__dirname, '..');

function isCollectionAccessor(expression: ts.Expression): boolean {
  if (ts.isPropertyAccessExpression(expression)) return expression.name.text === 'collection';
  return ts.isElementAccessExpression(expression) &&
    expression.argumentExpression !== undefined &&
    ts.isStringLiteralLike(expression.argumentExpression) &&
    expression.argumentExpression.text === 'collection';
}

function rawCollectionAccessViolations(sourceText: string, fileName: string): string[] {
  const source = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
  const violations: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && isCollectionAccessor(node.expression)) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
      violations.push('line ' + (line + 1) + ': direct MongoDB collection() access is restricted to the database layer');
    }
    ts.forEachChild(node, visit);
  };

  visit(source);
  return violations;
}

function collectProductionTypeScriptFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return collectProductionTypeScriptFiles(path);
    if (!entry.isFile() || !path.endsWith('.ts') || path.endsWith('.spec.ts')) return [];
    return [path];
  });
}

describe('MongoDB raw collection access boundary', () => {
  it('keeps direct collection access inside the approved database and migration layer', () => {
    const violations = collectProductionTypeScriptFiles(SOURCE_ROOT).flatMap((path) => {
      const relativePath = relative(SOURCE_ROOT, path).split(/[\\\\/]/).join('/');
      if (relativePath.startsWith('database/')) return [];

      const source = readFileSync(path, 'utf8');
      return rawCollectionAccessViolations(source, path)
        .map((violation) => relativePath + ': ' + violation);
    });

    expect(violations).toEqual([]);
  });

  it.each([
    "database.collection('tenant_records')",
    "this.database.collection<Record>('tenant_records')",
    "db['collection']('tenant_records')",
    "this['database']['collection']('tenant_records')",
  ])('detects direct collection access: %s', (sourceText) => {
    expect(rawCollectionAccessViolations(sourceText, 'service.ts')).toHaveLength(1);
  });

  it.each([
    "database.collection",
    "const collection = database.collection;",
    "database['collection']",
    "repository.find({ tenantId })",
    "database.collectionName('tenant_records')",
  ])('does not flag non-invoked or unrelated access: %s', (sourceText) => {
    expect(rawCollectionAccessViolations(sourceText, 'service.ts')).toEqual([]);
  });
});
