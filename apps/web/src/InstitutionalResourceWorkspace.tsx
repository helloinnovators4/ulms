import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  buildInstitutionalResourcePayload,
  INSTITUTIONAL_RESOURCE_TYPES,
  isInstitutionalResourceList,
  isInstitutionalResourceMutationResult,
  isInstitutionalResourceArchiveResult
} from "./institutional-resource-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Resource = {
  _id: string;
  tenantId: string;
  resourceType: typeof INSTITUTIONAL_RESOURCE_TYPES[number];
  resourceId: string;
  displayName: string;
  parentResourceType?: typeof INSTITUTIONAL_RESOURCE_TYPES[number];
  parentResourceId?: string;
  status: "active" | "archived";
  createdAt: string;
  updatedAt: string;
};
type LoadState = "idle" | "loading" | "ready" | "unauthorized" | "unavailable";
const labels: Record<string, string> = {
  student: "Student", enrollment: "Enrollment", staff: "Staff",
  course_offering: "Course offering", academic_program: "Academic programme",
  organization: "Organization", department: "Department", faculty: "Faculty"
};

export default function InstitutionalResourceWorkspace({ request }: { request: ApiRequest }) {
  const sequence = useRef(0);
  const mutationSequence = useRef(0);
  const [rows, setRows] = useState<Resource[]>([]);
  const [state, setState] = useState<LoadState>("idle");
  const [status, setStatus] = useState("active");
  const [type, setType] = useState("all");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [resourceType, setResourceType] = useState("student");
  const [resourceId, setResourceId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [parentResourceType, setParentResourceType] = useState("");
  const [parentResourceId, setParentResourceId] = useState("");
  const [studentResourceId, setStudentResourceId] = useState("");
  const [archiveTarget, setArchiveTarget] = useState<Resource | null>(null);
  const [archiveReason, setArchiveReason] = useState("");

  const load = useCallback(async (): Promise<boolean> => {
    const current = ++sequence.current;
    setState("loading");
    setMessage("");
    const params = new URLSearchParams({ status, limit: "100" });
    if (type !== "all") params.set("resourceType", type);
    try {
      const result: unknown = await request<unknown>("/academic/resources?" + params.toString());
      if (current !== sequence.current) return false;
      if (!isInstitutionalResourceList(result)) throw new Error("INVALID_RESPONSE");
      setRows(result.items as Resource[]);
      setState("ready");
      return true;
    } catch (error) {
      if (current !== sequence.current) return false;
      setRows([]);
      setState(error instanceof Error && error.message === "AUTH" ? "unauthorized" : "unavailable");
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "Your session or academic.resource.read permission is missing."
        : error instanceof Error && error.message === "INVALID_RESPONSE"
          ? "The registry returned an invalid response. No records were displayed."
          : "The institutional resource registry could not be loaded. Check tenant context and API availability.");
      return false;
    }
  }, [request, status, type]);

  useEffect(() => {
    const invalidatePendingWork = () => {
      sequence.current += 1;
      mutationSequence.current += 1;
      setSaving(false);
      setFormOpen(false);
      setArchiveTarget(null);
      setArchiveReason("");
      setMessage("");
    };
    const clearProtectedRegistry = () => {
      invalidatePendingWork();
      setRows([]);
      setQuery("");
      setResourceId("");
      setDisplayName("");
      setParentResourceType("");
      setParentResourceId("");
      setStudentResourceId("");
    };
    const handleTenantChange = () => {
      clearProtectedRegistry();
      void load();
    };
    const handleSessionExpired = () => {
      clearProtectedRegistry();
      setState("unauthorized");
      setMessage("Your session has expired. Sign in again to access institutional resource records.");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpired);
    void load();
    return () => {
      invalidatePendingWork();
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpired);
    };
  }, [load]);

  const visibleRows = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return rows.filter(row => [row.resourceType, row.resourceId, row.displayName, row.parentResourceType || "", row.parentResourceId || ""]
      .join(" ").toLocaleLowerCase().includes(needle));
  }, [rows, query]);

  async function create(event: FormEvent) {
    event.preventDefault();
    let payload: ReturnType<typeof buildInstitutionalResourcePayload>;
    try {
      payload = buildInstitutionalResourcePayload({ resourceType, resourceId, displayName, parentResourceType, parentResourceId, ...(resourceType === "enrollment" ? { studentResourceId } : {}) });
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      setMessage(code === "RESOURCE_TYPE_INVALID" ? "Choose a supported resource type."
        : code === "RESOURCE_ID_INVALID" ? "Enter a valid resource identifier (1–128 characters)."
        : code === "RESOURCE_NAME_INVALID" ? "Enter a display name of 1–200 characters."
        : code === "RESOURCE_PARENT_INCOMPLETE" ? "Enter both parent type and parent identifier, or leave both blank."
        : code === "RESOURCE_SELF_PARENT" ? "A resource cannot be its own parent."
        : code === "RESOURCE_STUDENT_LINK_TYPE_INVALID" ? "Only enrollment records can reference a student resource."
        : code === "RESOURCE_STUDENT_LINK_INVALID" ? "Enter a valid student resource identifier (1–128 characters)."
        : "Check the parent resource values.");
      return;
    }
    const mutation = ++mutationSequence.current;
    setSaving(true);
    setMessage("");
    try {
      const created: unknown = await request<unknown>("/academic/resources", { method: "POST", body: JSON.stringify(payload) });
      if (!isInstitutionalResourceMutationResult(created, { ...payload, status: "active" })) {
        throw new Error("The resource registration response failed tenant, identity, parent and active-state validation. Reload the registry before assuming it was registered.");
      }
      if (mutation !== mutationSequence.current) return;
      setFormOpen(false);
      setResourceId(""); setDisplayName(""); setParentResourceType(""); setParentResourceId(""); setStudentResourceId("");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? "Resource registration saved. The owning domain record was not created or changed."
        : "Resource registration was accepted, but the registry could not be refreshed. Reload before relying on the displayed list.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "You are not authorized to register institutional resources."
        : "Resource registration failed. Verify the parent exists in this tenant and retry.");
    } finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  async function archiveResource(row: Resource, reason?: string) {
    if (row.status !== "active") return;
    const mutation = ++mutationSequence.current;
    const isWithdrawal = row.resourceType === "enrollment";
    setSaving(true); setMessage("");
    try {
      const archived: unknown = await request<unknown>("/academic/resources/" + encodeURIComponent(row.resourceType) + "/" + encodeURIComponent(row.resourceId) + "/archive", {
        method: "POST",
        ...(isWithdrawal ? { headers: { "content-type": "application/json" }, body: JSON.stringify({ reason: reason?.trim(), expectedUpdatedAt: row.updatedAt }) } : {})
      });
      if (!isInstitutionalResourceArchiveResult(archived, row.resourceType, row.resourceId)) {
        throw new Error("The archive response failed resource identity and archived-state validation. Reload the registry before assuming it was archived.");
      }
      if (mutation !== mutationSequence.current) return;
      setArchiveTarget(null); setArchiveReason("");
      const refreshed = await load();
      if (mutation !== mutationSequence.current) return;
      setMessage(refreshed
        ? isWithdrawal ? "Enrolment withdrawn with a recorded reason. The student and course-offering records remain unchanged." : "Registry reference archived. The owning domain record remains unchanged."
        : "Archive was accepted, but the registry could not be refreshed. Reload before relying on the displayed lifecycle status.");
    } catch (error) {
      if (mutation !== mutationSequence.current) return;
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "You are not authorized to archive institutional resources."
        : error instanceof Error && error.message.includes("failed resource identity")
          ? error.message
          : isWithdrawal ? "Withdrawal was blocked. The enrolment may have changed; refresh it and verify the reason before retrying."
          : "Archive was blocked. The resource may have active children or may have changed; refresh and review the hierarchy.");
    } finally { if (mutation === mutationSequence.current) setSaving(false); }
  }

  function archive(row: Resource) {
    if (row.status !== "active") return;
    if (row.resourceType === "enrollment") {
      setArchiveTarget(row); setArchiveReason(""); setMessage("");
      return;
    }
    if (window.confirm("Archive the registry reference for " + row.displayName + "? This does not archive the owning domain record.")) {
      void archiveResource(row);
    }
  }

  async function confirmEnrollmentWithdrawal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!archiveTarget || archiveTarget.resourceType !== "enrollment" ||
        archiveReason.trim().length < 5 || archiveReason.trim().length > 500) return;
    await archiveResource(archiveTarget, archiveReason);
  }

  if (state === "loading" || state === "idle") return <div className="panel loading">Loading tenant resource registry…</div>;
  if (state !== "ready") return <div className="panel"><div className="empty"><h3>{state === "unauthorized" ? "Institutional registry access required" : "Registry service unavailable"}</h3><p>{message || "No sample records are displayed. Connect an authenticated tenant session to retrieve real registry entries."}</p></div><div className="center"><button type="button" className="btn secondary" onClick={() => void load()}>Retry connection</button></div></div>;

  return <div className="panel table-panel">
    <div className="panel-head"><div><h2>Institutional resource register</h2><p>{rows.length} tenant-scoped registry reference(s) loaded · maximum 100 per request</p></div><div className="row-actions"><button type="button" className="btn secondary" onClick={() => void load()} disabled={saving}>↻ Refresh</button><button type="button" className="btn primary" onClick={() => setFormOpen(open => !open)}>＋ Register resource</button></div></div>
    {message && <div className="alert" role="status">{message}</div>}
    {archiveTarget && <form className="form-panel" onSubmit={confirmEnrollmentWithdrawal}>
      <div className="panel-head"><div><h2>Withdraw enrolment</h2><p>{archiveTarget.displayName} · {archiveTarget.resourceId}</p></div><button type="button" className="close" onClick={() => { setArchiveTarget(null); setArchiveReason(""); }} disabled={saving}>×</button></div>
      <p className="inline-note">Withdrawal is a reasoned, version-checked lifecycle action. The active course offering and student identity records are not deleted.</p>
      <label>Withdrawal reason<textarea required minLength={5} maxLength={500} value={archiveReason} onChange={event => setArchiveReason(event.target.value)} /></label>
      <div className="form-actions"><button type="button" className="btn secondary" disabled={saving} onClick={() => { setArchiveTarget(null); setArchiveReason(""); }}>Cancel</button><button className="btn primary" disabled={saving || archiveReason.trim().length < 5}>{saving ? "Withdrawing…" : "Confirm withdrawal"}</button></div>
    </form>}
    {formOpen && <form className="form-panel" onSubmit={create}>
      <div className="panel-head"><div><h2>Register an existing resource</h2><p>This adds a registry reference only; create the student, staff, course or other domain record in its owning workflow.</p></div><button type="button" className="close" onClick={() => setFormOpen(false)}>×</button></div>
      <div className="form-grid">
        <label>Resource type<select required value={resourceType} onChange={event => { setResourceType(event.target.value); if (event.target.value === "enrollment") { setParentResourceType("course_offering"); setParentResourceId(""); } else { setStudentResourceId(""); if (parentResourceType === "course_offering") { setParentResourceType(""); setParentResourceId(""); } } }}>{INSTITUTIONAL_RESOURCE_TYPES.map(value => <option key={value} value={value}>{labels[value]}</option>)}</select></label>
        <label>Resource identifier<input required maxLength={128} value={resourceId} onChange={event => setResourceId(event.target.value)} placeholder="Existing domain record ID"/></label>
        <label>Display name<input required maxLength={200} value={displayName} onChange={event => setDisplayName(event.target.value)} placeholder="Registry display label"/></label>
        <label>Parent resource type{resourceType === "enrollment" ? " (required)" : " (optional)"}<select required={resourceType === "enrollment"} disabled={resourceType === "enrollment"} value={parentResourceType} onChange={event => setParentResourceType(event.target.value)}><option value="">No parent</option>{INSTITUTIONAL_RESOURCE_TYPES.map(value => <option key={value} value={value}>{labels[value]}</option>)}</select></label>
        <label>Parent resource identifier<input required={resourceType === "enrollment"} maxLength={128} value={parentResourceId} onChange={event => setParentResourceId(event.target.value)} placeholder={resourceType === "enrollment" ? "Existing course offering ID" : "Existing parent ID"}/></label>
        {resourceType === "enrollment" && <label>Linked student resource ID (required)<input required maxLength={128} value={studentResourceId} onChange={event => setStudentResourceId(event.target.value)} placeholder="Existing active student resource ID"/><small>Every enrolment must reference an existing active student in this tenant. Identity disclosure still requires a separate Gradebook permission.</small></label>}
      </div>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button><button className="btn primary" disabled={saving}>{saving ? "Registering…" : "Register reference"}</button></div>
    </form>}
    <div className="calendar-register-filters">
      <label>Search registry<input type="search" aria-label="Search institutional resources" placeholder="Search type, identifier, name or parent…" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <label>Resource type<select aria-label="Filter by resource type" value={type} onChange={event => setType(event.target.value)}><option value="all">All types</option>{INSTITUTIONAL_RESOURCE_TYPES.map(value => <option key={value} value={value}>{labels[value]}</option>)}</select></label>
      <label>Lifecycle status<select aria-label="Filter by lifecycle status" value={status} onChange={event => setStatus(event.target.value)}><option value="active">Active</option><option value="archived">Archived</option><option value="all">All statuses</option></select></label>
      {(query || type !== "all" || status !== "active") && <button type="button" className="btn secondary" onClick={() => { setQuery(""); setType("all"); setStatus("active"); }}>Clear filters</button>}
    </div>
    <p className="calendar-register-count" role="status" aria-live="polite">Showing {visibleRows.length} of {rows.length} loaded registry references</p>
    {rows.length === 100 && <div className="alert" role="status">The registry API has returned its 100-record limit. This endpoint does not expose pagination, so additional matching records may exist beyond this view. Narrow the resource type, lifecycle status or search before treating the displayed list as complete.</div>}
    {!visibleRows.length ? <div className="empty"><h3>{rows.length ? "No matching resources" : "No registered resources"}</h3><p>{rows.length ? "Change the search or filters to review other registry references." : "Register a reference only after its owning domain record has been created."}</p></div> :
      <div className="table-scroll"><table><caption className="sr-only">Institutional resource register with resource type, identifier, parent reference, lifecycle status, last update and available actions</caption><thead><tr><th scope="col">Resource</th><th scope="col">Identifier</th><th scope="col">Parent</th><th scope="col">Status</th><th scope="col">Updated</th><th scope="col">Actions</th></tr></thead><tbody>
        {visibleRows.map(row => <tr key={row._id}><td><b>{row.displayName}</b><small>{labels[row.resourceType]}</small></td><td><code>{row.resourceId}</code></td><td>{row.parentResourceType ? <>{labels[row.parentResourceType]} · <code>{row.parentResourceId}</code></> : "—"}</td><td><span className={"pill " + (row.status === "active" ? "green" : "amber")}><i/>{row.status}</span></td><td>{new Date(row.updatedAt).toLocaleString()}</td><td>{row.status === "active" ? <button type="button" className="text-button" disabled={saving} onClick={() => void archive(row)}>Archive reference</button> : "—"}</td></tr>)}
      </tbody></table></div>}
    <p className="form-hint">Registry entries are tenant-scoped metadata. Student identity, grades, contact details and other protected domain data are not displayed here.</p>
  </div>;
}
