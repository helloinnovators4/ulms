import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const docsDir = join(process.cwd(), 'DOCS');
const master = readFileSync(join(docsDir, 'ULMS-Master-Documentation-Programme.md'), 'utf8');
const readme = readFileSync(join(docsDir, 'README.md'), 'utf8');
const crosswalk = readFileSync(join(docsDir, 'ULMS-Source-ID-Reconciliation.md'), 'utf8');
const files = readdirSync(docsDir);
const ids = Array.from({ length: 122 }, (_, i) => 'DOC-' + String(i + 1).padStart(3, '0'));
const headings = [...master.matchAll(/^#{1,4}\s+(DOC-\d{3})\s+[—–-]\s+(.+)$/gm)]
  .map(m => ({ id: m[1], title: m[2].trim() }));
const counts = new Map();
for (const h of headings) counts.set(h.id, (counts.get(h.id) ?? 0) + 1);
const register = new Map();
for (const line of master.split(/\r?\n/)) {
  const m = line.match(/^\|\s*(DOC-\d{3})\s*\|\s*([^|]+)\s*\|$/);
  if (m) register.set(m[1], m[2].trim());
}
const errors = [];
for (const id of ids) {
  if (!register.has(id)) errors.push('Missing canonical register row: ' + id);
  if (counts.get(id) !== 1) errors.push('Expected exactly one master heading for ' + id + '; found ' + (counts.get(id) ?? 0));
}
for (const h of headings) {
  if (Number(h.id.slice(4)) <= 72 && register.get(h.id) !== h.title) {
    errors.push('Canonical title mismatch for ' + h.id + ': register="' + register.get(h.id) + '", heading="' + h.title + '"');
  }
}
for (let n = 73; n <= 122; n++) {
  const id = 'DOC-' + String(n).padStart(3, '0');
  const canonicalTitle = register.get(id);
  const expectedRow = '| ' + id + ' | ' + canonicalTitle + ' | SUPP-' + id + ' |';
  if (!crosswalk.split(/\r?\n/).some(line => line.startsWith(expectedRow))) {
    errors.push('Missing or mismatched crosswalk entry for canonical ' + id);
  }
  if (!files.includes(id + '.md')) errors.push('Missing legacy supplemental source file ' + id + '.md');
  if (!readme.includes('(DOC-' + n + '.md)') || !readme.includes('SUPP-' + id)) {
    errors.push('Missing supplemental index entry for SUPP-' + id);
  }
}
if (!crosswalk.includes('canonical detailed content for DOC-073–DOC-122') || !crosswalk.includes('No-omission rule')) {
  errors.push('Reconciliation must explicitly state canonical gaps and no-omission policy');
}
if (errors.length) {
  process.stderr.write('Documentation integrity check failed:\n- ' + errors.join('\n- ') + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write('Documentation integrity check passed: canonical register inventory, DOC-001–DOC-072 title alignment, 50 supplemental source files, and all 50 canonical/supplemental crosswalk entries are present. Canonical DOC-073–DOC-122 specification completeness is not certified.\n');
}
