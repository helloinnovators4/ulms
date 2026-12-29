import { useMemo, useState, type CSSProperties } from 'react';
import { MODULE_CATALOG } from './module-catalog-data';
import type { WorkspaceId } from './WorkspaceNavigation';

const WORKSTREAM_WORKSPACES: Record<string, WorkspaceId> = {
  'Platform and tenant foundations': 'tenant-management',
  'Identity and access management': 'identity-access',
  'Academic administration': 'academic-structure',
  'Learning operations': 'learning-content',
  'Grades and academic records': 'transcripts',
  'Student, staff and faculty': 'staff',
  'Finance and payments': 'finance',
  'Library services': 'library',
  'Communication and notices': 'communications',
  'Master Admin Console': 'mac',
  'Master Admin Dashboard': 'mad',
  'Integration and orchestration': 'partners',
  'Developer ecosystem': 'developer',
  'Offline and device capabilities': 'devices',
  'Operations and reliability': 'hosting',
  'Reporting, search and data insights': 'reporting',
};

const MODULE_PREFIX_WORKSPACES: Record<string, WorkspaceId> = {
  PLT: 'tenant-management',
  IAM: 'identity-access',
  ACA: 'academic-structure',
  LRN: 'learning-content',
  REC: 'transcripts',
  PPL: 'staff',
  FIN: 'finance',
  LIB: 'library',
  COM: 'communications',
  MAC: 'mac',
  MAD: 'mad',
  INT: 'partners',
  DEV: 'developer',
  OFF: 'devices',
  OPS: 'hosting',
  ANA: 'reporting',
};

const DEDICATED_MODULE_WORKSPACES: Record<string, WorkspaceId> = {
  'ACA-001': 'academic-structure',
  'ACA-004': 'courses',
  'ACA-005': 'courses',
  'ACA-006': 'admissions',
  'ACA-008': 'timetable-attendance',
  'LRN-004': 'assessments',
  'LRN-005': 'assessments',
  'LRN-006': 'gradebook',
  'LRN-007': 'timetable-attendance',
  'REC-001': 'gradebook',
  'REC-002': 'gradebook',
  'REC-003': 'student-results',
  'REC-005': 'transcripts',
  'PPL-001': 'student-records',
  'PPL-002': 'staff',
  'PPL-003': 'staff',
  'PPL-004': 'staff',
  'COM-003': 'notifications',
  'MAC-001': 'tenant-lifecycle',
  'MAC-002': 'tenant-management',
  'MAC-003': 'policies',
  'MAC-004': 'partners',
  'MAC-005': 'mac',
  'INT-005': 'hosting',
  'OPS-004': 'hosting',
  'OPS-005': 'hosting',
  'OPS-006': 'hosting',
  'ANA-003': 'records-management',
  'ANA-004': 'search',
};

export function getModuleWorkspaceId(workstream: string, moduleId: string): WorkspaceId | undefined {
  if (Object.hasOwn(DEDICATED_MODULE_WORKSPACES, moduleId)) return DEDICATED_MODULE_WORKSPACES[moduleId];
  const prefix = moduleId.split('-')[0];
  if (Object.hasOwn(MODULE_PREFIX_WORKSPACES, prefix)) return MODULE_PREFIX_WORKSPACES[prefix];
  return Object.hasOwn(WORKSTREAM_WORKSPACES, workstream) ? WORKSTREAM_WORKSPACES[workstream] : undefined;
}

const panel: CSSProperties = { border: '1px solid var(--border, #d7dce2)', borderRadius: 12, padding: 16, background: 'var(--surface, #fff)' };
const field: React.CSSProperties = { width: '100%', minWidth: 0, padding: '10px 12px', border: '1px solid var(--border, #cbd5e1)', borderRadius: 8, background: 'var(--surface, #fff)', color: 'inherit' };

