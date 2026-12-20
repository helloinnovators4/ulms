import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { isTermDependencyList, isTermDependencyMutationResult, isTermDependencyReleaseResult, type AcademicTermDependency, type AcademicTermDependencyType } from "./term-dependency-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
const dependencyTypes: { value: AcademicTermDependencyType; label: string }[] = [
  { value: "timetable", label: "Timetable" }, { value: "course-offering", label: "Course offering" },
  { value: "enrolment", label: "Enrolment" }, { value: "attendance", label: "Attendance" },
  { value: "assessment", label: "Assessment" }, { value: "finance", label: "Finance" }
];
function errorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message === "AUTH") return "Your account is not authorized to manage academic term dependencies.";
  if (error instanceof Error && error.message === "API") return "The academic dependency service is unavailable. No local or sample records are displayed.";
  return error instanceof Error ? error.message : fallback;
}
export default function AcademicTermDependenciesWorkspace({ request, calendarId, termCode, termName, termStatus, onClose }: {
  request: ApiRequest; calendarId: string; termCode: string; termName: string; termStatus: string; onClose: () => void;
}) {
  const [rows, setRows] = useState<AcademicTermDependency[]>([]);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState<"loading" | "ready" | "unauthorized" | "unavailable">("loading");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [type, setType] = useState<AcademicTermDependencyType>("course-offering");
  const [dependencyId, setDependencyId] = useState("");
  const [reasonById, setReasonById] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const sequence = useRef(0);
  const mutationSequence = useRef(0);
  const path = "/academic/calendars/" + encodeURIComponent(calendarId) + "/terms/" + encodeURIComponent(termCode) + "/dependencies";
  const load = useCallback(async (): Promise<boolean> => {
    const current = ++sequence.current;
    setLoading(true); setAvailability("loading"); setError("");
    try {
      const result: unknown = await request<unknown>(path);
      if (current !== sequence.current) return false;
      if (!isTermDependencyList(result, calendarId, termCode)) throw new Error("The dependency response failed validation.");
      setRows(result);
      setAvailability("ready");
      return true;
    } catch (cause) {
      if (current !== sequence.current) return false;
      setRows([]);
      setAvailability(cause instanceof Error && cause.message === "AUTH" ? "unauthorized" : "unavailable");
      setError(errorMessage(cause, "Academic term dependencies could not be loaded."));
      return false;
    } finally { if (current === sequence.current) setLoading(false); }
  }, [request, path, calendarId, termCode]);
  useEffect(() => {
    const clearProtectedDependencies = () => {
      sequence.current += 1;
      mutationSequence.current += 1;
      setRows([]);
      setLoading(false);
      setBusy(false);
      setDependencyId("");
      setReasonById({});
      setError("");
      setNotice("");
    };
    const handleTenantChange = () => {
      clearProtectedDependencies();
      setAvailability("loading");
      void load();
    };
    const handleSessionExpired = () => {
      clearProtectedDependencies();
      setAvailability("unauthorized");
      setError("Your session has expired. Sign in again to manage academic term dependencies.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    void load();
    return () => {
      clearProtectedDependencies();
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, [load]);

  async function register(event: FormEvent) {
    event.preventDefault();
    const id = dependencyId.trim();
    if (!id || id.length > 128) { setError("Enter a dependency identifier of 1–128 characters."); return; }
    const mutation = ++mutationSequence.current;
    setBusy(true); setError(""); setNotice("");
    try {
      const created: unknown = await request<unknown>(path, { method: "POST", body: JSON.stringify({ dependencyType: type, dependencyId: id }) });
      if (!isTermDependencyMutationResult(created, calendarId, termCode, { dependencyType: type, dependencyId: id, status: "active" })) {
        throw new Error("The dependency registration response failed parent, identity and active-state validation. Reload the term register before assuming it was registered.");
      }
      if (mutation !== mutationSequence.current) return;
      setDependencyId("");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setNotice(refreshed ? "Dependency registered against this published term." : "Dependency registration was accepted, but the register could not be refreshed. Reload before continuing.");
    } catch (cause) {
      if (mutation !== mutationSequence.current) return;
      setError(errorMessage(cause, "The dependency could not be registered."));
    } finally { if (mutation === mutationSequence.current) setBusy(false); }
  }
  async function release(item: AcademicTermDependency) {
    const reason = (reasonById[item._id] || "").trim();
    if (reason.length < 10 || reason.length > 500) { setError("A release reason of 10–500 characters is required."); return; }
    if (!window.confirm("Release " + item.dependencyType + " dependency " + item.dependencyId + "? This records an immutable event.")) return;
    const mutation = ++mutationSequence.current;
    setBusy(true); setError(""); setNotice("");
    try {
      const released: unknown = await request<unknown>(path + "/" + encodeURIComponent(item._id) + "/release", { method: "PATCH", body: JSON.stringify({ reason }) });
      if (!isTermDependencyReleaseResult(released, item._id)) {
        throw new Error("The dependency release response failed identifier and released-state validation. Reload the term register before assuming it was released.");
      }
      if (mutation !== mutationSequence.current) return;
      setReasonById(current => ({ ...current, [item._id]: "" }));
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setNotice(refreshed ? "Dependency released and recorded." : "Dependency release was accepted, but the register could not be refreshed. Reload before continuing.");
    } catch (cause) {
      if (mutation !== mutationSequence.current) return;
      setError(errorMessage(cause, "The dependency could not be released."));
    } finally { if (mutation === mutationSequence.current) setBusy(false); }
  }
  return <section className="panel calendar-dependencies" aria-labelledby="term-dependencies-title">
    <div className="panel-head"><div><p className="eyebrow">ACADEMIC TERM GOVERNANCE</p><h2 id="term-dependencies-title">Registered dependencies</h2><p>{termName} · {termCode} · calendar {calendarId}</p></div><button type="button" className="btn secondary" onClick={onClose}>Close</button></div>
    <div className="inline-note">Dependencies protect published academic terms from unsafe cancellation or lifecycle changes. Register only real domain record identifiers. Releasing a dependency requires a reason and is audited.</div>
    {error && <div className="alert" role="alert">{error}</div>}
    {notice && <div className="alert" role="status">{notice}</div>}
    {["scheduled", "active"].includes(termStatus) ? <form className="form-grid dependency-register" onSubmit={register}>
      <label>Dependency domain<select value={type} onChange={event => setType(event.target.value as AcademicTermDependencyType)}>{dependencyTypes.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <label>Existing domain record ID<input required maxLength={128} value={dependencyId} onChange={event => setDependencyId(event.target.value)} placeholder="Paste an existing record identifier"/></label>
      <div className="form-actions"><button type="submit" className="btn primary" disabled={busy || availability !== "ready" || !dependencyId.trim()}>{busy ? "Working…" : "Register dependency"}</button><button type="button" className="btn secondary" onClick={() => void load()} disabled={busy}>Refresh</button></div>
    </form> : <div className="inline-note">This term is {termStatus}. New dependencies cannot be registered after a term is completed or cancelled; existing links remain visible for controlled release.</div>}
    {loading || availability === "loading" ? <p className="loading" role="status" aria-live="polite" aria-atomic="true">Loading tenant-scoped dependencies…</p> : availability !== "ready" ? <div className="empty"><h3>{availability === "unauthorized" ? "Dependency register access denied" : "Dependency register unavailable"}</h3><p>The dependency API did not return a verified response. Refresh or check tenant permissions; no empty register is assumed.</p><button type="button" className="btn secondary" onClick={() => void load()} disabled={busy}>Retry</button></div> : rows.length === 0 ? <div className="empty"><h3>No dependencies registered</h3><p>This term currently has no linked domain records.</p></div> :
      <div className="table-scroll"><table><caption className="sr-only">Registered dependencies for {termName} ({termCode}) in calendar {calendarId}</caption><thead><tr><th scope="col">Domain</th><th scope="col">Record ID</th><th scope="col">Lifecycle</th><th scope="col">Registered</th><th scope="col">Release action</th></tr></thead><tbody>
        {rows.map(item => <tr key={item._id}><td>{dependencyTypes.find(option => option.value === item.dependencyType)?.label || item.dependencyType}</td><td><code>{item.dependencyId}</code><small>{item._id}</small></td>
          <td><span className={"pill " + (item.status === "active" ? "green" : "neutral")}><i/>{item.status}</span>{item.releasedAt && <small>Released {new Date(item.releasedAt).toLocaleString()}</small>}</td>
          <td>{new Date(item.createdAt).toLocaleString()}<small>By {item.createdBy}</small></td>
          <td>{item.status === "active" ? <div className="dependency-release"><label className="sr-only" htmlFor={"release-reason-" + item._id}>Release reason</label><textarea id={"release-reason-" + item._id} rows={2} maxLength={500} minLength={10} value={reasonById[item._id] || ""} onChange={event => setReasonById(current => ({ ...current, [item._id]: event.target.value }))} placeholder="Reason (10–500 characters)"/><button type="button" className="text-button" aria-label={"Release " + item.dependencyType + " dependency " + item.dependencyId} disabled={busy || (reasonById[item._id] || "").trim().length < 10} onClick={() => void release(item)}>Release</button></div> : <small>Released by {item.releasedBy || "recorded actor"}</small>}</td>
        </tr>)}
      </tbody></table></div>}
  </section>;
}
