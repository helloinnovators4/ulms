import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const docsDir = join(process.cwd(), 'DOCS');
const master = readFileSync(join(docsDir, 'ULMS-Master-Documentation-Programme.md'), 'utf8');
const readme = readFileSync(join(docsDir, 'README.md'), 'utf8');
const crosswalk = readFileSync(join(docsDir, 'ULMS-Source-ID-Reconciliation.md'), 'utf8');
const traceability = readFileSync(join(docsDir, 'ULMS-Requirement-to-Evidence-Traceability-Register.md'), 'utf8');
const closure = readFileSync(join(docsDir, 'ULMS-Execution-Closure-Register.md'), 'utf8');
const moduleRegister = readFileSync(join(docsDir, 'ULMS-Module-Delivery-Register.md'), 'utf8');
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
function parseCsv(source) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (quoted) throw new Error('Unterminated quoted field in source CSV');
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows;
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
const requirementRows = parseCsv(readFileSync(join(docsDir, 'ULMS-Source-Requirement-Traceability.csv'), 'utf8'));
const coverageRows = parseCsv(readFileSync(join(docsDir, 'ULMS-Source-Extraction-Coverage.csv'), 'utf8'));
const requirementHeader = ['Trace ID (reconciled)', 'Legacy trace ID', 'Source ID (reconciled)', 'Legacy source ID', 'Source section', 'Source line', 'Source statement (verbatim)', 'Design status', 'Implementation status', 'Test status', 'Acceptance evidence status'];
const coverageHeader = ['Source ID (reconciled)', 'Legacy source ID', 'Extracted statement count', 'Coverage status', 'Next action'];
if (JSON.stringify(requirementRows[0]) !== JSON.stringify(requirementHeader)) errors.push('Source requirement traceability CSV header does not match the reconciled schema');
if (JSON.stringify(coverageRows[0]) !== JSON.stringify(coverageHeader)) errors.push('Source extraction coverage CSV header does not match the reconciled schema');
const requirements = requirementRows.slice(1).filter(row => row.length > 1);
const coverage = coverageRows.slice(1).filter(row => row.length > 1);
const reconciledSourceIds = [...canonicalIds.slice(0, 16), ...supplementalIds];
const requirementTraceIds = new Set();
const requirementCounts = new Map();
const allowedStatuses = new Set(['OPEN', 'IN PROGRESS', 'VERIFIED', 'BLOCKED', 'DECISION REQUIRED']);
for (const [index, row] of requirements.entries()) {
  const [traceId, legacyTraceId, sourceId, legacySourceId, section, sourceLine, statement, ...statuses] = row;
  const legacyNumber = Number((legacySourceId ?? '').slice(4));
  const expectedSourceId = legacyNumber <= 16 ? legacySourceId : 'SUPP-' + legacySourceId;
  const traceSuffix = (legacyTraceId ?? '').replace(/^DOC-\d{3}/, '');
  if (!/^(DOC|SUPP-DOC)-\d{3}-(REQ|ACC)-\d{4}$/.test(traceId ?? '')) errors.push('Invalid reconciled requirement trace ID at CSV data row ' + (index + 2));
  if (requirementTraceIds.has(traceId)) errors.push('Duplicate reconciled requirement trace ID: ' + traceId);
  requirementTraceIds.add(traceId);
  if (!/^DOC-\d{3}-(REQ|ACC)-\d{4}$/.test(legacyTraceId ?? '') || !canonicalIds.includes(legacySourceId) || !legacyTraceId.startsWith(legacySourceId + '-')) errors.push('Invalid legacy source provenance at CSV data row ' + (index + 2));
  if (sourceId !== expectedSourceId || !reconciledSourceIds.includes(sourceId)) errors.push('Reconciled source ID does not match the legacy identifier crosswalk at CSV data row ' + (index + 2));
  if (traceId !== sourceId + traceSuffix) errors.push('Reconciled trace ID does not match its source ID at CSV data row ' + (index + 2));
  if (!section?.trim() || !Number.isInteger(Number(sourceLine)) || Number(sourceLine) < 1 || !statement?.trim()) errors.push('Incomplete source provenance at CSV data row ' + (index + 2));
  if (statuses.length !== 4 || statuses.some(status => !allowedStatuses.has(status))) errors.push('Invalid lifecycle status fields at CSV data row ' + (index + 2));
  requirementCounts.set(sourceId, (requirementCounts.get(sourceId) ?? 0) + 1);
}
const coverageIds = new Set();
let extractedTotal = 0;
for (const [index, row] of coverage.entries()) {
  const [sourceId, legacySourceId, countText, coverageStatus, nextAction] = row;
  const count = Number(countText);
  const legacyNumber = Number((legacySourceId ?? '').slice(4));
  const expectedSourceId = legacyNumber <= 16 ? legacySourceId : 'SUPP-' + legacySourceId;
  if (!canonicalIds.includes(legacySourceId) || sourceId !== expectedSourceId || !reconciledSourceIds.includes(sourceId)) errors.push('Invalid reconciled source coverage ID at row ' + (index + 2));
  if (coverageIds.has(sourceId)) errors.push('Duplicate source coverage row: ' + sourceId);
  coverageIds.add(sourceId);
  if (!Number.isInteger(count) || count < 0) errors.push('Invalid extraction count at coverage row ' + (index + 2));
  else extractedTotal += count;
  if (count === 0 && (coverageStatus !== 'NO_MATCHING_EXPLICIT_LIST_IN_SCANNED_SECTIONS' || nextAction !== 'MANUAL_DECOMPOSITION_REQUIRED')) errors.push('Zero-extraction source lacks an explicit manual-decomposition action: ' + sourceId);
  if (count > 0 && coverageStatus !== 'EXTRACTED') errors.push('Non-zero extraction row is not marked EXTRACTED: ' + sourceId);
  if (count !== (requirementCounts.get(sourceId) ?? 0)) errors.push('Coverage count does not match extracted statement rows for ' + sourceId);
}
if (coverageIds.size !== 122 || reconciledSourceIds.some(id => !coverageIds.has(id))) errors.push('Source extraction coverage must contain exactly one row for DOC-001–DOC-016 and SUPP-DOC-017–SUPP-DOC-122');
if (requirements.length !== requirementTraceIds.size) errors.push('Requirement traceability rows are not uniquely identified');
if (extractedTotal !== requirements.length) errors.push('Extraction coverage total (' + extractedTotal + ') does not equal requirement traceability row count (' + requirements.length + ')');


