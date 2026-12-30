import { useLayoutEffect, useRef, useState } from "react";
import { isTenantDemoFixture, type TenantDemoFixture } from "./tenant-demo-fixture-contract.mjs";
import { isCurrentTenantFixtureRequest } from "./tenant-demo-fixture-context.mjs";

export interface TenantDemoFixtureConsumerProps {
  accessToken?: string;
  tenantId?: string;
}

/** Read-only consumer for MAC-approved synthetic TEST/SANDBOX data. */
export function TenantDemoFixtureConsumer({ accessToken, tenantId: activeTenantId }: TenantDemoFixtureConsumerProps) {
  const [datasetId, setDatasetId] = useState("");
  const [dataset, setDataset] = useState<TenantDemoFixture>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const activeRequest = useRef<AbortController | null>(null);

  // Clear tenant-scoped data synchronously before paint whenever the authenticated
  // session or active tenant changes; never leave a previous tenant's fixture visible.
  useLayoutEffect(() => {
    activeRequest.current?.abort();
    activeRequest.current = null;
    setDatasetId("");
    setDataset(undefined);
    setBusy(false);
    setError("");
    setNotice("");
    return () => {
      activeRequest.current?.abort();
      activeRequest.current = null;
    };
  }, [activeTenantId, accessToken]);

  const consume = async () => {
    setBusy(true);
    setError("");
    setNotice("");
    setDataset(undefined);
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    try {
      const selectedTenant = activeTenantId?.trim() ?? "";
      const selectedDataset = datasetId.trim();
      if (!accessToken) throw new Error("A verified OIDC session is required.");
      if (!selectedTenant || selectedTenant.length > 128) throw new Error("Select a valid active tenant.");
      if (!/^[0-9a-f-]{36}$/i.test(selectedDataset)) throw new Error("Enter a valid demo dataset identifier.");
      const base = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "/api";
      const response = await fetch(`${base}/tenant/demo-fixtures/${encodeURIComponent(selectedDataset)}`, {
        method: "GET",
        credentials: "omit",
        cache: "no-store",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "X-Tenant-ID": selectedTenant,
          Accept: "application/json",
        },
      });
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("Tenant membership or demo-fixture consumption permission was not verified.");
        }
        if (response.status === 404) throw new Error("The tenant demo-fixture API is not available in this deployment.");
        throw new Error(`Tenant fixture request failed (${response.status}).`);
      }
      if (!isCurrentTenantFixtureRequest(activeRequest.current, controller)) return;
      const result: unknown = await response.json();
      if (!isCurrentTenantFixtureRequest(activeRequest.current, controller)) return;
      if (!isTenantDemoFixture(result, selectedDataset)) {
        throw new Error("The API returned an invalid or non-demo fixture manifest. No data was displayed.");
      }
      setDataset(result);
      setNotice("Read-only synthetic fixture manifest loaded. No institutional records were created or changed.");
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Tenant fixture consumption failed.");
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setBusy(false);
      }
    }
  };

  return (
    <main className="mac-shell">
      <header className="mac-header">
        <div><p className="eyebrow">ULMS · Tenant workspace</p><h1>Tenant test fixtures</h1>
          <p className="mac-muted">Consume MAC-approved synthetic datasets within a verified tenant membership.</p></div>
      </header>
      {!accessToken && <div className="mac-alert" role="status">Sign in with the institution identity provider before using tenant fixtures.</div>}
      {error && <div className="mac-alert mac-error" role="alert">{error}</div>}
      {notice && <div className="mac-alert" role="status">{notice}</div>}
      <section className="mac-panel" aria-labelledby="tenant-fixture-title">
        <h2 id="tenant-fixture-title">Select a tenant and dataset</h2>
        <p className="mac-muted">The tenant identifier is an untrusted selection hint. The API must independently verify bearer identity, active membership, dataset availability and tenant policy.</p>
        <label className="mac-field">Tenant identifier
          <input value={activeTenantId ?? ""} readOnly aria-readonly="true" placeholder="Select an institution in the workspace header" autoComplete="off" />
        </label>
        <label className="mac-field">MAC demo dataset identifier
          <input value={datasetId} onChange={event => setDatasetId(event.target.value)} maxLength={36} autoComplete="off" />
        </label>
        <button type="button" disabled={busy || !accessToken} onClick={() => void consume()}>
          {busy ? "Verifying…" : "Load tenant fixtures"}
        </button>
      </section>
      {dataset && <section className="mac-panel" aria-labelledby="tenant-fixture-results">
        <div className="mac-section-heading"><div><h2 id="tenant-fixture-results">{dataset.name}</h2>
          <p className="mac-muted">{dataset.environment} · {dataset.records.length} synthetic records · read only</p></div>
          <span className="mac-count">DEMO ONLY</span></div>
        <p className="mac-muted">{dataset.description}</p>
        <div className="mac-dataset-list">
          {dataset.records.map(record => <article className="mac-dataset" key={record.fixtureId}>
            <div className="mac-dataset-top"><h3>{record.entityType}: {record.displayName}</h3><span className="mac-demo-tag">DEMO ONLY</span></div>
            <p className="mac-id">Fixture ID: {record.fixtureId}</p>
            <pre className="mac-fixture-json">{JSON.stringify(record.attributes, null, 2)}</pre>
          </article>)}
        </div>
      </section>}
      <p className="mac-footnote">This consumer is read-only. It does not seed, overwrite or delete institutional records. MAC controls dataset availability; verified tenant membership and policy control access. Consumption attempts must be audited by the API.</p>
    </main>
  );
}
