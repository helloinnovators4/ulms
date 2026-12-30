import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Segment = { _id: string; name: string; description: string; roles: string[]; status: "active"; createdAt: string; updatedAt: string };
type Preview = { segmentId: string; roles: string[]; estimatedRecipients: number; calculatedAt: string };
type Props = { request: ApiRequest };
const ROLE_OPTIONS = ["student", "instructor", "faculty", "staff", "administrator", "librarian", "finance", "registrar"] as const;
function isSegmentList(value: unknown): value is { items: Segment[]; limit: number } {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return record.limit === 100 && Array.isArray(record.items) && record.items.length <= 100 &&
    record.items.every(item => {
      if (!item || typeof item !== "object") return false;
      const row = item as Record<string, unknown>;
      return typeof row._id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(row._id) &&
        typeof row.name === "string" && typeof row.description === "string" && Array.isArray(row.roles) &&
        row.roles.length > 0 && row.roles.every(role => typeof role === "string" && ROLE_OPTIONS.includes(role as typeof ROLE_OPTIONS[number])) &&
        row.status === "active" && typeof row.createdAt === "string" && Number.isFinite(Date.parse(row.createdAt)) &&
        typeof row.updatedAt === "string" && Number.isFinite(Date.parse(row.updatedAt));
    });
}
function isPreview(value: unknown): value is Preview {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return typeof row.segmentId === "string" && Array.isArray(row.roles) &&
    row.roles.every(role => typeof role === "string" && ROLE_OPTIONS.includes(role as typeof ROLE_OPTIONS[number])) &&
    typeof row.estimatedRecipients === "number" && Number.isSafeInteger(row.estimatedRecipients) &&
    row.estimatedRecipients >= 0 && typeof row.calculatedAt === "string" && Number.isFinite(Date.parse(row.calculatedAt));
}
export default function CommunicationAudienceWorkspace({ request }: Props) {
  const sequence = useRef(0);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "unauthorized" | "unavailable">("loading");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [roles, setRoles] = useState<string[]>(["student"]);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busyPreview, setBusyPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    const current = ++sequence.current;
    setState("loading");
    try {
      const result: unknown = await request("/communications/audiences/segments");
      if (current !== sequence.current) return;
      if (!isSegmentList(result)) throw new Error("INVALID_RESPONSE");
      setSegments(result.items);
      setState("ready");
      setMessage("");
    } catch (error) {
      if (current !== sequence.current) return;
      setSegments([]);
      const auth = error instanceof Error && error.message === "AUTH";
      setState(auth ? "unauthorized" : "unavailable");
      setMessage(auth ? "Your account does not have permission to view audience segments." :
        error instanceof Error && error.message === "INVALID_RESPONSE" ? "The audience service returned an invalid response." :
        "Audience segments are unavailable for the active institution.");
    }
  }, [request]);

  useEffect(() => {
    void refresh();
    const expired = () => {
      sequence.current += 1;
      setSegments([]);
      setPreview(null);
      setState("unauthorized");
      setMessage("Your session expired. Sign in again to manage audience segments.");
    };
    const tenantChanged = () => {
      sequence.current += 1;
      setSegments([]);
      setPreview(null);
      setState("loading");
      setMessage("Institution changed. Reloading tenant-scoped audience segments.");
      void refresh();
    };
    window.addEventListener("ulms:session-expired", expired);
    window.addEventListener("ulms:tenant-context-changed", tenantChanged);
    return () => {
      sequence.current += 1;
      window.removeEventListener("ulms:session-expired", expired);
      window.removeEventListener("ulms:tenant-context-changed", tenantChanged);
    };
  }, [refresh]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedRoles = [...new Set(roles)].sort();
    if (name.trim().length < 2 || name.trim().length > 100 || description.trim().length > 500 ||
      normalizedRoles.length < 1 || normalizedRoles.length > 7) {
      setMessage("Provide a 2–100 character name, an optional description up to 500 characters, and 1–7 unique roles.");
      return;
    }
    const current = sequence.current;
    setSaving(true);
    setMessage("");
    try {
      await request("/communications/audiences/segments", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), description: description.trim(), roles: normalizedRoles })
      });
      if (current !== sequence.current) return;
      setName("");
      setDescription("");
      setRoles(["student"]);
      await refresh();
      setMessage("Audience segment created. Preview its estimated membership before using it in communications.");
    } catch (error) {
      if (current !== sequence.current) return;
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "Your account is not permitted to create audience segments."
        : "The segment could not be created. Check for duplicate names and supported roles, then retry.");
    } finally {
      if (current === sequence.current) setSaving(false);
    }
  }

  async function loadPreview(segment: Segment) {
    const current = sequence.current;
    setBusyPreview(segment._id);
    setMessage("");
    try {
      const result: unknown = await request("/communications/audiences/segments/" + encodeURIComponent(segment._id) + "/preview");
      if (current !== sequence.current) return;
      if (!isPreview(result) || result.segmentId !== segment._id) throw new Error("INVALID_RESPONSE");
      setPreview(result);
    } catch (error) {
      if (current !== sequence.current) return;
      setPreview(null);
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "Your account is not permitted to preview this audience."
        : "Audience preview is unavailable. No recipient list or personal data was exposed.");
    } finally {
      if (current === sequence.current) setBusyPreview(null);
    }
  }

  return <section className="workspace-stack" aria-label="Communication audience management">
    <div className="panel">
      <div className="panel-head"><div><h2>Audience segments</h2><p>Tenant-scoped, role-based groups for controlled institutional communications.</p></div>
        <button className="btn secondary" type="button" onClick={() => void refresh()} disabled={state === "loading"}>↻ Refresh</button></div>
      {message && <div className="alert" role="status">{message}</div>}
      {state === "loading" ? <div className="loading" role="status">Loading audience segments…</div> :
        state !== "ready" ? <div className="empty"><h3>{state === "unauthorized" ? "Audience access required" : "Audience service unavailable"}</h3><p>{message}</p><button className="btn secondary" type="button" onClick={() => void refresh()}>Retry</button></div> :
        segments.length === 0 ? <div className="empty"><h3>No audience segments yet</h3><p>Create a reusable role-based segment for this institution.</p></div> :
        <div className="table-scroll"><table><caption className="sr-only">Active communication audience segments</caption><thead><tr><th>Name</th><th>Description</th><th>Included roles</th><th>Actions</th></tr></thead><tbody>
          {segments.map(segment => <tr key={segment._id}><td><b>{segment.name}</b><small>Active</small></td><td>{segment.description || "—"}</td><td>{segment.roles.join(", ")}</td><td><button className="text-button" type="button" disabled={busyPreview !== null} onClick={() => void loadPreview(segment)}>{busyPreview === segment._id ? "Calculating…" : "Preview size"}</button></td></tr>)}
        </tbody></table></div>}
      {preview && <div className="panel-subsection" aria-live="polite"><h3>Estimated audience size</h3><p><strong>{preview.estimatedRecipients.toLocaleString()}</strong> active tenant memberships currently match: {preview.roles.join(", ")}.</p><small>Calculated {new Date(preview.calculatedAt).toLocaleString()}. This is an estimate, not a recipient snapshot or delivery guarantee.</small></div>}
    </div>
    <form className="form-panel" onSubmit={create}>
      <div className="panel-head"><div><h2>Create audience segment</h2><p>Only supported institutional roles can be selected. Membership is evaluated server-side within the active tenant.</p></div></div>
      <div className="form-grid">
        <label>Segment name<input required minLength={2} maxLength={100} value={name} onChange={event => setName(event.target.value)} placeholder="Undergraduate students" /></label>
        <label>Description (optional)<input maxLength={500} value={description} onChange={event => setDescription(event.target.value)} placeholder="Students with active undergraduate membership" /></label>
      </div>
      <fieldset className="role-choice-group"><legend>Included roles (select 1–7)</legend>
        <div className="role-choice-grid">{ROLE_OPTIONS.map(role => <label key={role}><input type="checkbox" checked={roles.includes(role)} disabled={!roles.includes(role) && roles.length >= 7} onChange={event => setRoles(current => event.target.checked ? [...current, role] : current.filter(item => item !== role))} />{role}</label>)}</div>
      </fieldset>
      <div className="form-actions"><button className="btn primary" type="submit" disabled={saving || state !== "ready" || name.trim().length < 2 || roles.length < 1 || roles.length > 7}>{saving ? "Creating…" : "Create segment"}</button></div>
      <p className="inline-note">This workspace does not send messages or expose individual membership records. It creates a reusable segment and requests an aggregate preview from the authorized API.</p>
    </form>
  </section>;
}
