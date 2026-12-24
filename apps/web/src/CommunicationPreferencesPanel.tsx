import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Matrix = { academic: boolean; finance: boolean; service: boolean; system: true };
type PreferenceResponse = { version: number; inApp: Matrix; updatedAt: string | null };
const DEFAULTS: Matrix = { academic: true, finance: true, service: true, system: true };

function isPreferenceResponse(value: unknown): value is PreferenceResponse {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  if (!Number.isSafeInteger(row.version) || (row.version as number) < 0 ||
      !row.inApp || typeof row.inApp !== "object" || Array.isArray(row.inApp)) return false;
  const matrix = row.inApp as Record<string, unknown>;
  return typeof matrix.academic === "boolean" && typeof matrix.finance === "boolean" &&
    typeof matrix.service === "boolean" && matrix.system === true &&
    (row.updatedAt === null || (typeof row.updatedAt === "string" &&
      Number.isFinite(Date.parse(row.updatedAt)) && new Date(row.updatedAt).toISOString() === row.updatedAt));
}

export function CommunicationPreferencesPanel({ request }: { request: ApiRequest }) {
  const [version, setVersion] = useState(0);
  const [values, setValues] = useState<Matrix>(DEFAULTS);
  const [savedValues, setSavedValues] = useState<Matrix>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const requestEpoch = useRef(0);

  const load = useCallback(async () => {
    const epoch = ++requestEpoch.current;
    setLoading(true);
    setMessage("");
    try {
      const result: unknown = await request("/communication-preferences/me");
      if (epoch !== requestEpoch.current) return;
      if (!isPreferenceResponse(result)) throw new Error("The communication preference response failed validation.");
      setVersion(result.version);
      setValues(result.inApp);
      setSavedValues(result.inApp);
      setUnavailable(false);
    } catch (error) {
      if (epoch !== requestEpoch.current) return;
      setUnavailable(true);
      setMessage(error instanceof Error ? error.message : "Communication preferences are unavailable.");
    } finally {
      if (epoch === requestEpoch.current) setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    void load();
    const reset = () => {
      requestEpoch.current += 1;
      setSaving(false);
      setValues(DEFAULTS);
      setSavedValues(DEFAULTS);
      setVersion(0);
      void load();
    };
    const expired = () => {
      requestEpoch.current += 1;
      setLoading(false);
      setSaving(false);
      setValues(DEFAULTS);
      setSavedValues(DEFAULTS);
      setVersion(0);
      setUnavailable(true);
      setMessage("Your session has expired. Sign in again to manage communication preferences.");
    };
    window.addEventListener("ulms:tenant-context-changed", reset);
    window.addEventListener("ulms:session-expired", expired);
    return () => {
      requestEpoch.current += 1;
      window.removeEventListener("ulms:tenant-context-changed", reset);
      window.removeEventListener("ulms:session-expired", expired);
    };
  }, [load]);

  const update = (key: "academic" | "finance" | "service", checked: boolean) => {
    setValues(current => ({ ...current, [key]: checked }));
    setMessage("");
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || loading || unavailable) return;
    const epoch = requestEpoch.current;
    setSaving(true);
    setMessage("");
    try {
      const result: unknown = await request("/communication-preferences/me", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ expectedVersion: version, inApp: values }),
      });
      if (epoch !== requestEpoch.current) return;
      if (!isPreferenceResponse(result) || result.version !== version + 1 ||
          result.inApp.academic !== values.academic || result.inApp.finance !== values.finance ||
          result.inApp.service !== values.service) {
        throw new Error("The saved preference response failed validation.");
      }
      setVersion(result.version);
      setValues(result.inApp);
      setSavedValues(result.inApp);
      setMessage("Your in-app notification preferences have been saved.");
    } catch (error) {
      if (epoch !== requestEpoch.current) return;
      setMessage(error instanceof Error ? error.message : "Preferences could not be saved. Reload and try again.");
    } finally {
      if (epoch === requestEpoch.current) setSaving(false);
    }
  };

  const changed = values.academic !== savedValues.academic ||
    values.finance !== savedValues.finance || values.service !== savedValues.service;

  return <section className="notifications-panel" aria-labelledby="communication-preferences-title">
    <div className="notifications-panel-head">
      <div><h2 id="communication-preferences-title">Notification preferences</h2>
        <p>Choose which optional in-app notification categories appear in your institution inbox.</p></div>
    </div>
    {loading && <p role="status">Loading your preferences…</p>}
    {unavailable && <div className="notifications-alert" role="alert">{message} Preferences require an authenticated session and active institution.</div>}
    {!loading && !unavailable && <form className="notifications-form" onSubmit={save}>
      <fieldset disabled={saving}>
        <legend>In-app notifications</legend>
        <label><input type="checkbox" checked={values.academic} onChange={event => update("academic", event.target.checked)} /> Academic updates</label>
        <label><input type="checkbox" checked={values.finance} onChange={event => update("finance", event.target.checked)} /> Finance updates</label>
        <label><input type="checkbox" checked={values.service} onChange={event => update("service", event.target.checked)} /> Service updates</label>
        <label><input type="checkbox" checked disabled /> Mandatory system and security notices</label>
      </fieldset>
      <div className="notifications-panel-actions">
        <button type="submit" className="notifications-button" disabled={!changed || saving}>{saving ? "Saving…" : "Save preferences"}</button>
        <button type="button" className="notifications-button secondary" onClick={() => { setValues(savedValues); setMessage(""); }} disabled={!changed || saving}>Discard changes</button>
        <button type="button" className="notifications-button secondary" onClick={() => void load()} disabled={saving}>Reload</button>
      </div>
    </form>}
    {message && !unavailable && <p role="status" className="notifications-alert">{message}</p>}
    <small>Changes are saved to this institution's tenant-scoped profile. Email, SMS and push delivery preferences are not offered until those delivery channels are implemented.</small>
  </section>;
}
