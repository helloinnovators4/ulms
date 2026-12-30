import { useEffect, useState } from 'react';

interface FixtureRecord {
  fixtureId: string;
  entityType: 'institution' | 'student' | 'course' | 'enrolment';
  demoOnly: true;
  displayName: string;
  attributes: Record<string, string | number | boolean>;
}
interface ConsumedDataset {
  datasetId: string;
  name: string;
  description: string;
  environment: 'TEST' | 'SANDBOX';
  records: FixtureRecord[];
}

export function TenantDemoFixtureConsumer({ accessToken, tenantId: activeTenantId }: { accessToken?: string; tenantId?: string }) {
  const [tenantId, setTenantId] = useState(activeTenantId ?? '');
  useEffect(() => { if (activeTenantId) setTenantId(activeTenantId); }, [activeTenantId]);
  const [datasetId, setDatasetId] = useState('');
  const [dataset, setDataset] = useState<ConsumedDataset>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const consume = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    setDataset(undefined);
    try {
      if (!accessToken) throw new Error('A verified OIDC session is required.');
      if (!tenantId.trim() || tenantId.trim().length > 128) throw new Error('Enter a valid tenant identifier.');
      if (!/^[0-9a-f-]{36}$/i.test(datasetId.trim())) throw new Error('Enter a valid demo dataset identifier.');
      const response = await fetch(`/api/tenant/demo-fixtures/${encodeURIComponent(datasetId.trim())}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-Tenant-ID': tenantId.trim(),
          Accept: 'application/json',
        },
      });
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('Tenant membership or demo-fixture consumption permission was not verified.');
        }
        throw new Error(`Tenant fixture request failed (${response.status}).`);
      }
      const result = await response.json() as ConsumedDataset;
      if (result.datasetId !== datasetId.trim() || !Array.isArray(result.records) ||
          result.records.length === 0 || result.records.some(record => record.demoOnly !== true)) {
        throw new Error('The API returned an invalid or non-demo fixture manifest.');
      }
      setDataset(result);
      setNotice('Read-only synthetic fixture manifest loaded. No institutional records were created or changed.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Tenant fixture consumption failed.');
    } finally {
      setBusy(false);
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
        <p className="mac-muted">The API verifies the bearer identity, active tenant membership, dataset availability and tenant policy. Caller-supplied tenant IDs are never trusted without membership verification.</p>
        <label className="mac-field">Tenant identifier
          <input value={tenantId} onChange={event => setTenantId(event.target.value)} maxLength={128} autoComplete="off" readOnly={Boolean(activeTenantId)} />
        </label>
        <label className="mac-field">MAC demo dataset identifier
          <input value={datasetId} onChange={event => setDatasetId(event.target.value)} maxLength={36} autoComplete="off" />
        </label>
        <button type="button" disabled={busy || !accessToken} onClick={() => void consume()}>
          {busy ? 'Verifying…' : 'Load tenant fixtures'}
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
      <p className="mac-footnote">This consumer is read-only. It does not seed, overwrite or delete institutional student, course, enrolment or institution records. MAC controls availability; tenant membership and policy control access. All consumption attempts are audited.</p>
    </main>
  );
}
