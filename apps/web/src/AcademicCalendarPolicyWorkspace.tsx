import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { isPolicyList, isPolicyAuditPage, isPolicyMutationResult, policyAuditCursor, policyAuditHasDuplicateIds, type CalendarPolicy, type CalendarPolicyAudit } from "./calendar-policy-contract.mjs";
import { buildCalendarPolicyPayload } from "./calendar-policy-input.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type HolidayDraft = { code: string; name: string; startDate: string; endDate: string };
type PolicyDraft = {
  policyCode: string; name: string; timezone: string; effectiveFrom: string; effectiveTo: string;
  month: string; day: string; minimumTerms: string; maximumTerms: string;
  minimumDurationDays: string; maximumDurationDays: string; minimumGapDays: string; maximumGapDays: string;
  registrationWindowDays: string; examinationWindowDays: string; holidays: HolidayDraft[];
};
const blankDraft = (): PolicyDraft => ({
  policyCode: "", name: "", timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  effectiveFrom: "", effectiveTo: "", month: "9", day: "1",
  minimumTerms: "2", maximumTerms: "4", minimumDurationDays: "30", maximumDurationDays: "180",
  minimumGapDays: "0", maximumGapDays: "30", registrationWindowDays: "30", examinationWindowDays: "30", holidays: []
});
const isoDate = (value: string) => String(value).slice(0, 10);
const errorText = (error: unknown, fallback: string) =>
  error instanceof Error && error.message === "AUTH" ? "Your institutional session does not have permission for this policy operation."
  : error instanceof Error && error.message === "API" ? "The academic calendar policy service is unavailable. No local or sample policy data is displayed."
  : error instanceof Error ? error.message : fallback;

