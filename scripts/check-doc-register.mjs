import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const masterPath = join(root, 'DOCS', 'ULMS-Master-Documentation-Programme.md');
const master = readFileSync(masterPath, 'utf8');
const ids = [...master.matchAll(/^#{1,4}\s+(DOC-\d{3})\s+[—–-]/gm)].map((match) => match[1]);
const unique = new Set(ids);
const expected = Array.from({ length: 122 }, (_, index) => `DOC-${String(index + 1).padStart(3, '0')}`);
const missing = expected.filter((id) => !unique.has(id));
const duplicates = [...unique].filter((id) => ids.filter((found) => found === id).length > 1);
const outOfRange = [...unique].filter((id) => !expected.includes(id));

const docsDir = join(root, 'DOCS');
const readme = readFileSync(join(docsDir, 'README.md'), 'utf8');
const missingStandalone = Array.from({ length: 50 }, (_, index) => `DOC-${String(index + 73).padStart(3, '0')}.md`)
  .filter((name) => !readdirSync(docsDir).includes(name));
const missingIndexLinks = Array.from({ length: 50 }, (_, index) => `DOC-${String(index + 73).padStart(3, '0')}.md`)
  .filter((name) => !readme.includes(`(${name})`));

const errors = [];
if (missing.length) errors.push(`Missing master headings: ${missing.join(', ')}`);
if (duplicates.length) errors.push(`Duplicate master headings: ${duplicates.join(', ')}`);
if (outOfRange.length) errors.push(`Unexpected document IDs: ${outOfRange.join(', ')}`);
if (missingStandalone.length) errors.push(`Missing standalone DOC-073–122 files: ${missingStandalone.join(', ')}`);
if (missingIndexLinks.length) errors.push(`Missing DOCS index links: ${missingIndexLinks.join(', ')}`);

if (errors.length) {
  process.stderr.write(`Documentation register check failed:\n- ${errors.join('\n- ')}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write('Documentation register check passed: DOC-001–122 headings are unique and complete; DOC-073–122 standalone files and index links are present.\n');
}
