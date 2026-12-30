import { useCallback, useEffect, useState } from 'react';
import { HostingDeploymentWorkspace } from './HostingDeploymentWorkspace';

type DemoOperation = 'create' | 'enable' | 'disable' | 'hide' | 'unhide' | 'remove';
type DemoRecord = {
  fixtureId: string;
  entityType: 'institution' | 'student' | 'course' | 'enrolment';
  demoOnly: true;
  displayName: string;
  attributes: Record<string, string | number | boolean>;
};
type DemoDatasetInput = {
  datasetId: string;
  name: string;
  description: string;
  environment: 'TEST' | 'SANDBOX';
  records: DemoRecord[];
};
type DatasetSummary = {
  datasetId: string;
  name: string;
  environment?: 'TEST' | 'SANDBOX';
  enabled: boolean;
  hidden: boolean;
  recordCount: number;
};
type ApprovalTask = {
  approvalId: string;
  action: DemoOperation;
  datasetId: string;
  dataset?: DemoDatasetInput;
  decision?: 'APPROVED' | 'REJECTED';
};

const API = '/api/platform/mac/demo-data';

export interface MacDemoDataConsoleProps {
  /** Open the hosting control-plane tab when the MAC hosting shortcut is selected. */
  initialSection?: 'demo-data' | 'hosting';
  /** Supplied by the authenticated OIDC session provider; never persisted by this component. */
  accessToken?: string;
}