export default function AcademicCalendarPolicyWorkspace({ request }: { request: ApiRequest }) {
  const [rows, setRows] = useState<CalendarPolicy[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "unauthorized" | "unavailable">("idle");
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarPolicy | null>(null);
  const [draft, setDraft] = useState<PolicyDraft>(blankDraft);
  const [saving, setSaving] = useState(false);
  const [retiring, setRetiring] = useState<CalendarPolicy | null>(null);
  const [retirementReason, setRetirementReason] = useState("");
  const [auditPolicy, setAuditPolicy] = useState<CalendarPolicy | null>(null);
  const [auditRows, setAuditRows] = useState<CalendarPolicyAudit[]>([]);
  const [auditCursor, setAuditCursor] = useState<{ before: string; beforeId: string } | null>(null);
  const [auditHasMore, setAuditHasMore] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleRows = rows.filter(policy => [policy.policyCode, policy.name, policy.timezone, ...policy.holidays.flatMap(holiday => [holiday.code, holiday.name])].join(" ").toLocaleLowerCase().includes(normalizedQuery));
  const listSequence = useRef(0);
  const mutationSequence = useRef(0);
  const auditSequence = useRef(0);
  const auditIds = useRef(new Set<string>());
  const auditCursorKeys = useRef(new Set<string>());
  const loadPolicies = useCallback(async (): Promise<boolean> => {
    const sequence = ++listSequence.current;
    setState("loading");
    setMessage("");
    try {
      const suffix = statusFilter === "all" ? "" : "&status=" + encodeURIComponent(statusFilter);
      const result: unknown = await request<unknown>("/academic/calendar-policies?limit=100" + suffix);
      if (sequence !== listSequence.current) return false;
      if (!isPolicyList(result)) throw new Error("The calendar policy list failed response validation.");
      const ids = new Set<string>();
      if (result.some(policy => ids.has(policy._id) || (ids.add(policy._id), false))) throw new Error("The policy list contained duplicate identifiers.");
      setRows(result);
      setState("ready");
      return true;
    } catch (error) {
      if (sequence !== listSequence.current) return false;
      setRows([]);
      setState(error instanceof Error && error.message === "AUTH" ? "unauthorized" : "unavailable");
      setMessage(errorText(error, "Calendar policies could not be loaded."));
      return false;
    }
  }, [request, statusFilter]);

  useEffect(() => {
    const clearProtectedPolicyState = () => {
      listSequence.current += 1;
      auditSequence.current += 1;
      mutationSequence.current += 1;
      auditIds.current.clear();
      auditCursorKeys.current.clear();
      setRows([]);
      setAuditRows([]);
      setAuditPolicy(null);
      setAuditCursor(null);
      setAuditHasMore(false);
      setAuditLoading(false);
      setAuditError("");
      setEditing(null);
      setRetiring(null);
      setRetirementReason("");
      setDraft(blankDraft());
      setFormOpen(false);
      setSaving(false);
      setQuery("");
      setMessage("");
    };
    const handleTenantChange = () => {
      clearProtectedPolicyState();
      setState("loading");
      void loadPolicies();
    };
    const handleSessionExpired = () => {
      clearProtectedPolicyState();
      setState("unauthorized");
      setMessage("Your session has expired. Sign in again to manage academic calendar policies.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    void loadPolicies();
    return () => {
      clearProtectedPolicyState();
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, [loadPolicies]);

  function beginCreate() {
    setEditing(null); setDraft(blankDraft()); setFormOpen(true); setMessage("");
  }
  function beginEdit(policy: CalendarPolicy) {
    if (policy.status !== "draft") return;
    setEditing(policy);
    setDraft({
      policyCode: policy.policyCode, name: policy.name, timezone: policy.timezone,
      effectiveFrom: isoDate(policy.effectiveFrom), effectiveTo: policy.effectiveTo ? isoDate(policy.effectiveTo) : "",
      month: String(policy.academicYearBoundary.month), day: String(policy.academicYearBoundary.day),
      minimumTerms: String(policy.termRules.minimumTerms), maximumTerms: String(policy.termRules.maximumTerms),
      minimumDurationDays: String(policy.termRules.minimumDurationDays), maximumDurationDays: String(policy.termRules.maximumDurationDays),
      minimumGapDays: String(policy.termRules.minimumGapDays), maximumGapDays: String(policy.termRules.maximumGapDays),
      registrationWindowDays: String(policy.registrationWindowDays), examinationWindowDays: String(policy.examinationWindowDays),
      holidays: policy.holidays.map(h => ({ code: h.code, name: h.name, startDate: isoDate(h.startDate), endDate: isoDate(h.endDate) }))
    });
    setFormOpen(true); setMessage("");
  }
  function payload() {
    return buildCalendarPolicyPayload(draft);
  }
  async function saveDraft(event: FormEvent) {
    event.preventDefault();
    let policyPayload: ReturnType<typeof buildCalendarPolicyPayload>;
    try { policyPayload = payload(); }
    catch (error) {
      const code = error instanceof Error ? error.message : "";
      setMessage(code === "POLICY_EFFECTIVE_RANGE_INVALID" ? "Enter real effective dates and ensure the end is later than the start."
        : code === "POLICY_TIMEZONE_INVALID" ? "Choose a valid IANA timezone."
        : code === "POLICY_BOUNDARY_INVALID" ? "Choose a real month and day for the academic-year boundary."
        : code === "POLICY_TERM_RULES_INVALID" ? "Term counts, durations and gaps must be valid ordered whole-number ranges."
        : code === "POLICY_HOLIDAY_DATE_INVALID" ? "Every holiday requires real dates with an end date on or after its start."
        : "Check the policy code, name, date range, term rules, windows and unique holiday entries.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      if (editing) {
        const expectedUpdatedAt = editing.updatedAt || editing.createdAt;
        const updated: unknown = await request<unknown>("/academic/calendar-policies/" + encodeURIComponent(editing._id), {
          method: "PATCH", body: JSON.stringify({ policy: policyPayload, expectedUpdatedAt })
        });
        if (!isPolicyMutationResult(updated, policyPayload, editing._id, "draft")) {
          throw new Error("The calendar policy update response failed identity, lifecycle and payload validation. Reload the policy before assuming it was updated.");
        }
      } else {
        const created: unknown = await request<unknown>("/academic/calendar-policies", { method: "POST", body: JSON.stringify(policyPayload) });
        if (!isPolicyMutationResult(created, policyPayload, undefined, "draft")) {
          throw new Error("The calendar policy creation response failed lifecycle and payload validation. Reload the policy register before assuming it was created.");
        }
      }
      if (mutation !== mutationSequence.current) return;
      setFormOpen(false); setEditing(null);
      const refreshed = await loadPolicies();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed ? editing ? "Draft policy updated and versioned." : "Draft policy created." : "The policy save was accepted, but the policy register could not be refreshed. Reload before continuing.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(errorText(error, "The policy draft could not be saved.")); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }
  async function publish(policy: CalendarPolicy) {
    if (policy.status !== "draft" || !window.confirm("Publish " + policy.policyCode + " v" + policy.version + "? Published effective-date ranges are checked by the server.")) return;
    const mutation = ++mutationSequence.current;
    setSaving(true);
    setMessage("");
    try {
      const published: unknown = await request<unknown>("/academic/calendar-policies/" + encodeURIComponent(policy._id) + "/publish", { method: "POST" });
      if (!isPolicyMutationResult(published, {}, policy._id, "published")) {
        throw new Error("The publish response did not confirm this policy's published state. Reload before assuming publication completed.");
      }
      if (mutation !== mutationSequence.current) return;
      const refreshed = await loadPolicies();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed ? "Policy published." : "Policy publication was accepted, but the policy register could not be refreshed. Reload before continuing."); }
    catch (error) {
      if (mutation !== mutationSequence.current) return; setMessage(errorText(error, "Policy publication failed. Resolve effective-date conflicts and retry.")); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }
  async function retirePolicy(event: FormEvent) {
    event.preventDefault();
    if (!retiring || retirementReason.trim().length < 10 || retirementReason.trim().length > 500) return;
    const mutation = ++mutationSequence.current;
    setSaving(true); setMessage("");
    try {
      const retired: unknown = await request<unknown>("/academic/calendar-policies/" + encodeURIComponent(retiring._id) + "/retire", {
        method: "POST", body: JSON.stringify({ reason: retirementReason.trim(), expectedUpdatedAt: retiring.updatedAt || retiring.createdAt })
      });
      if (!isPolicyMutationResult(retired, {}, retiring._id, "retired")) {
        throw new Error("The retirement response did not confirm this policy's retired state. Reload before assuming retirement completed.");
      }
      if (mutation !== mutationSequence.current) return;
      setRetiring(null); setRetirementReason("");
      const refreshed = await loadPolicies();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed ? "Policy retired with an audit reason." : "Policy retirement was accepted, but the policy register could not be refreshed. Reload before continuing.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(errorText(error, "Policy retirement failed. Reload the policy and retry.")); }
    finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function loadAudit(policy: CalendarPolicy, append = false) {
    if (append && auditLoading) return;
    const sequence = append ? auditSequence.current : ++auditSequence.current;
    const cursor = append ? auditCursor : null;
    const cursorKey = cursor ? cursor.before + "|" + cursor.beforeId : "";
    if (append && (!cursor || auditCursorKeys.current.has(cursorKey))) { setAuditError("The audit history returned a repeated cursor. Reload the audit history."); return; }
    setAuditLoading(true); setAuditError("");
    if (!append) { auditIds.current.clear(); auditCursorKeys.current.clear(); setAuditRows([]); setAuditCursor(null); setAuditHasMore(false); }
    try {
      const query = new URLSearchParams({ limit: "25" });
      if (cursor) { query.set("before", cursor.before); query.set("beforeId", cursor.beforeId); }
      const result: unknown = await request<unknown>("/academic/calendar-policies/" + encodeURIComponent(policy._id) + "/audit?" + query.toString());
      if (sequence !== auditSequence.current) return;
      if (!isPolicyAuditPage(result)) throw new Error("The policy audit response failed validation.");
      if (policyAuditHasDuplicateIds(auditIds.current, result)) throw new Error("The policy audit returned duplicate records across pages.");
      for (const item of result) auditIds.current.add(item._id);
      if (cursor) auditCursorKeys.current.add(cursorKey);
      setAuditRows(current => append ? [...current, ...result] : result);
      setAuditCursor(policyAuditCursor(result));
      setAuditHasMore(result.length === 25);
    } catch (error) { if (sequence === auditSequence.current) setAuditError(errorText(error, "Policy audit history could not be loaded.")); }
    finally { if (sequence === auditSequence.current) setAuditLoading(false); }
  }
  function openAudit(policy: CalendarPolicy) {
    setAuditPolicy(policy); setAuditRows([]); setAuditCursor(null); setAuditHasMore(false);
    auditIds.current.clear(); auditCursorKeys.current.clear(); void loadAudit(policy);
  }

  const field = (label: string, key: keyof PolicyDraft, props: { type?: string; min?: number; max?: number; pattern?: string; step?: number } = {}) => (
    <label>{label}<input required={key !== "effectiveTo"} type={props.type || "text"} min={props.min} max={props.max} step={props.step} pattern={props.pattern}
      value={draft[key] as string} disabled={key === "policyCode" && Boolean(editing)}
      onChange={event => setDraft(current => ({ ...current, [key]: event.target.value }))} /></label>
  );

  return (
    <div className="workspace-stack">
      <section className="panel">
        <div className="panel-head"><div><p className="eyebrow">ACADEMIC GOVERNANCE</p><h2>Academic calendar policies</h2><p>Versioned tenant policy for academic-year boundaries, term rules, registration windows, examinations and institutional holidays.</p></div>
          <button type="button" className="btn primary" onClick={beginCreate}>＋ New policy</button>
        </div>
        <div className="inline-note">Drafts can be edited. Published versions are immutable and can be retired with a reason. Effective-date overlap and concurrency checks remain authoritative on the server.</div>
        <div className="form-grid policy-filter">
          <label>Search policies<input type="search" aria-label="Search academic calendar policies" placeholder="Search code, name, timezone or holiday…" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <label>Filter by lifecycle<select aria-label="Filter academic calendar policies by lifecycle" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option value="all">All versions</option><option value="draft">Draft</option><option value="published">Published</option><option value="retired">Retired</option></select></label>
          <div className="form-actions"><button type="button" className="btn secondary" onClick={() => void loadPolicies()}>↻ Refresh</button>{(query || statusFilter !== "all") && <button type="button" className="btn secondary" onClick={() => { setQuery(""); setStatusFilter("all"); }}>Clear filters</button>}</div>
        </div>
      </section>
      {message && <div className="alert" role="status">{message}</div>}
      {formOpen && <form className="form-panel" onSubmit={saveDraft}>
        <div className="panel-head"><div><h2>{editing ? "Edit policy draft" : "Create policy draft"}</h2><p>Every value is validated again by the policy service before it is saved.</p></div><button type="button" className="close" aria-label={editing ? "Close policy draft editor" : "Close new policy form"} onClick={() => setFormOpen(false)}>×</button></div>
        <div className="form-grid">
          {field("Policy code", "policyCode", { pattern: "[A-Z0-9_-]{2,32}" })}
          {field("Policy name", "name")}
          {field("IANA timezone", "timezone")}
          {field("Effective from", "effectiveFrom", { type: "date" })}
          {field("Effective to (optional)", "effectiveTo", { type: "date" })}
          {field("Academic year boundary month", "month", { type: "number", min: 1, max: 12 })}
          {field("Academic year boundary day", "day", { type: "number", min: 1, max: 31 })}
          {field("Minimum terms", "minimumTerms", { type: "number", min: 1, max: 16 })}
          {field("Maximum terms", "maximumTerms", { type: "number", min: 1, max: 16 })}
          {field("Minimum term duration (days)", "minimumDurationDays", { type: "number", min: 1, max: 366 })}
          {field("Maximum term duration (days)", "maximumDurationDays", { type: "number", min: 1, max: 366 })}
          {field("Minimum gap between terms (days)", "minimumGapDays", { type: "number", min: 0, max: 366 })}
          {field("Maximum gap between terms (days)", "maximumGapDays", { type: "number", min: 0, max: 366 })}
          {field("Registration window (days)", "registrationWindowDays", { type: "number", min: 0, max: 366 })}
          {field("Examination window (days)", "examinationWindowDays", { type: "number", min: 0, max: 366 })}
        </div>
        <div className="terms-heading"><div><b>Institutional holidays</b><small>Unique codes, valid date ranges, up to 200 entries.</small></div>
          <button type="button" className="btn secondary" disabled={draft.holidays.length >= 200} onClick={() => setDraft(current => ({ ...current, holidays: [...current.holidays, { code: "", name: "", startDate: "", endDate: "" }] }))}>＋ Add holiday</button></div>
        {draft.holidays.map((holiday, index) => <div className="term-editor" key={index}><div className="term-editor-title"><b>Holiday {index + 1}</b><button type="button" className="text-button" aria-label={"Remove holiday " + (holiday.code || index + 1)} onClick={() => setDraft(current => ({ ...current, holidays: current.holidays.filter((_, i) => i !== index) }))}>Remove</button></div>
          <div className="term-grid">
            {(["code", "name", "startDate", "endDate"] as const).map(key => <label key={key}>{key === "code" ? "Code" : key === "name" ? "Name" : key === "startDate" ? "Starts" : "Ends"}
              <input required type={key.includes("Date") ? "date" : "text"} value={holiday[key]} onChange={event => setDraft(current => ({ ...current, holidays: current.holidays.map((item, i) => i === index ? { ...item, [key]: key === "code" ? event.target.value.toUpperCase() : event.target.value } : item) }))} /></label>)}
          </div></div>)}
        <div className="form-actions"><button type="button" className="btn secondary" onClick={() => setFormOpen(false)}>Cancel</button><button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving…" : editing ? "Save draft" : "Create draft"}</button></div>
      </form>}
      {retiring && <form className="form-panel" onSubmit={retirePolicy}><div className="panel-head"><div><h2>Retire {retiring.policyCode} v{retiring.version}</h2><p>Retirement is recorded in immutable policy audit history.</p></div></div>
        <label>Reason (10–500 characters)<textarea required minLength={10} maxLength={500} rows={3} value={retirementReason} onChange={event => setRetirementReason(event.target.value)} /></label>
        <div className="form-actions"><button type="button" className="btn secondary" onClick={() => { setRetiring(null); setRetirementReason(""); }}>Cancel</button><button className="btn primary" disabled={saving || retirementReason.trim().length < 10}>Confirm retirement</button></div>
      </form>}
      {state === "loading" || state === "idle" ? <div className="panel loading" role="status" aria-live="polite" aria-atomic="true">Loading tenant academic policies…</div>
        : state !== "ready" ? <div className="panel"><div className="empty"><h3>{state === "unauthorized" ? "Policy permission required" : "Policy service unavailable"}</h3><p>{message || "Connect an authenticated tenant session to retrieve real policy versions."}</p></div><button className="btn secondary" onClick={() => void loadPolicies()}>Retry</button></div>
        : rows.length === 0 ? <div className="panel"><div className="empty"><h3>No policy versions found</h3><p>Create a draft institutional policy to define academic-year and term rules.</p></div></div>
        : <div className="panel table-panel"><div className="panel-head"><div><h2>Policy versions</h2><p>{rows.length} tenant-scoped version(s)</p></div></div><p className="calendar-register-count" role="status" aria-live="polite">Showing {visibleRows.length} of {rows.length} policy versions</p>{visibleRows.length === 0 ? <div className="empty calendar-filter-empty"><h3>No matching policies</h3><p>Change the search text or lifecycle filter to see other policy versions.</p></div> : <div className="table-scroll"><table><caption className="sr-only">Tenant-scoped academic calendar policy versions with effective periods, term rules, lifecycle status and available actions</caption><thead><tr><th scope="col">Policy</th><th scope="col">Effective period</th><th scope="col">Term rules</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>
          {visibleRows.map(policy => <tr key={policy._id}><td><b>{policy.name}</b><small>{policy.policyCode} · v{policy.version}</small><small>{policy.timezone}</small></td>
            <td>{new Date(policy.effectiveFrom).toLocaleDateString()} – {policy.effectiveTo ? new Date(policy.effectiveTo).toLocaleDateString() : "Open-ended"}</td>
            <td>{policy.termRules.minimumTerms}–{policy.termRules.maximumTerms} terms<br/><small>{policy.termRules.minimumDurationDays}–{policy.termRules.maximumDurationDays} days · {policy.termRules.minimumGapDays}–{policy.termRules.maximumGapDays} gap</small><small>{policy.holidays.length} holiday range(s)</small></td>
            <td><span className={"pill " + (policy.status === "published" ? "green" : policy.status === "draft" ? "amber" : "neutral")}><i/>{policy.status}</span></td>
            <td><button type="button" className="text-button" aria-label={"Open audit history for " + policy.policyCode + " v" + policy.version} onClick={() => openAudit(policy)}>Audit history</button>
              {policy.status === "draft" && <><button type="button" className="text-button" aria-label={"Edit draft " + policy.policyCode + " v" + policy.version} onClick={() => beginEdit(policy)}>Edit draft</button><button type="button" className="text-button" aria-label={"Publish " + policy.policyCode + " v" + policy.version} onClick={() => void publish(policy)}>Publish</button></>}
              {policy.status === "published" && <button type="button" className="text-button" aria-label={"Retire " + policy.policyCode + " v" + policy.version} onClick={() => { setRetiring(policy); setRetirementReason(""); }}>Retire</button>}</td>
          </tr>)}
        </tbody></table></div>}</div>}
      {auditPolicy && <section className="panel calendar-history" aria-labelledby="policy-audit-title">
        <div className="panel-head"><div><h2 id="policy-audit-title">Policy audit history</h2><p>{auditPolicy.policyCode} · version {auditPolicy.version} · immutable tenant-scoped events</p></div><button type="button" className="btn secondary" onClick={() => { auditSequence.current++; setAuditPolicy(null); setAuditRows([]); }}>Close history</button></div>
        {auditError && <div className="alert" role="alert">{auditError}</div>}
        {auditRows.length === 0 && !auditLoading && !auditError ? <p className="muted">No audit entries were returned.</p> : <div className="calendar-history-list">{auditRows.map(row => <article className="calendar-history-card" key={row._id}>
          <div className="calendar-history-meta"><div><b>{row.action.replace(/-/g, " ")}</b><small>{new Date(row.occurredAt).toLocaleString()} · actor {row.actorId}</small></div><span className="pill neutral"><i/>v{row.version}</span></div>
          {row.reason && <p>{row.reason}</p>}
        </article>)}</div>}
        {auditLoading && <p className="loading" role="status" aria-live="polite" aria-atomic="true">Loading policy audit…</p>}
        {auditHasMore && <button type="button" className="btn secondary" disabled={auditLoading} onClick={() => void loadAudit(auditPolicy, true)}>Load older audit events</button>}
      </section>}
    </div>
  );
}
