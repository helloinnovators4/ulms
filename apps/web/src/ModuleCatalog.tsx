import { useMemo, useState } from "react";
import { MODULE_CATALOG } from "./module-catalog-data";
import { filterDomainModules } from "./domain-module-filter.mjs";
import { getModuleWorkspaceRoute } from "./module-workspace-route.mjs";
import { inspectModuleCatalog } from "./module-catalog-integrity.mjs";

export default function ModuleCatalog({ onNavigate }: { onNavigate?: (view: string) => void }) {
  const [query, setQuery] = useState("");
  const [workstream, setWorkstream] = useState("All domains");
  const [status, setStatus] = useState("All statuses");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const domains = useMemo(() => ["All domains", ...Array.from(new Set(MODULE_CATALOG.map(module => module.workstream)))], []);
  const filtered = useMemo(() => filterDomainModules(
    MODULE_CATALOG.filter(module => workstream === "All domains" || module.workstream === workstream),
    query,
    status
  ), [query, workstream, status]);
  const selected = MODULE_CATALOG.find(module => module.id === selectedId);
  const inProgress = MODULE_CATALOG.filter(module => module.status === "In progress").length;
  const planned = MODULE_CATALOG.filter(module => module.status === "Planned").length;
  const integrity = useMemo(() => inspectModuleCatalog(MODULE_CATALOG), []);
  return <section className="catalog-screen">
    <div className="page-heading"><div><p className="eyebrow">PRODUCT SCOPE · SOURCE OF TRUTH</p><h1>Atomic module catalog</h1><p>Explore the complete version 0.2.0 inventory. Each module retains its original identifier, dependency references, delivery status and acceptance criteria.</p></div><span className="catalog-version">CATALOG v0.2.0</span></div>
    <div className="catalog-metrics"><article><b>{MODULE_CATALOG.length}</b><span>Total modules</span></article><article><b>{inProgress}</b><span>In progress</span></article><article><b>{planned}</b><span>Planned</span></article><article><b>0</b><span>Verified</span></article></div>
    <div className="catalog-toolbar"><label className="catalog-search">⌕ <input type="search" aria-label="Search module catalog" placeholder="Search ID, module, dependency or acceptance criteria…" value={query} onChange={event => { setQuery(event.target.value); setSelectedId(null); }} /></label><label>Domain<select value={workstream} onChange={event => { setWorkstream(event.target.value); setSelectedId(null); }}>{domains.map(domain => <option key={domain}>{domain}</option>)}</select></label><label>Status<select value={status} onChange={event => { setStatus(event.target.value); setSelectedId(null); }}><option>All statuses</option><option>In progress</option><option>Planned</option></select></label>{(query || workstream !== "All domains" || status !== "All statuses") && <button type="button" className="btn secondary" onClick={() => { setQuery(""); setWorkstream("All domains"); setStatus("All statuses"); setSelectedId(null); }}>Clear filters</button>}</div>
    <div className="catalog-result-line" role="status" aria-live="polite"><b>{filtered.length} of {MODULE_CATALOG.length} modules</b><span>Dependency graph: {integrity.valid ? `${integrity.uniqueIds} unique modules · ${integrity.dependencyCount} references resolved` : "Integrity issues detected"} · statuses follow the repository catalog; frontend scaffolding does not imply module completion.</span></div>
    <div className="catalog-layout"><div className="catalog-list" aria-label="Module results">{filtered.map(module => <button type="button" key={module.id} className={"catalog-row "+(selectedId===module.id?"selected":"")} aria-pressed={selectedId===module.id} onClick={() => setSelectedId(module.id)}><span className="catalog-id">{module.id}</span><span className="catalog-row-main"><b>{module.name}</b><small>{module.workstream}</small></span><span className={"catalog-status "+(module.status==="In progress"?"progress":"planned")}>{module.status}</span></button>)}{filtered.length===0&&<div className="catalog-empty">No modules match these filters.</div>}</div>
    <aside className="catalog-detail">{selected?<><div className="catalog-detail-top"><span>{selected.id}</span><span className={"catalog-status "+(selected.status==="In progress"?"progress":"planned")}>{selected.status}</span></div><h2>{selected.name}</h2><p className="catalog-domain">{selected.workstream}</p><div className="catalog-detail-section"><b>Dependencies</b><div className="dependency-tags">{selected.dependencies.length?selected.dependencies.map(dep=><button type="button" className="dependency-link" key={dep} onClick={() => setSelectedId(dep)} aria-label={"View dependency " + dep}>{dep}</button>):<span>No catalog dependency listed</span>}</div></div><div className="catalog-detail-section"><b>Acceptance criteria</b><p>{selected.acceptance}</p></div>{getModuleWorkspaceRoute(selected.workstream, selected.id) && <div className="catalog-detail-section"><button type="button" className="btn primary" disabled={!onNavigate} onClick={() => { const route = getModuleWorkspaceRoute(selected.workstream, selected.id); if (route) onNavigate?.(route); }}>Open {selected.workstream} workspace</button></div>}<div className="catalog-detail-foot">A module is only verified when implementation, acceptance criteria, tests, security/tenant checks and documentation pass.</div></>:<div className="catalog-detail-empty"><span>◎</span><b>Select a module</b><p>Inspect dependencies and acceptance criteria without losing the complete catalog view.</p></div>}</aside></div>
  </section>;
}