export function MacDemoDataConsole({ accessToken, initialSection = 'demo-data' }: MacDemoDataConsoleProps) {
  const [section, setSection] = useState<'demo-data' | 'hosting'>(initialSection);
  const [datasets, setDatasets] = useState<DatasetSummary[]>([]);
  const [template, setTemplate] = useState<DemoDatasetInput | null>(null);
  const [approval, setApproval] = useState<ApprovalTask | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const request = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    if (!accessToken) throw new Error('A verified MAC OIDC session is required.');
    const response = await fetch(`${API}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error('Access denied. Verify your platform-admin grant and recent MFA step-up.');
      }
      throw new Error(`MAC demo-data request failed (${response.status}).`);
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }, [accessToken]);

  const refresh = useCallback(async () => {
    if (!accessToken) {
      setDatasets([]);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const inventory = await request<DatasetSummary[]>('');
      setDatasets(inventory);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load demo-data inventory.');
    } finally {
      setBusy(false);
    }
  }, [accessToken, request]);

  const sectionNavigation = (
    <nav className="mac-section-tabs" aria-label="Master Admin Console sections">
      <button type="button" aria-pressed={section === 'demo-data'} onClick={() => setSection('demo-data')}>Platform demo data</button>
      <button type="button" aria-pressed={section === 'hosting'} onClick={() => setSection('hosting')}>Cloud & hosting</button>
    </nav>
  );

  useEffect(() => { void refresh(); }, [refresh]);

  const beginApproval = async (action: DemoOperation, datasetId: string, dataset?: DemoDatasetInput) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await request<{ approvalId: string }>('/approvals', {
        method: 'POST', body: JSON.stringify({ action, datasetId, ...(dataset ? { dataset } : {}) }),
      });
      setApproval({ approvalId: result.approvalId, action, datasetId, ...(dataset ? { dataset } : {}) });
      setNotice('Approval requested. A different authorized platform administrator must decide it.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Approval request failed.');
    } finally {
      setBusy(false);
    }
  };

  const loadStandardFixture = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await request<DemoDatasetInput>('/fixtures/standard');
      setTemplate(result);
      setNotice('Synthetic fixture template loaded. Nothing has been saved or activated.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Fixture template unavailable.');
    } finally {
      setBusy(false);
    }
  };

  const decideApproval = async (decision: 'APPROVED' | 'REJECTED') => {
    if (!approval) return;
    setBusy(true);
    setError('');
    try {
      await request(`/approvals/${encodeURIComponent(approval.approvalId)}/decision`, {
        method: 'POST', body: JSON.stringify({ decision }),
      });
      setApproval({ ...approval, decision });
      setNotice(decision === 'APPROVED'
        ? 'Approval granted by the second administrator. The requested operation is not yet executed.'
        : 'Approval rejected. No dataset change was made.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Approval decision failed.');
    } finally {
      setBusy(false);
    }
  };

  const executeApproved = async () => {
    if (!approval || approval.decision !== 'APPROVED') return;
    setBusy(true);
    setError('');
    try {
      const { action, datasetId, approvalId, dataset } = approval;
      if (action === 'create') {
        await request('/datasets', { method: 'POST', body: JSON.stringify({ dataset, approvalId }) });
      } else if (action === 'enable' || action === 'disable') {
        await request(`/datasets/${encodeURIComponent(datasetId)}/enabled`, {
          method: 'PATCH', body: JSON.stringify({ enabled: action === 'enable', approvalId }),
        });
      } else if (action === 'hide' || action === 'unhide') {
        await request(`/datasets/${encodeURIComponent(datasetId)}/visibility`, {
          method: 'PATCH', body: JSON.stringify({ hidden: action === 'hide', approvalId }),
        });
      } else {
        await request(`/datasets/${encodeURIComponent(datasetId)}`, {
          method: 'DELETE', body: JSON.stringify({ approvalId }),
        });
      }
      setApproval(null);
      setTemplate(null);
      setNotice('Approved operation completed and audited.');
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Approved operation failed.');
    } finally {
      setBusy(false);
    }
  };

  if (!accessToken) {
    return (
      <section className="mac-panel" aria-labelledby="mac-title">
        <p className="eyebrow">ULMS · Master Admin Console</p>
        <h1 id="mac-title">Master Admin Console</h1>
        <p className="mac-muted">Connect a verified platform administrator OIDC session to manage platform configuration, hosting and isolated test datasets.</p>
        {sectionNavigation}
        <div className="mac-alert" role="status">Sign-in integration required. No access token is stored or requested by this screen.</div>
      </section>
    );
  }

  if (section === 'hosting') {
    return (
      <main className="mac-shell mac-control-plane">
        <header className="mac-header">
          <div><p className="eyebrow">ULMS · Master Admin Console</p><h1 id="mac-title">Platform deployment control</h1>
            <p className="mac-muted">Plan and govern deployments across hosting providers from MAC.</p></div>
        </header>
        {sectionNavigation}
        <HostingDeploymentWorkspace accessToken={accessToken} />
      </main>
    );
  }

  return (
    <main className="mac-shell">
      <header className="mac-header">
        <div><p className="eyebrow">ULMS · Master Admin Console</p><h1 id="mac-title">Master Admin Console</h1>
          <p className="mac-muted">Manage privileged platform configuration and synthetic test fixtures separately from institutional records.</p></div>
        <button type="button" onClick={() => void refresh()} disabled={busy}>Refresh inventory</button>
      </header>

      {sectionNavigation}
      {error && <div className="mac-alert mac-error" role="alert">{error}</div>}
      {notice && <div className="mac-alert" role="status">{notice}</div>}

      <section className="mac-panel" aria-labelledby="inventory-title">
        <div className="mac-section-heading"><div><h2 id="inventory-title">Dataset inventory</h2><p className="mac-muted">Only metadata is displayed. Dataset contents remain isolated.</p></div>
          <span className="mac-count">{datasets.length} datasets</span></div>
        {busy && <p className="mac-muted" role="status">Working…</p>}
        {!busy && datasets.length === 0 && <p className="mac-muted">No demo datasets are currently registered.</p>}
        <div className="mac-dataset-list">
          {datasets.map(dataset => <article className="mac-dataset" key={dataset.datasetId}>
            <div className="mac-dataset-top"><div><h3>{dataset.name}</h3><p className="mac-muted">{dataset.environment ?? 'TEST'} · {dataset.recordCount} records</p></div>
              <div className="mac-statuses"><span>{dataset.enabled ? 'Enabled' : 'Disabled'}</span><span>{dataset.hidden ? 'Hidden' : 'Visible'}</span></div></div>
            <p className="mac-id">ID: {dataset.datasetId}</p>
            <div className="mac-actions">
              <button type="button" disabled={busy} onClick={() => void beginApproval(dataset.enabled ? 'disable' : 'enable', dataset.datasetId)}>{dataset.enabled ? 'Turn off' : 'Turn on'}</button>
              <button type="button" disabled={busy} onClick={() => void beginApproval(dataset.hidden ? 'unhide' : 'hide', dataset.datasetId)}>{dataset.hidden ? 'Unhide' : 'Hide'}</button>
              <button type="button" className="mac-danger" disabled={busy} onClick={() => void beginApproval('remove', dataset.datasetId)}>Remove</button>
            </div>
          </article>)}
        </div>
      </section>

      <section className="mac-panel" aria-labelledby="fixtures-title">
        <div className="mac-section-heading"><div><h2 id="fixtures-title">Standard test fixtures</h2><p className="mac-muted">Fictional institution, student, course and enrolment records.</p></div>
          <button type="button" disabled={busy} onClick={() => void loadStandardFixture()}>Load fixture template</button></div>
        {template && <div className="mac-fixture">
          <h3>{template.name}</h3><p className="mac-muted">{template.description} · {template.records.length} records · TEST</p>
          <ul>{template.records.map(record => <li key={record.fixtureId}><strong>{record.entityType}</strong> — {record.displayName} <span className="mac-demo-tag">DEMO ONLY</span></li>)}</ul>
          <button type="button" disabled={busy} onClick={() => void beginApproval('create', template.datasetId, template)}>Request approval to create dataset</button>
        </div>}
      </section>

      {approval && <section className="mac-panel" aria-labelledby="approval-title">
        <h2 id="approval-title">Approval workflow</h2>
        <p>Operation: <strong>{approval.action}</strong> · Dataset: <code>{approval.datasetId}</code></p>
        <p className="mac-id">Approval reference: {approval.approvalId}</p>
        {!approval.decision ? <>
          <p className="mac-muted">An independent administrator with the approval permission must approve or reject this exact operation.</p>
          <div className="mac-actions"><button type="button" disabled={busy} onClick={() => void decideApproval('APPROVED')}>Approve as second administrator</button>
            <button type="button" className="mac-danger" disabled={busy} onClick={() => void decideApproval('REJECTED')}>Reject</button></div>
        </> : approval.decision === 'APPROVED' ? <>
          <p className="mac-muted">Approved. Execute only after the independent decision is recorded.</p>
          <button type="button" disabled={busy} onClick={() => void executeApproved()}>Execute approved operation</button>
        </> : <p className="mac-muted">Rejected. No operation was executed.</p>}
      </section>}
      <p className="mac-footnote">All changes require separate approval and are audited. New datasets start disabled and hidden. Production demo-data operations are blocked.</p>
    </main>
  );
}