export function ModuleCatalogWorkspace({ onNavigate }: { onNavigate?: (workspace: WorkspaceId) => void }) {
  const [query, setQuery] = useState('');
  const [workstream, setWorkstream] = useState('All workstreams');
  const [status, setStatus] = useState('All statuses');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const workstreams = useMemo(() => ['All workstreams', ...Array.from(new Set(MODULE_CATALOG.map(module => module.workstream)))], []);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return MODULE_CATALOG.filter(module => {
      const matchesQuery = !normalized || [module.id, module.name, module.workstream, module.acceptance, ...module.dependencies].join(' ').toLowerCase().includes(normalized);
      return matchesQuery && (workstream === 'All workstreams' || module.workstream === workstream) && (status === 'All statuses' || module.status === status);
    });
  }, [query, workstream, status]);
  const selected = MODULE_CATALOG.find(module => module.id === selectedId);
  const inProgress = MODULE_CATALOG.filter(module => module.status === 'In progress').length;
  const planned = MODULE_CATALOG.filter(module => module.status === 'Planned').length;

  return <section aria-labelledby="module-catalog-title" style={{ display: 'grid', gap: 16, padding: '20px 0' }}>
    <header style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'start', gap: 12 }}>
      <div>
        <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 700, letterSpacing: '.08em' }}>PRODUCT SCOPE · SOURCE OF TRUTH</p>
        <h1 id="module-catalog-title" style={{ margin: 0 }}>91-module catalogue</h1>
        <p style={{ maxWidth: 760 }}>The atomic ULMS inventory, including module identifiers, workstream ownership, dependencies, delivery status and acceptance criteria. A workspace or scaffold does not imply module completion.</p>
      </div>
      <span style={{ ...panel, padding: '8px 12px', fontWeight: 700 }}>CATALOG v0.1.0</span>
    </header>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
      {[['Total modules', MODULE_CATALOG.length], ['In progress', inProgress], ['Planned', planned], ['Live accepted', 0]].map(([label, value]) => <div key={label} style={panel}><strong style={{ display: 'block', fontSize: 26 }}>{value}</strong><span>{label}</span></div>)}
    </div>
    <div style={{ ...panel, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
      <label style={{ display: 'grid', gap: 5 }}>Search catalogue<input style={field} type="search" value={query} onChange={event => { setQuery(event.target.value); setSelectedId(null); }} placeholder="ID, module, dependency or acceptance…" /></label>
      <label style={{ display: 'grid', gap: 5 }}>Workstream<select style={field} value={workstream} onChange={event => { setWorkstream(event.target.value); setSelectedId(null); }}>{workstreams.map(value => <option key={value}>{value}</option>)}</select></label>
      <label style={{ display: 'grid', gap: 5 }}>Delivery status<select style={field} value={status} onChange={event => { setStatus(event.target.value); setSelectedId(null); }}><option>All statuses</option><option>In progress</option><option>Planned</option></select></label>
    </div>
    <p role="status" aria-live="polite" style={{ margin: 0 }}>{filtered.length} of {MODULE_CATALOG.length} modules shown. Select a module to inspect its acceptance criteria.</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 12, alignItems: 'start' }}>
      <div style={{ ...panel, padding: 8, maxHeight: 620, overflow: 'auto' }} aria-label="Module results">
        {filtered.map(module => <button key={module.id} type="button" aria-pressed={selectedId === module.id} onClick={() => setSelectedId(module.id)} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 10, alignItems: 'center', textAlign: 'left', width: '100%', padding: 12, border: 0, borderBottom: '1px solid var(--border, #e2e8f0)', borderRadius: 6, background: selectedId === module.id ? 'var(--selected, #eaf1fb)' : 'transparent', color: 'inherit', cursor: 'pointer' }}>
          <strong style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{module.id}</strong>
          <span style={{ minWidth: 0 }}><strong style={{ display: 'block' }}>{module.name}</strong><small>{module.workstream}</small></span>
          <small>{module.status}</small>
        </button>)}
        {filtered.length === 0 && <p style={{ padding: 16 }}>No modules match these filters.</p>}
      </div>
      <aside style={panel} aria-label="Selected module details">
        {selected ? <><p style={{ marginTop: 0, fontWeight: 700 }}>{selected.id} · {selected.status}</p><h2 style={{ marginTop: 0 }}>{selected.name}</h2><p>{selected.workstream}</p><h3>Dependencies</h3>{selected.dependencies.length ? <ul>{selected.dependencies.map(id => <li key={id}>{id}</li>)}</ul> : <p>None recorded.</p>}<h3>Acceptance criteria</h3><p>{selected.acceptance}</p>{getModuleWorkspaceId(selected.workstream, selected.id) && <button type="button" onClick={() => { const destination = getModuleWorkspaceId(selected.workstream, selected.id); if (destination) onNavigate?.(destination); }} disabled={!onNavigate} style={{ marginTop: 12, padding: '10px 14px', border: '1px solid var(--border, #cbd5e1)', borderRadius: 8, background: 'var(--surface, #fff)', color: 'inherit', fontWeight: 700, cursor: onNavigate ? 'pointer' : 'not-allowed' }}>Open {selected.workstream} workspace</button>}</> : <><h2 style={{ marginTop: 0 }}>Module details</h2><p>Select a module from the catalogue to view its dependencies and acceptance criteria.</p></>}
      </aside>
    </div>
    <p style={{ fontSize: 12, opacity: .8 }}>Status snapshot: 12 in progress, 79 planned, 0 verified by live acceptance. Update these statuses only with implementation, test and acceptance evidence.</p>
  </section>;
}
