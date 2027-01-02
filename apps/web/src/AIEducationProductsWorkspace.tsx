import { useEffect, useState } from "react";
import ChatAgentWorkspace from "./ChatAgentWorkspace";
import "./AIEducationProductsWorkspace.css";

type Request = <T>(path: string, init?: RequestInit) => Promise<T>;
type AgentProductId = "lecturer" | "curriculum" | "assessment" | "admissions" | "matching" | "essay" | "career" | "support" | "research" | "institutional";
type Stream = (path: string, signal: AbortSignal, onEvent: (id: string, data: unknown) => void) => Promise<void>;
type ProviderStatus = { configured: boolean; circuit: { state: "closed" | "open" | "half-open"; consecutiveFailures: number; retryAfterMs: number } };
function isProviderStatus(value: unknown): value is ProviderStatus {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  const circuit = item.circuit;
  if (!circuit || typeof circuit !== "object") return false;
  const state = circuit as Record<string, unknown>;
  return typeof item.configured === "boolean" &&
    ["closed", "open", "half-open"].includes(String(state.state)) &&
    Number.isSafeInteger(state.consecutiveFailures) && Number(state.consecutiveFailures) >= 0 &&
    Number.isSafeInteger(state.retryAfterMs) && Number(state.retryAfterMs) >= 0;
}
type Product = {
  id: AgentProductId;
  name: string;
  category: string;
  summary: string;
  outcomes: string[];
  prompt: string;
};
const products: Product[] = [
  {
    id: "lecturer", name: "Autonomous ULMS Lecturer", category: "Teaching & learning",
    summary: "Plan teaching, explain concepts and prepare course-aligned learning experiences.",
    outcomes: ["Lesson and lecture plans", "Learning objectives and activities", "Accessible explanations and study guides"],
    prompt: "Act as the Autonomous ULMS Lecturer. When the caller is a verified student and explicitly asks about their own results, the runtime may retrieve only their currently released, integrity-verified academic results. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Then ask only for missing course level, topic, learning outcomes, duration, learner context and institutional constraints. Produce a structured lesson plan, teaching sequence, formative checks, accessible learning resources and differentiation suggestions. Cite retrieved institutional records, distinguish them from user-provided evidence and general suggestions, and state clearly when a relevant tool or record is unavailable. Do not invent institutional policy or claim to publish content."
  },
  {
    id: "curriculum", name: "AI Curriculum & Discovery", category: "Academic design",
    summary: "Explore programmes, map curriculum outcomes and inspect prerequisite relationships.",
    outcomes: ["Outcome-to-course mapping", "Curriculum gap analysis", "Prerequisite and progression explanations"],
    prompt: "Act as ULMS AI Curriculum & Discovery. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask for the programme or award level and intended outcomes only when they are not available in those records. Produce a traceable outcome-to-course map, identify gaps and duplication, and explain prerequisite dependencies. Cite retrieved records, distinguish them from user-provided evidence and flag missing sources. Leave approval and curriculum publication to authorized academic reviewers."
  },
  {
    id: "assessment", name: "AI Exams & Assessment", category: "Assessment",
    summary: "Support assessment blueprinting, rubric design and quality review.",
    outcomes: ["Assessment blueprints", "Rubrics and marking criteria", "Coverage and moderation checks"],
    prompt: "Act as ULMS AI Exams & Assessment. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask for assessment type, syllabus, outcomes, weighting, accommodations and examination rules only when they are not present in the retrieved records. Prepare an assessment blueprint and transparent rubric aligned to verified learning outcomes. Cite retrieved records, flag missing evidence, and check coverage, cognitive demand, clarity, accessibility and ambiguity. Do not generate confidential live examination content, assign official grades or bypass moderation and academic integrity controls."
  },
  {
    id: "admissions", name: "AI Admissions", category: "Admissions",
    summary: "Organize applicant information and support consistent, explainable review.",
    outcomes: ["Application completeness checks", "Evidence summaries", "Human-review checklists"],
    prompt: "Act as ULMS AI Admissions support. For explicit applicant self-service requests, the runtime may retrieve only the authenticated applicant's own applications; contact details are excluded from AI context. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask for applicant-specific documents and any criteria not present in the official records; do not assume access to private application files unless an authorized tool actually returns them. Produce a criterion-by-criterion evidence checklist, identify missing documents and explain uncertainty. Cite verified institutional records and clearly label applicant-supplied evidence. Do not infer protected characteristics, make an admission decision, rank applicants automatically or treat unsupported claims as verified."
  },
  {
    id: "matching", name: "AI Programme Matching", category: "Student pathways",
    summary: "Compare learner interests and preparation with programme requirements.",
    outcomes: ["Explainable programme comparisons", "Prerequisite gap summaries", "Pathway and preparation suggestions"],
    prompt: "Act as ULMS AI Programme Matching. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask the learner for goals, interests and preferences rather than inferring them. Compare those preferences with verified programme evidence; explain matches, trade-offs, prerequisites and preparation gaps, citing retrieved records and identifying missing data. Do not make admission, scholarship or progression decisions and do not infer sensitive traits."
  },
  {
    id: "essay", name: "AI Essay Coach", category: "Academic skills",
    summary: "Coach planning, argument structure, revision and source evaluation.",
    outcomes: ["Essay plans and argument maps", "Formative feedback", "Citation and clarity checks"],
    prompt: "Act as ULMS AI Essay Coach. Coach my writing rather than writing an assessed submission for me. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask for any missing assignment brief, rubric, draft and citation style. Make clear that catalogue presence is not independent verification of a source. Give specific formative feedback on thesis, structure, evidence, reasoning, clarity and referencing. Explain revision choices and preserve my authorship. Cite retrieved records accurately; never fabricate sources or citations."
  },
  {
    id: "career", name: "AI Career Intelligence", category: "Employability",
    summary: "Translate skills and study experience into career exploration and development plans.",
    outcomes: ["Skills inventories", "Role and competency comparisons", "Actionable development plans"],
    prompt: "Act as ULMS AI Career Intelligence. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask me to choose career interests, goals, skills and constraints; never infer these from protected traits. Map transferable skills, compare role requirements using only available evidence, identify development opportunities and propose a realistic action plan. Clearly label any general labour-market assumptions, state when no verified labour-market connector is available, and do not promise employment outcomes."
  },
  {
    id: "support", name: "AI Student Support", category: "Student experience",
    summary: "Help students navigate services, study challenges and appropriate referrals.",
    outcomes: ["Service navigation", "Study and wellbeing signposting", "Support request preparation"],
    prompt: "Act as ULMS AI Student Support. For explicit self-service questions from a verified student, the runtime may retrieve only that student's currently released, integrity-verified results. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask what I need help with and what personal context I choose to share. If institutional service-directory records are not available through an approved tool, say so and ask for the relevant contact information rather than inventing services. Be supportive, respectful and privacy-conscious. Do not diagnose, make disciplinary or funding decisions, or promise a service outcome; identify urgent safety concerns and direct the person to appropriate local emergency or professional support."
  },
  {
    id: "research", name: "AI Research Intelligence", category: "Research",
    summary: "Support research framing, literature synthesis and methodological planning.",
    outcomes: ["Research question refinement", "Literature synthesis matrices", "Methodology and ethics checklists"],
    prompt: "Act as ULMS AI Research Intelligence. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask for the discipline, research question, source corpus, method, population and ethics requirements that are not available in those records. Use catalogue results only as discovery leads, not proof of external publication or source validity. Distinguish retrieved institutional records, user-supplied sources and hypotheses; identify conflicting evidence and limitations, and produce a reproducible synthesis or methodology checklist. Never invent papers, DOIs, results or ethics approvals."
  },
  {
    id: "institutional", name: "AI Institutional Intelligence", category: "Institutional planning",
    summary: "Interpret approved institutional evidence and support planning and quality review.",
    outcomes: ["Evidence-based performance summaries", "Trend and risk interpretation", "Planning and quality-review briefs"],
    prompt: "Act as ULMS AI Institutional Intelligence. Use only authenticated institutional context actually supplied by trusted ULMS services. Do not claim access to records, tools or services that have not actually returned data. Ask for missing context that trusted services cannot supply, and cite only records actually returned. Ask for reporting period, metric definitions, intended audience and approved data scope when they are not present in source records. Produce a traceable analysis that cites retrieved evidence and separates facts, assumptions, limitations and hypotheses. Do not fabricate metrics, expose personal records, infer causation from correlation or make binding institutional decisions."
  }
];

