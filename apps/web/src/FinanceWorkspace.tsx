import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import StudentLedgerWorkspace from "./StudentLedgerWorkspace";
import { isFinanceFeeSchedule, isFinanceFeeScheduleList } from "./finance-fee-schedule-contract.mjs";
import { validateFeeScheduleDraft } from "./finance-fee-schedule-input.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type FeeLine = { code: string; description: string; amountMinor: number; dueOffsetDays: number; refundable: boolean };
type FeeSchedule = {
  scheduleId: string; tenantId: string; programId: string; cohortId: string | null; termId: string;
  currency: string; effectiveFrom: string; effectiveTo: string | null; createdBy: string; version: number;
  status: "draft" | "published" | "retired"; lines: FeeLine[]; totalMinor: number;
  publishedBy?: string; publishedAt?: string; retiredBy?: string; retiredAt?: string; createdAt: string; updatedAt: string;
};
type LoadState = "loading" | "ready" | "unauthorized" | "unavailable";
function isList(value: unknown): value is { items: FeeSchedule[]; limit: number } {
  return isFinanceFeeScheduleList(value);
}
const emptyLine = (): FeeLine => ({ code: "TUITION", description: "Tuition fee", amountMinor: 0, dueOffsetDays: 0, refundable: false });

function FinanceFeeScheduleContent({ request }: { request: ApiRequest }) {
  const sequence = useRef(0);
  const mutation = useRef(0);
  const [rows, setRows] = useState<FeeSchedule[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [status, setStatus] = useState("all");
  const [programId, setProgramId] = useState("");
  const [termId, setTermId] = useState("");
  const [currency, setCurrency] = useState("EUR");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [lines, setLines] = useState<FeeLine[]>([emptyLine()]);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const current = ++sequence.current;
    // Do not leave an older institution's financial snapshot visible during revalidation.
    setRows([]);
    setState("loading");
    try {
      const params = new URLSearchParams({ limit: "100", status });
      const result: unknown = await request("/finance/fee-schedules?" + params.toString());
      if (current !== sequence.current) return;
      if (!isList(result)) throw new Error("INVALID_RESPONSE");
      setRows(result.items);
      setState("ready");
      setMessage("");
    } catch (error) {
      if (current !== sequence.current) return;
      setRows([]);
      setState(error instanceof Error && error.message === "AUTH" ? "unauthorized" : "unavailable");
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "Your account does not have permission to read fee schedules."
        : "Fee schedules are unavailable. Check the active institution, finance API and permissions. No sample transactions are displayed.");
    }
  }, [request, status]);

  useEffect(() => {
    const clear = () => {
      sequence.current += 1; mutation.current += 1;
      setRows([]); setFormOpen(false); setBusy(false); setState("loading");
      setMessage("Institution changed. Protected finance data was cleared.");
      void load();
    };
    const expired = () => {
      sequence.current += 1; mutation.current += 1;
      setRows([]); setFormOpen(false); setBusy(false); setState("unauthorized");
      setMessage("Your session expired. Sign in again to access finance records.");
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    window.addEventListener("ulms:tenant-context-changed", clear);
    window.addEventListener("ulms:session-expired", expired);
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    void load();
    return () => {
      sequence.current += 1; mutation.current += 1;
      window.removeEventListener("ulms:tenant-context-changed", clear);
      window.removeEventListener("ulms:session-expired", expired);
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [load]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateFeeScheduleDraft({ programId, termId, currency, effectiveFrom, effectiveTo, lines });
    if (validationError) {
      setMessage(validationError);
      return;
    }
    const current = ++mutation.current;
    setBusy(true); setMessage("");
    try {
      const created: unknown = await request("/finance/fee-schedules", {
        method: "POST", body: JSON.stringify({ programId, termId, currency, effectiveFrom,
          effectiveTo: effectiveTo || null, lines })
      });
      if (!isFinanceFeeSchedule(created) || created.status !== "draft" || created.programId !== programId || created.termId !== termId) {
        throw new Error("INVALID_RESPONSE");
      }
      if (current !== mutation.current) return;
      setFormOpen(false); setProgramId(""); setTermId(""); setEffectiveFrom(""); setEffectiveTo(""); setLines([emptyLine()]);
      await load();
      if (current === mutation.current) setMessage("Draft fee schedule created. It is not active until an independent authorized approver publishes it.");
    } catch (error) {
      if (current === mutation.current) setMessage(error instanceof Error && error.message === "AUTH"
        ? "You are not authorized to create fee schedules."
        : error instanceof Error && error.message === "INVALID_RESPONSE"
          ? "The API response could not be verified. Refresh before retrying."
          : "Fee schedule creation failed. Confirm the programme, published calendar term, effective dates and your permissions.");
    } finally { if (current === mutation.current) setBusy(false); }
  }

  async function transition(row: FeeSchedule, action: "publish" | "retire") {
    const current = ++mutation.current;
    setBusy(true); setMessage("");
    try {
      const result: unknown = await request("/finance/fee-schedules/" + encodeURIComponent(row.scheduleId) + "/" + action, {
        method: "POST", body: JSON.stringify({ expectedVersion: row.version, expectedUpdatedAt: row.updatedAt })
      });
      if (!isFinanceFeeSchedule(result) || result.scheduleId !== row.scheduleId ||
        result.version !== row.version + 1 || result.status !== (action === "publish" ? "published" : "retired")) {
        throw new Error("INVALID_RESPONSE");
      }
      if (current !== mutation.current) return;
      await load();
      if (current === mutation.current) setMessage("Fee schedule " + (action === "publish" ? "published" : "retired") + ". The versioned change was returned by the finance API.");
    } catch (error) {
      if (current === mutation.current) setMessage(error instanceof Error && error.message === "AUTH"
        ? "Your role is not authorized for this fee schedule transition."
        : error instanceof Error && error.message === "INVALID_RESPONSE"
          ? "The transition response could not be verified. Reload the schedule before taking further action."
          : "The fee schedule was not changed. It may have been updated concurrently or the independent-approval rule was not satisfied.");
    } finally { if (current === mutation.current) setBusy(false); }
  }

  return <section className="workspace-stack" aria-label="Finance fee schedules">
    <div className="panel">
      <div className="panel-head"><div><h2>Fee schedules</h2><p>Tenant-scoped programme fees, effective academic terms and independently approved publication.</p></div>
        <div className="row-actions"><button className="btn secondary" type="button" onClick={() => void load()} disabled={busy}>↻ Refresh</button>
          <button className="btn primary" type="button" onClick={() => setFormOpen(value => !value)} disabled={state !== "ready" || busy}>＋ New fee schedule</button></div>
      </div>
      {message && <div className="alert" role="status" aria-live="polite">{message}</div>}
      <div className="calendar-register-filters">
        <label>Schedule status<select aria-label="Filter fee schedules by status" value={status} onChange={event => setStatus(event.target.value)}>
          <option value="all">All statuses</option><option value="draft">Draft</option><option value="published">Published</option><option value="retired">Retired</option>
        </select></label>
      </div>
      {formOpen && <form className="form-panel" onSubmit={create}>
        <div className="panel-head"><div><h3>Create draft fee schedule</h3><p>Programme and term references are validated against this institution's active programme registry and published academic calendar.</p></div>
          <button type="button" className="close" onClick={() => setFormOpen(false)} aria-label="Close form">×</button></div>
        <div className="form-grid">
          <label>Academic programme ID<input required maxLength={128} value={programId} onChange={event => setProgramId(event.target.value)} placeholder="Programme resource ID"/></label>
          <label>Academic term ID<input required maxLength={160} value={termId} onChange={event => setTermId(event.target.value)} placeholder="calendarId:termCode"/></label>
          <label>Currency (ISO 4217)<input required minLength={3} maxLength={3} pattern="[A-Z]{3}" value={currency} onChange={event => setCurrency(event.target.value.toUpperCase())}/></label>
          <label>Effective from<input required type="date" value={effectiveFrom} onChange={event => setEffectiveFrom(event.target.value)}/></label>
          <label>Effective to<input type="date" min={effectiveFrom || undefined} value={effectiveTo} onChange={event => setEffectiveTo(event.target.value)}/></label>
        </div>
        <div className="terms-heading"><div><b>Fee lines</b><small>Amounts are integer minor units; for EUR, 12500 means €125.00.</small></div>
          <button type="button" className="btn secondary" disabled={lines.length >= 100} onClick={() => setLines(current => [...current, { ...emptyLine(), code: "FEE" + (current.length + 1) }])}>＋ Add line</button>
        </div>
        <div className="term-list">{lines.map((line, index) => <div className="term-editor" key={index}>
          <div className="term-editor-title"><b>Fee line {index + 1}</b><button type="button" className="text-button" disabled={lines.length === 1} onClick={() => setLines(current => current.filter((_, i) => i !== index))}>Remove</button></div>
          <div className="term-grid">
            <label>Code<input required maxLength={128} value={line.code} onChange={event => setLines(current => current.map((item, i) => i === index ? { ...item, code: event.target.value } : item))}/></label>
            <label>Description<input required maxLength={240} value={line.description} onChange={event => setLines(current => current.map((item, i) => i === index ? { ...item, description: event.target.value } : item))}/></label>
            <label>Amount (minor units)<input required type="number" min="0" step="1" value={line.amountMinor} onChange={event => setLines(current => current.map((item, i) => i === index ? { ...item, amountMinor: Number(event.target.value) } : item))}/></label>
            <label>Due offset (days)<input required type="number" min="0" max="3650" step="1" value={line.dueOffsetDays} onChange={event => setLines(current => current.map((item, i) => i === index ? { ...item, dueOffsetDays: Number(event.target.value) } : item))}/></label>
            <label className="checkbox-field"><input type="checkbox" checked={line.refundable} onChange={event => setLines(current => current.map((item, i) => i === index ? { ...item, refundable: event.target.checked } : item))}/> Refundable</label>
          </div>
        </div>)}</div>
        <div className="form-actions"><button type="button" className="btn secondary" onClick={() => setFormOpen(false)}>Cancel</button><button className="btn primary" disabled={busy}>{busy ? "Creating…" : "Create draft"}</button></div>
      </form>}
      {state === "loading" ? <p role="status">Loading fee schedules…</p> :
        state !== "ready" ? <div className="empty"><h3>{state === "unauthorized" ? "Finance permission required" : "Finance API unavailable"}</h3><p>Fee schedules are not fabricated. Connect an authenticated institution and the finance API to retrieve real records.</p><button className="btn secondary" type="button" onClick={() => void load()}>Retry</button></div> :
        rows.length === 0 ? <div className="empty"><h3>No fee schedules found</h3><p>Create a draft against an active programme and published academic term.</p></div> :
        <div className="table-scroll"><table><caption className="sr-only">Tenant-scoped fee schedules and their publication lifecycle</caption><thead><tr><th>Programme</th><th>Academic term</th><th>Effective period</th><th>Fees</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {rows.map(row => <tr key={row.scheduleId}><td><b>{row.programId}</b><small>Version {row.version}</small></td><td>{row.termId}</td>
            <td>{row.effectiveFrom}{row.effectiveTo ? " – " + row.effectiveTo : " onward"}</td>
            <td>{row.lines.length} line(s) · {row.currency} {row.totalMinor.toLocaleString()} minor units</td>
            <td><span className="pill">{row.status}</span></td>
            <td><div className="row-actions">{row.status === "draft" && <button className="text-button" type="button" disabled={busy} onClick={() => void transition(row, "publish")}>Publish</button>}
              {row.status === "published" && <button className="text-button" type="button" disabled={busy} onClick={() => void transition(row, "retire")}>Retire</button>}</div></td>
          </tr>)}
        </tbody></table></div>}
    </div>
  </section>;
}

export default function FinanceWorkspace({ request }: { request: ApiRequest }) {
  return <div className="workspace-stack"><FinanceFeeScheduleContent request={request}/><StudentLedgerWorkspace request={request}/></div>;
}