const moduleRows = moduleRegister.split(/\r?\n/).map(line => line.match(/^\|\s*(DOC-\d{3})\s*\|\s*([^|]+)\s*\|\s*(COMPLETE|FOUNDATION ONLY|NOT STARTED)\s*\|/)).filter(Boolean);
const expectedModuleIds = Array.from({ length: 32 }, (_, i) => 'DOC-' + String(i + 49).padStart(3, '0'));
const moduleIds = moduleRows.map(row => row[1]);
const moduleCounts = moduleRows.reduce((counts, row) => {
  counts[row[3]] = (counts[row[3]] ?? 0) + 1;
  return counts;
}, {});
if (moduleRows.length !== 32) errors.push('Expected exactly 32 canonical functional/platform module rows (DOC-049–DOC-080); found ' + moduleRows.length);
if (new Set(moduleIds).size !== moduleIds.length) errors.push('Duplicate module source ID in module delivery register');
for (const id of expectedModuleIds) if (moduleIds.filter(found => found === id).length !== 1) errors.push('Expected exactly one module delivery row for ' + id);
if ((moduleCounts.COMPLETE ?? 0) !== 0 || (moduleCounts['FOUNDATION ONLY'] ?? 0) !== 7 || (moduleCounts['NOT STARTED'] ?? 0) !== 25) {
  errors.push('Module delivery status totals must be COMPLETE=0, FOUNDATION ONLY=7, NOT STARTED=25; found ' + JSON.stringify(moduleCounts));
}
if (!moduleRegister.includes('Total outstanding to complete (partial + not started) | **32**')) errors.push('Module register outstanding count is inconsistent');
if (!readme.includes('ULMS-Module-Delivery-Register.md')) errors.push('Documentation index does not link the module delivery register');
if (!closure.includes('CL-028') || !closure.includes('CL-029') || !closure.includes('CL-030') ||
  !closure.includes('DOC-049–DOC-080: **32 module entries**') ||
  !closure.includes('FOUNDATION ONLY | 7') || !closure.includes('NOT STARTED | 25')) {
  errors.push('Execution closure register lacks reconciled module counts or demo-data governance control');
}
if (!master.includes('Canonical functional/platform module entries (DOC-049–DOC-080) | 32') ||
  !master.includes('Fully completed modules | 0') || !master.includes('Foundation-only modules | 7') ||
  !master.includes('Not-started modules | 25') || !master.includes('Phase 17: MAC demo-data governance | IMPLEMENTED FOUNDATION') || !master.includes('Phase 18: platform approval audit coupling | IMPLEMENTED FOUNDATION')) {
  errors.push('Master roadmap snapshot lacks reconciled module counts or Phase 17 execution status');
}
if (!moduleRegister.includes('| DOC-070 | MAC — Master Admin Console | FOUNDATION ONLY |')) {
  errors.push('Module delivery register does not reflect the Phase 17 MAC foundation status');
}
if (!readme.includes('ULMS-Implementation-Phase-17-MAC-Demo-Data-Governance.md')) {
  errors.push('Documentation index does not link the Phase 17 demo-data implementation record');
}
if (!readme.includes('ULMS-Implementation-Phase-18-Platform-Approval-Audit-Coupling.md')) {
  errors.push('Documentation index does not link the Phase 18 approval audit implementation record');
}

if (errors.length) {
  process.stderr.write('Documentation integrity check failed:\n- ' + errors.join('\n- ') + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write(`Documentation integrity check passed: all 122 canonical headings match the register; all 106 supplemental headings and crosswalk rows are present; legacy source files are preserved and indexed; ${requirements.length} uniquely identified source statements match ${coverageIds.size} complete coverage rows. Specification and implementation completeness are not certified.\n`);
}
