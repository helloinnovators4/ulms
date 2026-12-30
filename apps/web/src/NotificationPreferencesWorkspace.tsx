import { useCallback, useEffect, useRef, useState } from "react";
import { getActiveTenantId } from "./auth-client";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Category = "academic" | "finance" | "service" | "system";
type Channel = "inApp" | "email" | "push";
type Matrix = Record<Category, Record<Channel, boolean>>;
type Snapshot = { preferences: Matrix; updatedAt: string | null; schemaVersion: 1 };
type Props = { request: ApiRequest };
const CATEGORIES: readonly Category[] = ["academic", "finance", "service", "system"];
const CHANNELS: readonly Channel[] = ["inApp", "email", "push"];
const LABELS: Record<Category, string> = {
  academic: "Academic updates",
  finance: "Finance and payments",
  service: "Student and institutional services",
  system: "System and security notices"
};
const DEFAULTS: Matrix = {
  academic: { inApp: true, email: true, push: false },
  finance: { inApp: true, email: true, push: false },
  service: { inApp: true, email: false, push: false },
  system: { inApp: true, email: true, push: false }
};
function validateSnapshot(value: unknown): Snapshot {
  if (!value || typeof value !== "object") throw new Error("INVALID");
  const row = value as Record<string, unknown>;
  if (row.schemaVersion !== 1 || !(row.updatedAt === null ||
      (typeof row.updatedAt === "string" && Number.isFinite(Date.parse(row.updatedAt)) && new Date(row.updatedAt).toISOString() === row.updatedAt)) ||
      !row.preferences || typeof row.preferences !== "object") throw new Error("INVALID");
  const source = row.preferences as Record<string, unknown>;
  if (Object.keys(source).length !== 4 || CATEGORIES.some(category => !source[category] || typeof source[category] !== "object")) throw new Error("INVALID");
  const matrix = {} as Matrix;
  for (const category of CATEGORIES) {
    const channels = source[category] as Record<string, unknown>;
    if (Object.keys(channels).length !== 3 || CHANNELS.some(channel => typeof channels[channel] !== "boolean")) throw new Error("INVALID");
    matrix[category] = { inApp: channels.inApp as boolean, email: channels.email as boolean, push: channels.push as boolean };
  }
  if (matrix.system.inApp !== true) throw new Error("INVALID");
  return { preferences: matrix, updatedAt: row.updatedAt as string | null, schemaVersion: 1 };
}
export default function NotificationPreferencesWorkspace({ request }: Props) {
  const sequence = useRef(0);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [draft, setDraft] = useState<Matrix>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const current = ++sequence.current;
    const tenant = getActiveTenantId();
    setLoading(true);
    setMessage("");
    setSnapshot(null);
    if (!tenant) {
      setLoading(false);
      setMessage("Select an active institution to manage notification preferences.");
      return;
    }
    try {
      const result = validateSnapshot(await request<unknown>("/notifications/preferences/me"));
      if (current !== sequence.current || getActiveTenantId() !== tenant) return;
      setSnapshot(result);
      setDraft(result.preferences);
    } catch (error) {
      if (current !== sequence.current) return;
      setMessage(error instanceof Error && error.message === "AUTH"
        ? "Your account cannot access notification preferences in this institution."
        : "Notification preferences are unavailable. Existing delivery settings have not been changed.");
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    void load();
    const tenantChanged = () => { sequence.current += 1; setSnapshot(null); setDraft(DEFAULTS); void load(); };
    const sessionExpired = () => { sequence.current += 1; setSnapshot(null); setDraft(DEFAULTS); setLoading(false); setMessage("Your session expired. Sign in again to manage notification preferences."); };
    window.addEventListener("ulms:tenant-context-changed", tenantChanged);
    window.addEventListener("ulms:session-expired", sessionExpired);
    return () => {
      sequence.current += 1;
      window.removeEventListener("ulms:tenant-context-changed", tenantChanged);
      window.removeEventListener("ulms:session-expired", sessionExpired);
    };
  }, [load]);

  function change(category: Category, channel: Channel, checked: boolean) {
    if (category === "system" && channel === "inApp") return;
    setDraft(current => ({ ...current, [category]: { ...current[category], [channel]: checked } }));
  }
  async function save() {
    if (!snapshot || saving) return;
    const current = sequence.current;
    const tenant = getActiveTenantId();
    if (!tenant) { setMessage("Select an active institution before saving."); return; }
    setSaving(true);
    setMessage("");
    try {
      const body: { preferences: Matrix; expectedUpdatedAt?: string } = { preferences: draft };
      if (snapshot.updatedAt !== null) body.expectedUpdatedAt = snapshot.updatedAt;
      const result = validateSnapshot(await request<unknown>("/notifications/preferences/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }));
      if (current !== sequence.current || getActiveTenantId() !== tenant) return;
      setSnapshot(result);
      setDraft(result.preferences);
      setMessage("Notification preferences saved.");
    } catch (error) {
      if (current !== sequence.current) return;
      setMessage(error instanceof Error && error.message === "AUTH"
          ? "Your account is not permitted to update notification preferences."
          : "The server rejected this update or detected a concurrent change. Reload the latest settings before retrying; your previous settings remain in effect.");
    } finally {
      if (current === sequence.current) setSaving(false);
    }
  }

  return <section className="workspace-stack" aria-label="Notification delivery preferences">
    <div className="panel"><div className="panel-head"><div><h2>Notification preferences</h2><p>Choose optional delivery channels for each category in your active institution.</p></div>
      <button className="btn secondary" type="button" onClick={() => void load()} disabled={loading || saving}>↻ Reload</button></div>
      <div className="inline-note">These are personal delivery preferences, separate from browser display settings. Platform and security notices always remain available in the authenticated in-app inbox.</div>
      {message && <div className="alert" role="status">{message}</div>}
      {loading ? <div className="loading" role="status">Loading notification preferences…</div> :
        snapshot ? <div className="table-scroll"><table><caption className="sr-only">Notification delivery preferences by category and channel</caption><thead><tr><th>Category</th><th>In-app</th><th>Email</th><th>Push</th></tr></thead><tbody>
          {CATEGORIES.map(category => <tr key={category}><th scope="row">{LABELS[category]}{category === "system" && <small>Required in-app channel</small>}</th>
            {CHANNELS.map(channel => <td key={channel}><label className="preference-channel"><input type="checkbox" checked={draft[category][channel]} disabled={saving || (category === "system" && channel === "inApp")} onChange={event => change(category, channel, event.target.checked)} /><span className="sr-only">{LABELS[category]} {channel}</span></label></td>)}
          </tr>)}
        </tbody></table></div> : <div className="empty"><h3>Preferences not loaded</h3><p>Reload after confirming your institutional access.</p></div>}
      {snapshot && <div className="form-actions"><span className="inline-note">Changes are saved with optimistic concurrency protection.</span><button className="btn primary" type="button" disabled={saving || loading} onClick={() => void save()}>{saving ? "Saving…" : "Save notification preferences"}</button></div>}
      {snapshot?.updatedAt && <p className="form-hint">Last updated: {new Date(snapshot.updatedAt).toLocaleString()}</p>}
    </div>
  </section>;
}
