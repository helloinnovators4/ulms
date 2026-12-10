import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as ts from 'typescript';

const SOURCE_ROOT = join(__dirname, '..');
const APPROVED_MONGODB_TYPE_IMPORTS = new Set([
  'ClientSession',
  'Document',
  'Filter',
]);

function mongoDriverImportViolations(sourceText: string, fileName: string): string[] {
  const source = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
  const violations: string[] = [];

  const record = (node: ts.Node, reason: string): void => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
    violations.push('line ' + (line + 1) + ': ' + reason);
  };

  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === 'mongodb') {
      const clause = node.importClause;
      const bindings = clause?.namedBindings;
      if (!clause || clause.name || !bindings || !ts.isNamedImports(bindings)) {
        record(node, 'side-effect, default, and namespace MongoDB imports are forbidden outside the database layer');
      } else {
        for (const element of bindings.elements) {
          const imported = (element.propertyName ?? element.name).text;
          if (!(clause.isTypeOnly || element.isTypeOnly) || !APPROVED_MONGODB_TYPE_IMPORTS.has(imported)) {
            record(element, 'unapproved MongoDB import "' + imported + '"; only approved type-only symbols are allowed');
          }
        }
      }
    }

    if (ts.isExportDeclaration(node) && node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier) && node.moduleSpecifier.text === 'mongodb') {
      record(node, 're-exporting MongoDB driver symbols is forbidden outside the database layer');
    }

    if (ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference) &&
      node.moduleReference.expression && ts.isStringLiteral(node.moduleReference.expression) &&
      node.moduleReference.expression.text === 'mongodb') {
      record(node, 'TypeScript import-equals loading of MongoDB is forbidden outside the database layer');
    }

    if (ts.isCallExpression(node)) {
      const isDynamicImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
      const isCommonJsRequire = ts.isIdentifier(node.expression) && node.expression.text === 'require';
      if ((isDynamicImport || isCommonJsRequire) && node.arguments.length === 1 &&
        ts.isStringLiteralLike(node.arguments[0]) && node.arguments[0].text === 'mongodb') {
        record(node, 'dynamic import() and CommonJS require() of MongoDB are forbidden outside the database layer');
      }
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

describe('MongoDB driver import boundary', () => {
  it('keeps raw database, collection and client handles inside the database layer', () => {
    const violations = collectProductionTypeScriptFiles(SOURCE_ROOT).flatMap((path) => {
      const relativePath = relative(SOURCE_ROOT, path).split(/[\\/]/).join('/');
      if (relativePath.startsWith('database/')) return [];

      const source = readFileSync(path, 'utf8');
      return mongoDriverImportViolations(source, path)
        .map((violation) => relativePath + ': ' + violation);
    });

    expect(violations).toEqual([]);
  });

  it('allows only the approved MongoDB type-only imports', () => {
    expect(mongoDriverImportViolations(
      "import type { Filter, Document as MongoDocument, ClientSession } from 'mongodb';",
      'allowed.ts',
    )).toEqual([]);
    expect(mongoDriverImportViolations(
      "import { type Filter, type Document, type ClientSession } from 'mongodb';",
      'allowed.ts',
    )).toEqual([]);
  });

  it.each([
    "import { Db } from 'mongodb';",
    "import { type Db } from 'mongodb';",
    "import { Filter } from 'mongodb';",
    "import * as mongodb from 'mongodb';",
    "import MongoClient from 'mongodb';",
    "import 'mongodb';",
    "export { type Filter } from 'mongodb';",
    "export * from 'mongodb';",
    "const driver = await import('mongodb');",
    "const driver = require('mongodb');",
    "import driver = require('mongodb');",
  ])('rejects raw or indirect MongoDB loading: %s', (sourceText) => {
    expect(mongoDriverImportViolations(sourceText, 'forbidden.ts').length).toBeGreaterThan(0);
  });

  it('rejects unsafe symbols in mixed imports while retaining safe type declarations', () => {
    const violations = mongoDriverImportViolations(
      "import { type Filter, Db, type ClientSession } from 'mongodb';",
      'mixed.ts',
    );
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('Db');
  });
});