export default function AIEducationProductsWorkspace({ request, stream }: { request: Request; stream?: Stream }) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [providerStatus, setProviderStatus] = useState<ProviderStatus | null>(null);
  const [providerStatusError, setProviderStatusError] = useState("");
  const [providerStatusLoading, setProviderStatusLoading] = useState(true);
  const [statusRevision, setStatusRevision] = useState(0);
  const [query, setQuery] = useState("");
  useEffect(() => {
    let current = true;
    let latestRequest = 0;
    const refresh = () => {
      const requestId = ++latestRequest;
      setProviderStatusLoading(true);
      void request<unknown>("/agent/status").then(result => {
        if (!current || requestId !== latestRequest) return;
        if (!isProviderStatus(result)) throw new Error("The AI provider status response failed integrity validation.");
        setProviderStatus(result);
        setProviderStatusError("");
      }).catch(reason => {
        if (current && requestId === latestRequest) {
          // A failed refresh must not leave an older provider state visible as current.
          setProviderStatus(null);
          setProviderStatusError(reason instanceof Error ? reason.message : "AI provider status is unavailable.");
        }
      }).finally(() => {
        if (current && requestId === latestRequest) setProviderStatusLoading(false);
      });
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    refresh();
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      current = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [request, statusRevision]);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleProducts = normalizedQuery
    ? products.filter(product => [product.name, product.category, product.summary, ...product.outcomes]
      .some(value => value.toLocaleLowerCase().includes(normalizedQuery)))
    : products;
  if (selected) return <section className="ai-products-workspace" aria-label="ULMS AI product workspace">
    <div className="ai-products-selected">
      <button className="btn secondary" type="button" onClick={() => setSelected(null)}>← All AI products</button>
      <div><p className="eyebrow">ULMS AI EDUCATION ECOSYSTEM · {selected.category}</p>
        <h2>{selected.name}</h2><p>{selected.summary}</p></div>
      <ul className="ai-outcomes">{selected.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
      <p className="ai-product-boundary">This product uses the authenticated, tenant-scoped ULMS agent runtime. Review the starter prompt before sending it. Outputs are assistance, not institutional decisions or published records.</p>
    </div>
    <ChatAgentWorkspace key={selected.id} request={request} stream={stream}
      product={{ id: selected.id, title: selected.name, subtitle: selected.summary, initialPrompt: selected.prompt }}/>
  </section>;
  return <section className="ai-products-workspace" aria-label="ULMS AI education products">
    <header className="ai-products-header"><p className="eyebrow">ULMS AI EDUCATION ECOSYSTEM</p>
      <h2>AI product suite</h2>
      <p>Ten focused education products, each with a defined workflow and human-governed boundaries, using the shared authenticated ULMS agent foundation.</p>
      <div className="ai-provider-status" role="status" aria-live="polite" aria-label="AI provider configuration status">
        <strong>AI provider configuration</strong>
        {providerStatusLoading ? <span>Checking server configuration…</span>
          : providerStatusError ? <span className="ai-provider-status-unknown">Status unavailable: {providerStatusError}</span>
          : providerStatus?.configured ? <span className="ai-provider-status-configured">Configured · provider circuit {providerStatus.circuit.state}{providerStatus.circuit.consecutiveFailures > 0 ? ` · ${providerStatus.circuit.consecutiveFailures} consecutive failure${providerStatus.circuit.consecutiveFailures === 1 ? "" : "s"}` : ""}{providerStatus.circuit.retryAfterMs > 0 ? ` · retry in ${Math.ceil(providerStatus.circuit.retryAfterMs / 1000)}s` : providerStatus.circuit.state === "half-open" ? " · recovery probe available" : ""}</span>
          : <span className="ai-provider-status-unconfigured">Not configured · AI execution is unavailable</span>}
        <button className="btn secondary" type="button" onClick={() => setStatusRevision(value => value + 1)}
          disabled={providerStatusLoading}>{providerStatusLoading ? "Refreshing status…" : "Refresh status"}</button>
        <small>This reports server-side configuration only; it does not verify provider reachability, worker health, product connectors or production readiness. Status refreshes every 15 seconds and when this window regains focus.</small>
      </div>
    </header>
    <div className="ai-product-discovery">
      <label htmlFor="ai-product-search">Find an AI product</label>
      <input id="ai-product-search" type="search" value={query} onChange={event => setQuery(event.target.value)}
        placeholder="Search products, capabilities or categories" autoComplete="off"/>
      {query && <button className="btn secondary" type="button" aria-label="Clear AI product search"
        onClick={() => setQuery("")}>Clear search</button>}
      <p className="ai-product-result-count" role="status">Showing {visibleProducts.length} of {products.length} AI products</p>
    </div>
    {visibleProducts.length > 0
      ? <div className="ai-products-grid">
      {visibleProducts.map((product, index) => <article className="ai-product-card" key={product.id}>
        <div className="ai-product-card-top"><span className="ai-product-number">{String(index + 1).padStart(2, "0")}</span><span className="ai-product-category">{product.category}</span></div>
        <h3>{product.name}</h3><p>{product.summary}</p>
        <ul>{product.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
        <button className="btn primary" type="button" onClick={() => setSelected(product)}>Open product workspace <span aria-hidden="true">→</span></button>
      </article>)}
    </div>
      : <p className="ai-product-empty" role="status">No AI products match “{query}”. Try a different product name, capability or category.</p>}
    <p className="ai-product-boundary">Server-owned specialist prompts and product-scoped conversation isolation are active. Validated domain connectors, specialist evaluations and production acceptance remain outstanding.</p>
  </section>;
}
