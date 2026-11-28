import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const docsDir = join(process.cwd(), 'DOCS');
const master = readFileSync(join(docsDir, 'ULMS-Master-Documentation-Programme.md'), 'utf8');
const readme = readFileSync(join(docsDir, 'README.md'), 'utf8');
const crosswalk = readFileSync(join(docsDir, 'ULMS-Source-ID-Reconciliation.md'), 'utf8');
const traceability = readFileSync(join(docsDir, 'ULMS-Requirement-to-Evidence-Traceability-Register.md'), 'utf8');
const closure = readFileSync(join(docsDir, 'ULMS-Execution-Closure-Register.md'), 'utf8');
const files = readdirSync(docsDir);
const canonicalIds = Array.from({ length: 122 }, (_, i) => 'DOC-' + String(i + 1).padStart(3, '0'));
const supplementalIds = Array.from({ length: 106 }, (_, i) => 'SUPP-DOC-' + String(i + 17).padStart(3, '0'));
const canonicalHeadings = [...master.matchAll(/^#{1,4}\s+(DOC-\d{3})\s+[—–-]\s+(.+)$/gm)].map(m => ({ id: m[1], title: m[2].trim() }));
const supplementalHeadings = [...master.matchAll(/^#{1,4}\s+(SUPP-DOC-\d{3})\s+[—–-]\s+(.+)$/gm)].map(m => ({ id: m[1], title: m[2].trim() }));
const register = new Map();
const canonicalTitles = new Map(canonicalHeadings.map(h => [h.id, h.title]));
for (const line of master.split(/\r?\n/)) {
  const m = line.match(/^\|\s*(DOC-\d{3})\s*\|\s*([^|]+)\s*\|$/);
  if (m) register.set(m[1], m[2].trim());
}
const errors = [];
for (const id of canonicalIds) {
  if (!register.has(id)) errors.push('Missing canonical register row: ' + id);
  const matches = canonicalHeadings.filter(h => h.id === id);
  if (matches.length !== 1) errors.push('Expected one canonical heading for ' + id + '; found ' + matches.length);
  else if (matches[0].title !== register.get(id)) errors.push('Canonical register/title mismatch for ' + id);
}
for (const id of supplementalIds) {
  const matches = supplementalHeadings.filter(h => h.id === id);
  if (matches.length !== 1) errors.push('Expected one supplemental heading for ' + id + '; found ' + matches.length);
}
for (let n = 73; n <= 122; n++) {
  const id = 'DOC-' + String(n).padStart(3, '0');
  if (!files.includes(id + '.md')) errors.push('Missing preserved legacy supplemental source file ' + id + '.md');
  if (!readme.includes('(DOC-' + id.slice(4) + '.md)') || !readme.includes('SUPP-' + id)) errors.push('Missing supplemental index entry for SUPP-' + id);
}
const traceRows = traceability.split(/\r?\n/).map(line => line.match(/^\|\s*(DOC-\d{3})\s*\|\s*([^|]+)\s*\|/)).filter(Boolean);
if (traceRows.length !== 122) errors.push('Expected 122 canonical traceability rows; found ' + traceRows.length);
const traceIds = traceRows.map(m => m[1]);
if (new Set(traceIds).size !== traceIds.length) errors.push('Duplicate canonical document ID in traceability register');
for (const [id, title] of traceRows.map(m => [m[1], m[2].trim()])) {
  if (canonicalTitles.get(id) !== title) errors.push('Traceability title does not match canonical title for ' + id);
}
const cl023Rows = closure.split(/\r?\n/).filter(line => /^\|\s*CL-023\s*\|/.test(line));
if (cl023Rows.length !== 1) errors.push('Expected exactly one active CL-023 closure row; found ' + cl023Rows.length);
if (!closure.includes('all 106 supplemental detailed source sections')) errors.push('CL-024 does not explicitly cover all 106 supplemental detailed source sections');
const crosswalkRows = crosswalk.split(/\r?\n/).filter(line => /^\| DOC-\d{3} \|/.test(line));
if (crosswalkRows.length !== 106) errors.push('Expected 106 source-ID crosswalk rows; found ' + crosswalkRows.length);
if (!crosswalk.includes('Canonical detailed specifications DOC-017–DOC-122 remain OPEN')) errors.push('Canonical detail gaps are not explicitly recorded');
if (errors.length) {
  process.stderr.write('Documentation integrity check failed:\n- ' + errors.join('\n- ') + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write('Documentation integrity check passed: all 122 canonical headings match the register; all 106 supplemental headings and crosswalk rows are present; legacy source files are preserved and indexed. Specification and implementation completeness are not certified.\n');
}
