import { useEffect, useState } from "react";

type DeviceReadiness = {
  online: boolean;
  installed: boolean;
  serviceWorker: "checking" | "active" | "registered" | "unavailable" | "unsupported";
  storage: "checking" | "available" | "unavailable" | "unsupported";
  usedBytes: number | null;
  quotaBytes: number | null;
  persistent: boolean | null;
};

const initialReadiness: DeviceReadiness = {
  online: typeof navigator === "undefined" ? false : navigator.onLine,
  installed: false,
  serviceWorker: "checking",
  storage: "checking",
  usedBytes: null,
  quotaBytes: null,
  persistent: null
};

function formatBytes(value: number | null): string {
  if (value === null || !Number.isFinite(value) || value < 0) return "Not reported";
  if (value < 1024) return value + " B";
  const units = ["KB", "MB", "GB", "TB"];
  let size = value / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) { size /= 1024; unit += 1; }
  return size.toFixed(1) + " " + units[unit];
}

type DeviceWorkspaceProps = { installAvailable: boolean; installed: boolean; installStatus: "idle" | "accepted" | "dismissed" | "unavailable"; installing: boolean; onInstall: () => void };

export default function DeviceWorkspace({ installAvailable, installed, installStatus, installing, onInstall }: DeviceWorkspaceProps) {
  const [state, setState] = useState<DeviceReadiness>(initialReadiness);
  const [persistenceRequest, setPersistenceRequest] = useState<"idle" | "requesting" | "granted" | "denied" | "unavailable">("idle");

  useEffect(() => {
    let cancelled = false;
    const updateNetwork = () => setState(current => ({ ...current, online: navigator.onLine }));
    const installed = (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches) ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    setState(current => ({ ...current, installed }));

    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);

    async function inspectCapabilities() {
      if (!("serviceWorker" in navigator)) {
        if (!cancelled) setState(current => ({ ...current, serviceWorker: "unsupported" }));
      } else {
        try {
          const registration = await navigator.serviceWorker.getRegistration();
          if (!cancelled) setState(current => ({
            ...current,
            serviceWorker: registration?.active ? "active" : registration ? "registered" : "unavailable"
          }));
        } catch {
          if (!cancelled) setState(current => ({ ...current, serviceWorker: "unavailable" }));
        }
      }

      if (!("storage" in navigator) || !navigator.storage?.estimate) {
        if (!cancelled) setState(current => ({ ...current, storage: "unsupported" }));
        return;
      }
      try {
        const [estimate, persistent] = await Promise.all([
          navigator.storage.estimate(),
          navigator.storage.persisted ? navigator.storage.persisted().catch(() => null) : Promise.resolve(null)
        ]);
        if (!cancelled) setState(current => ({
          ...current,
          storage: "available",
          usedBytes: typeof estimate.usage === "number" ? estimate.usage : null,
          quotaBytes: typeof estimate.quota === "number" ? estimate.quota : null,
          persistent
        }));
      } catch {
        if (!cancelled) setState(current => ({ ...current, storage: "unavailable" }));
      }
    }

    void inspectCapabilities();
    return () => {
      cancelled = true;
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
    };
  }, []);

  async function requestPersistentStorage() {
    if (!navigator.storage?.persist || persistenceRequest === "requesting" || state.persistent === true) return;
    setPersistenceRequest("requesting");
    try {
      await navigator.storage.persist();
      // Some browsers expose persist() without a reliable persisted() query.
      // Report a grant only when the resulting persistence state is confirmed.
      const persisted = typeof navigator.storage.persisted === "function"
        ? await navigator.storage.persisted().catch(() => null)
        : null;
      setState(current => ({ ...current, persistent: persisted }));
      setPersistenceRequest(persisted === true ? "granted" : persisted === false ? "denied" : "unavailable");
    } catch {
      setPersistenceRequest("unavailable");
    }
  }

  // Reconcile the app-level install prompt result with the browser display-mode signal.
  const isInstalled = installed || state.installed;

  const usagePercent = state.usedBytes !== null && state.quotaBytes !== null && state.quotaBytes > 0
    ? Math.min(100, Math.round(state.usedBytes / state.quotaBytes * 100))
    : null;

  return <div className="workspace-stack">
    <section className="panel">
      <p className="eyebrow">DEVICE & OFFLINE</p>
      <div className="panel-head"><div><h2>Device readiness</h2><p>Live browser capabilities for this ULMS installation.</p></div><span className={"pill " + (state.online ? "green" : "amber")} role="status" aria-live="polite" aria-atomic="true"><i/>{state.online ? "Online" : "Offline"}</span></div>
      <div className="device-readiness-grid">
        <article className="device-readiness-card"><span>NETWORK</span><strong>{state.online ? "Connected" : "Disconnected"}</strong><small>{state.online ? "The browser reports network connectivity." : state.serviceWorker === "active" ? "Network requests are unavailable; previously cached application resources may still load." : "Network requests are unavailable; offline application-shell availability is not confirmed."}</small></article>
        <article className="device-readiness-card"><span>APPLICATION INSTALL</span><strong>{isInstalled ? "Installed" : "Browser mode"}</strong><small>{isInstalled ? "ULMS is running as an installed application." : "Use the browser's install action when available."}</small></article>
        <article className="device-readiness-card"><span>SERVICE WORKER</span><strong>{state.serviceWorker === "active" ? "Active" : state.serviceWorker === "registered" ? "Registered" : state.serviceWorker === "checking" ? "Checking…" : state.serviceWorker === "unsupported" ? "Unsupported" : "Not detected"}</strong><small>Application-shell caching and update handling only; this does not confirm data synchronization.</small></article>
        <article className="device-readiness-card"><span>BROWSER STORAGE</span><strong>{state.storage === "available" ? "Available" : state.storage === "checking" ? "Checking…" : state.storage === "unsupported" ? "Unsupported" : "Unavailable"}</strong><small>{state.persistent === null ? "Persistence status not reported." : state.persistent ? "Browser granted persistent storage." : "Browser has not granted persistent storage."}</small></article>
      </div>
    </section>

    <section className="panel" aria-labelledby="device-install-title">
      <div className="panel-head"><div><h2 id="device-install-title">Install ULMS</h2><p>Install the application when this browser supports an install prompt.</p></div><span className={"pill " + (isInstalled ? "green" : "amber")}><i/>{isInstalled ? "Installed" : installAvailable ? "Ready to install" : "Browser menu available"}</span></div>
      <div className="panel-actions"><button type="button" className="btn secondary" onClick={() => void onInstall()} disabled={!installAvailable || isInstalled || installing}>{installing ? "Waiting for browser…" : isInstalled ? "ULMS installed" : installAvailable ? "Install ULMS app" : "Install prompt unavailable"}</button><span className="form-hint" role="status" aria-live="polite">{installStatus === "accepted" && isInstalled ? "The browser confirmed that ULMS was installed." : installStatus === "accepted" ? "The install request was accepted; waiting for the browser installation confirmation." : installStatus === "dismissed" ? "Installation was dismissed. You can install ULMS later from the browser menu." : installStatus === "unavailable" ? "The browser could not complete the install prompt. Use its application menu if installation is supported." : installAvailable ? "The browser has made its native installation prompt available." : "If no install prompt appears, open the browser menu and choose Install app or Add to Home Screen when offered."}</span></div>
      <p className="form-hint">Installation adds the web app to this device; it does not enable offline access to protected academic records or synchronize data.</p>
    </section>

    <section className="panel">
      <div className="panel-head"><div><h2>Browser storage capacity</h2><p>Origin-wide browser estimate, not an ULMS-only data measurement.</p></div></div>
      <div className="device-storage-metrics"><div><span>Estimated usage</span><b>{formatBytes(state.usedBytes)}</b></div><div><span>Estimated quota</span><b>{formatBytes(state.quotaBytes)}</b></div><div><span>Estimated usage ratio</span><b>{usagePercent === null ? "Not reported" : usagePercent + "%"}</b></div></div>
      {usagePercent !== null && <div className="device-storage-track" role="progressbar" aria-label="Estimated browser storage usage" aria-valuemin={0} aria-valuemax={100} aria-valuenow={usagePercent}><span style={{ width: usagePercent + "%" }}/></div>}
      <div className="panel-actions"><button type="button" className="btn secondary" onClick={() => void requestPersistentStorage()} disabled={state.persistent === true || persistenceRequest === "requesting" || typeof navigator === "undefined" || !navigator.storage?.persist}>{persistenceRequest === "requesting" ? "Requesting…" : state.persistent === true ? "Persistent storage granted" : "Request persistent storage"}</button><span className="form-hint" role="status" aria-live="polite">{persistenceRequest === "denied" ? "The browser declined persistent storage. ULMS will continue without assuming storage is protected from eviction." : persistenceRequest === "unavailable" ? "The browser could not confirm whether persistent storage was granted. ULMS will not report storage as persistent without confirmation." : persistenceRequest === "granted" ? "The browser granted persistent storage for this origin; this does not authorize offline academic-data caching." : "This asks the browser to reduce automatic storage eviction; it does not create an offline data cache."}</span></div>
      <p className="form-hint">The browser controls eviction and quota. Do not store sensitive academic records offline unless an approved tenant- and user-scoped offline data policy explicitly permits it.</p>
    </section>

    <section className="panel">
      <div className="panel-head"><div><h2>Offline data and device governance</h2><p>Capabilities that still require trusted-device APIs and governed synchronization services.</p></div><span className="pill amber"><i/>Backend integration pending</span></div>
      <ul className="workflow-steps">
        <li><span>1</span><div><b>Trusted device registration</b><small>Register a device against the signed-in identity, active tenant and approved device policy.</small></div></li>
        <li><span>2</span><div><b>Policy-approved offline data</b><small>Define data classification, cache scope, encryption, expiry and revocation rules before storing academic records.</small></div></li>
        <li><span>3</span><div><b>Durable synchronization queue</b><small>Persist authorized changes with idempotency keys and tenant/user context; do not queue unsupported mutations.</small></div></li>
        <li><span>4</span><div><b>Conflict and revocation handling</b><small>Resolve stale writes, revoked devices and audit history through server-authoritative workflows.</small></div></li>
      </ul>
      <div className="inline-note">This screen reports actual browser capabilities only. Device enrollment, encrypted academic-data caching and durable synchronization are not enabled by this frontend and are not simulated.</div>
    </section>
  </div>;
}
