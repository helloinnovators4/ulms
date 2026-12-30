import { useEffect, useState } from "react";
import { applyWorkspacePreferences, DEFAULT_WORKSPACE_PREFERENCES, readWorkspacePreferences, writeWorkspacePreferences, type WorkspacePreferences } from "./workspace-preferences.mjs";

function browserStorage(): Pick<Storage, "getItem" | "setItem"> {
  try { return window.localStorage; }
  catch { return { getItem(_key: string) { throw new Error("Browser storage unavailable"); }, setItem(_key: string, _value: string) { throw new Error("Browser storage unavailable"); } }; }
}


export default function PreferencesWorkspace() {
  const [preferences, setPreferences] = useState<WorkspacePreferences>(DEFAULT_WORKSPACE_PREFERENCES);
  const [saveMessage, setSaveMessage] = useState("Loading this browser's preferences…");
  useEffect(() => {
    const current = readWorkspacePreferences(browserStorage());
    setPreferences(current);
    applyWorkspacePreferences(document.documentElement, current);
    setSaveMessage("Preferences loaded from this device.");
  }, []);
  function update(next: WorkspacePreferences) {
    setPreferences(next);
    applyWorkspacePreferences(document.documentElement, next);
    setSaveMessage(writeWorkspacePreferences(browserStorage(), next)
      ? "Preferences saved on this device."
      : "This browser blocked local storage. The preference applies for this session only.");
  }
  return <div className="workspace-stack">
    <section className="panel"><p className="eyebrow">PERSONAL SETTINGS</p><div className="panel-head"><div><h2>Workspace preferences</h2><p>Adjust how ULMS is presented on this device.</p></div><span className="pill green"><i/>Local preferences</span></div>
      <div className="inline-note">These settings affect presentation only. They are stored in this browser, are not synchronized between devices or institutions, and do not change permissions, identity, tenant context or academic records.</div>
    </section>
    <section className="panel preferences-panel" aria-labelledby="preferences-density-title"><div className="panel-head"><div><h2 id="preferences-density-title">Workspace density</h2><p>Choose the amount of space used by navigation and information cards.</p></div></div>
      <label className="preferences-control"><span><b>Display density</b><small>Compact fits more content on screen; comfortable preserves the default spacing.</small></span>
        <select value={preferences.density} onChange={event => update({ ...preferences, density: event.target.value === "compact" ? "compact" : "comfortable" })}><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select>
      </label>
    </section>
    <section className="panel preferences-panel" aria-labelledby="preferences-motion-title"><div className="panel-head"><div><h2 id="preferences-motion-title">Motion and accessibility</h2><p>Reduce decorative transitions and animations throughout the workspace.</p></div></div>
      <label className="preferences-toggle"><span><b>Reduce motion</b><small>Keep state changes and navigation functional while removing non-essential movement.</small></span>
        <input type="checkbox" checked={preferences.reduceMotion} onChange={event => update({ ...preferences, reduceMotion: event.target.checked })}/>
      </label>
    </section>
    <section className="panel"><div className="panel-head"><div><h2>Preference status</h2><p role="status" aria-live="polite">{saveMessage}</p></div><button type="button" className="btn secondary" onClick={() => update(DEFAULT_WORKSPACE_PREFERENCES)}>Restore defaults</button></div>
      <p className="form-hint">Browser storage can be cleared by your browser or device. These preferences are not a backup and contain no institutional or personal academic data.</p>
    </section>
  </div>;
}
