import { useCallback, useEffect, useRef, useState } from 'react';
import { isApprovalPendingResult, isApprovalDecisionResult, isOwnApprovalStatusResult, isDemoDatasetInput, isDemoDatasetInventory } from './mac-demo-data-contract.mjs';
import { isMacSessionCurrent } from './mac-session-contract.mjs';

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
  environment: 'TEST' | 'SANDBOX';
  enabled: boolean;
  hidden: boolean;
  recordCount: number;
};
type PendingApproval = { approvalId: string; action: DemoOperation; datasetId: string; requestedBy: string; requestedAt: string; expiresAt: string };
type ApprovalTask = {
  approvalId: string;
  action: DemoOperation;
  datasetId: string;
  dataset?: DemoDatasetInput;
  decision?: 'APPROVED' | 'REJECTED';
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'EXECUTED';
};

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/api';
const API = API_BASE + '/platform/mac/demo-data';

export interface MacDemoDataConsoleProps {
  /** Supplied by the authenticated OIDC session provider; never persisted by this component. */
  accessToken?: string;
}

export function MacDemoDataConsole({ accessToken }: MacDemoDataConsoleProps) {
  const [datasets, setDatasets] = useState<DatasetSummary[]>([]);
  const [template, setTemplate] = useState<DemoDatasetInput | null>(null);
  const [approval, setApproval] = useState<ApprovalTask | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
  const [approvalQueueState, setApprovalQueueState] = useState<'idle' | 'loading' | 'ready' | 'unavailable' | 'denied'>('idle');
  const [busy, setBusy] = useState(false);
  const [inventoryState, setInventoryState] = useState<'idle' | 'loading' | 'ready' | 'unavailable' | 'denied'>('loading');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [environmentFilter, setEnvironmentFilter] = useState<'all' | 'TEST' | 'SANDBOX'>('all');
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleDatasets = datasets.filter(dataset => (environmentFilter === 'all' || dataset.environment === environmentFilter) && [dataset.datasetId, dataset.name, dataset.environment].join(' ').toLocaleLowerCase().includes(normalizedQuery));
  const inventorySequence = useRef(0);
  const approvalSequence = useRef(0);
  const sessionToken = useRef(accessToken);
  sessionToken.current = accessToken;

  useEffect(() => {
    inventorySequence.current += 1;
    setDatasets([]);
    setTemplate(null);
    setApproval(null);
    setPendingApprovals([]);
    setApprovalQueueState(accessToken ? 'loading' : 'idle');
    setError('');
    setNotice('');
    setBusy(false);
    setInventoryState(accessToken ? 'loading' : 'idle');
    return () => {
      if (sessionToken.current === accessToken) sessionToken.current = undefined;
      inventorySequence.current += 1;
    };
  }, [accessToken]);

  const request = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    if (!accessToken) throw new Error('A verified MAC OIDC session is required.');
    const response = await fetch(`${API}${path}`, {
      ...init,
      credentials: 'omit',
      cache: 'no-store',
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
    const sequence = ++inventorySequence.current;
    if (!accessToken) {
      setDatasets([]);
      setInventoryState('idle');
      setBusy(false);
      return;
    }
    setBusy(true);
    setInventoryState('loading');
    setError('');
    try {
      const inventory: unknown = await request<unknown>('');
      if (sequence !== inventorySequence.current) return;
      if (!isDemoDatasetInventory(inventory)) throw new Error('The MAC demo-data inventory failed response validation.');
      setDatasets(inventory);
      setInventoryState('ready');
    } catch (cause) {
      if (sequence !== inventorySequence.current) return;
      setDatasets([]);
      setInventoryState(cause instanceof Error && cause.message.startsWith('Access denied.') ? 'denied' : 'unavailable');
      setApproval(null);
      setError(cause instanceof Error ? cause.message : 'Unable to load demo-data inventory.');
    } finally {
      if (sequence === inventorySequence.current) setBusy(false);
    }
  }, [accessToken, request]);

  useEffect(() => {
    void refresh();
    return () => { inventorySequence.current += 1; };
  }, [refresh]);

  const loadApprovals = useCallback(async () => {
    const sequence = ++approvalSequence.current;
    if (!accessToken) {
      setPendingApprovals([]);
      setApprovalQueueState('idle');
      return;
    }
    setApprovalQueueState('loading');
    try {
      const result: unknown = await request<unknown>('/approvals');
      if (sequence !== approvalSequence.current) return;
      if (!Array.isArray(result) || result.length > 100 || !result.every(item =>
        item && typeof item === 'object' &&
        typeof (item as PendingApproval).approvalId === 'string' &&
        typeof (item as PendingApproval).datasetId === 'string' &&
        ['create', 'enable', 'disable', 'hide', 'unhide', 'remove'].includes((item as PendingApproval).action) &&
        typeof (item as PendingApproval).requestedBy === 'string' &&
        typeof (item as PendingApproval).requestedAt === 'string' &&
        typeof (item as PendingApproval).expiresAt === 'string'
      )) throw new Error('The approval queue returned an invalid response.');
      setPendingApprovals(result as PendingApproval[]);
      setApprovalQueueState('ready');
    } catch (cause) {
      if (sequence !== approvalSequence.current) return;
      setPendingApprovals([]);
      setApprovalQueueState(cause instanceof Error && cause.message.startsWith('Access denied.') ? 'denied' : 'unavailable');
    }
  }, [accessToken, request]);

  useEffect(() => {
    void loadApprovals();
    return () => { approvalSequence.current += 1; };
  }, [loadApprovals]);

  const decideQueuedApproval = async (item: PendingApproval, decision: 'APPROVED' | 'REJECTED') => {
    if (busy) return;
    const expectedSession = accessToken;
    setBusy(true);
    setError('');
    try {
      const result: unknown = await request<unknown>(`/approvals/${encodeURIComponent(item.approvalId)}/decision`, {
        method: 'POST', body: JSON.stringify({ decision }),
      });
      if (!isMacSessionCurrent(expectedSession, sessionToken.current)) return;
      if (!isApprovalDecisionResult(result, item.approvalId, decision)) throw new Error('The approval decision response failed identifier and requested-decision validation.');
      setNotice(decision === 'APPROVED' ? 'Independent approval recorded. Dataset execution remains a separate protected step.' : 'Approval rejected. No dataset change was made.');
      await loadApprovals();
    } catch (cause) {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setError(cause instanceof Error ? cause.message : 'Approval decision failed.');
    } finally {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setBusy(false);
    }
  };

  const beginApproval = async (action: DemoOperation, datasetId: string, dataset?: DemoDatasetInput) => {
    if (inventoryState !== 'ready') return;
    const expectedSession = accessToken;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result: unknown = await request<unknown>('/approvals', {
        method: 'POST', body: JSON.stringify({ action, datasetId, ...(dataset ? { dataset } : {}) }),
      });
      if (!isMacSessionCurrent(expectedSession, sessionToken.current)) return;
      if (!isApprovalPendingResult(result, action, datasetId)) throw new Error('The approval service returned an invalid pending approval reference.');
      setApproval({ approvalId: result.approvalId, action, datasetId, status: 'PENDING', ...(dataset ? { dataset } : {}) });
      setNotice('Approval requested. A different authorized platform administrator must decide it.');
    } catch (cause) {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setError(cause instanceof Error ? cause.message : 'Approval request failed.');
    } finally {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setBusy(false);
    }
  };

  const refreshOwnApprovalStatus = async () => {
    if (!approval || busy) return;
    const expectedSession = accessToken;
    setBusy(true);
    setError('');
    try {
      const result: unknown = await request<unknown>(`/approvals/${encodeURIComponent(approval.approvalId)}`);
      if (!isMacSessionCurrent(expectedSession, sessionToken.current)) return;
      if (!isOwnApprovalStatusResult(result, { approvalId: approval.approvalId })) {
        throw new Error('The approval status response failed requester, identity, lifecycle and timestamp validation.');
      }
      const status = (result as { status: ApprovalTask['status'] }).status;
      setApproval({ ...approval, status, decision: status === 'APPROVED' || status === 'REJECTED' ? status : undefined });
      setNotice(status === 'APPROVED'
        ? 'The independent administrator approved this request. Execution is not yet available; no dataset change has been made.'
        : status === 'REJECTED' ? 'The independent administrator rejected this request.'
        : status === 'EXPIRED' ? 'This approval request expired without execution.'
        : status === 'EXECUTED' ? 'This approved operation has been executed.' : 'The request remains pending independent review.');
    } catch (cause) {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setError(cause instanceof Error ? cause.message : 'Approval status unavailable.');
    } finally {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setBusy(false);
    }
  };


  const executeApprovedOperation = async () => {
    if (!approval || approval.status !== 'APPROVED' || busy) return;
    const expectedSession = accessToken;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await request<{ approvalId: string; status: string }>(
        '/approvals/' + encodeURIComponent(approval.approvalId) + '/execute',
        { method: 'POST' },
      );
      if (!isMacSessionCurrent(expectedSession, sessionToken.current)) return;
      if (!result || result.approvalId !== approval.approvalId || result.status !== 'EXECUTED') {
        throw new Error('The execution service returned an invalid result.');
      }
      setApproval({ ...approval, status: 'EXECUTED' });
      setNotice('Approved demo-data operation executed and recorded in the platform audit trail.');
      await refresh();
    } catch (cause) {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setError(cause instanceof Error ? cause.message : 'Demo-data execution failed.');
    } finally {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setBusy(false);
    }
  };

  const loadStandardFixture = async () => {
    if (inventoryState !== 'ready') return;
    const expectedSession = accessToken;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result: unknown = await request<unknown>('/fixtures/standard');
      if (!isMacSessionCurrent(expectedSession, sessionToken.current)) return;
      if (!isDemoDatasetInput(result)) throw new Error('The standard fixture template failed synthetic-data validation.');
      setTemplate(result);
      setNotice('Synthetic fixture template loaded. Nothing has been saved or activated.');
    } catch (cause) {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setError(cause instanceof Error ? cause.message : 'Fixture template unavailable.');
    } finally {
      if (isMacSessionCurrent(expectedSession, sessionToken.current)) setBusy(false);
    }
  };

  if (!accessToken) {
    return (
      <section className="mac-panel" aria-labelledby="mac-title">
        <p className="eyebrow">ULMS · Master Admin Console</p>
        <h1 id="mac-title">Demo data governance</h1>
        <p className="mac-muted">Connect a verified platform administrator OIDC session to manage isolated test datasets.</p>
        <div className="mac-alert" role="status">Sign-in integration required. No access token is stored or requested by this screen.</div>
      </section>
    );
  }

  return (
    <main className="mac-shell">
      <header className="mac-header">
        <div><p className="eyebrow">ULMS · Master Admin Console</p><h1 id="mac-title">Demo data governance</h1>
          <p className="mac-muted">Manage synthetic test fixtures separately from institutional records.</p></div>
        <span className="mac-status-pill">{inventoryState === 'ready' ? 'API CONNECTED' : inventoryState === 'loading' ? 'CHECKING API' : inventoryState === 'denied' ? 'ACCESS DENIED' : 'API UNAVAILABLE'}</span>
        <button type="button" onClick={() => void refresh()} disabled={busy}>Refresh inventory</button>
      </header>

      {error && <div className="mac-alert mac-error" role="alert">{error}</div>}
      {notice && <div className="mac-alert" role="status">{notice}</div>}

      <section className="mac-panel" aria-labelledby="inventory-title">
        <div className="mac-section-heading"><div><h2 id="inventory-title">Dataset inventory</h2><p className="mac-muted">Only metadata is displayed. Dataset contents remain isolated.</p></div>
          <span className="mac-count">{inventoryState === 'ready' ? `${visibleDatasets.length} of ${datasets.length} datasets` : 'Inventory not verified'}</span></div>
        <div className="mac-policy-grid">
          <label className="mac-field">Search datasets<input type="search" aria-label="Search demo datasets" placeholder="Search dataset name, ID or environment…" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <label className="mac-field">Environment<select aria-label="Filter demo datasets by environment" value={environmentFilter} onChange={event => setEnvironmentFilter(event.target.value as "all" | "TEST" | "SANDBOX")}><option value="all">All environments</option><option value="TEST">TEST</option><option value="SANDBOX">SANDBOX</option></select></label>
        </div>
        {(query || environmentFilter !== 'all') && <button type="button" disabled={busy} onClick={() => { setQuery(''); setEnvironmentFilter('all'); }}>Clear filters</button>}
        <p className="mac-muted" role="status" aria-live="polite">{inventoryState === 'ready' ? `Showing ${visibleDatasets.length} of ${datasets.length} registered datasets.` : inventoryState === 'loading' ? "Loading demo-data inventory…" : "Dataset count unavailable until inventory access is verified."}</p>
        {inventoryState === 'loading' && <p className="mac-muted" role="status">Loading demo-data inventory…</p>}
        {inventoryState === 'unavailable' && <p className="mac-alert" role="status">The MAC demo-data control-plane API is unavailable. Inventory state is unknown; no datasets are assumed to be absent, and demo-data actions are disabled until a valid inventory response is received.</p>}
        {inventoryState === 'denied' && <p className="mac-alert" role="status">The MAC demo-data API denied this session. Inventory state is unknown; verify the platform-admin grant and recent MFA step-up. Demo-data actions remain disabled.</p>}
        {inventoryState === 'ready' && datasets.length === 0 && <p className="mac-muted">No demo datasets are currently registered.</p>}
        {inventoryState === 'ready' && datasets.length > 0 && visibleDatasets.length === 0 && <p className="mac-muted">No datasets match the current filters.</p>}
        <div className="mac-dataset-list">
          {inventoryState === 'ready' && visibleDatasets.map(dataset => <article className="mac-dataset" key={dataset.datasetId}>
            <div className="mac-dataset-top"><div><h3>{dataset.name}</h3><p className="mac-muted">{dataset.environment} · {dataset.recordCount} records</p></div>
              <div className="mac-statuses"><span>{dataset.enabled ? 'Enabled' : 'Disabled'}</span><span>{dataset.hidden ? 'Hidden' : 'Visible'}</span></div></div>
            <p className="mac-id">ID: {dataset.datasetId}</p>
            <div className="mac-actions">
              <button type="button" disabled={busy || inventoryState !== 'ready'} onClick={() => void beginApproval(dataset.enabled ? 'disable' : 'enable', dataset.datasetId)}>{dataset.enabled ? 'Turn off' : 'Turn on'}</button>
              <button type="button" disabled={busy || inventoryState !== 'ready'} onClick={() => void beginApproval(dataset.hidden ? 'unhide' : 'hide', dataset.datasetId)}>{dataset.hidden ? 'Unhide' : 'Hide'}</button>
              <button type="button" className="mac-danger" disabled={busy || inventoryState !== 'ready'} onClick={() => void beginApproval('remove', dataset.datasetId)}>Remove</button>
            </div>
          </article>)}
        </div>
      </section>

      <section className="mac-panel" aria-labelledby="fixtures-title">
        <div className="mac-section-heading"><div><h2 id="fixtures-title">Standard test fixtures</h2><p className="mac-muted">Fictional institution, student, course and enrolment records.</p></div>
          <button type="button" disabled={busy || inventoryState !== 'ready'} onClick={() => void loadStandardFixture()}>Load fixture template</button></div>
        {template && <div className="mac-fixture">
          <h3>{template.name}</h3><p className="mac-muted">{template.description} · {template.records.length} records · TEST</p>
          <ul>{template.records.map(record => <li key={record.fixtureId}><strong>{record.entityType}</strong> — {record.displayName} <span className="mac-demo-tag">DEMO ONLY</span></li>)}</ul>
          <button type="button" disabled={busy || inventoryState !== 'ready'} onClick={() => void beginApproval('create', template.datasetId, template)}>Request approval to create dataset</button>
        </div>}
      </section>

      <section className="mac-panel" aria-labelledby="approval-queue-title">
        <div className="mac-section-heading"><div><h2 id="approval-queue-title">Independent approval queue</h2><p className="mac-muted">Only requests made by a different administrator are shown. Decisions require the separate platform approval grant.</p></div>
          <button type="button" disabled={busy} onClick={() => void loadApprovals()}>Refresh approvals</button></div>
        {approvalQueueState === 'loading' && <p className="mac-muted" role="status">Loading approval queue…</p>}
        {approvalQueueState === 'denied' && <p className="mac-muted" role="status">This session does not have permission to review platform approvals.</p>}
        {approvalQueueState === 'unavailable' && <p className="mac-muted" role="status">Approval queue is unavailable; no pending state is assumed.</p>}
        {approvalQueueState === 'ready' && pendingApprovals.length === 0 && <p className="mac-muted">No pending requests from other administrators.</p>}
        {approvalQueueState === 'ready' && pendingApprovals.map(item => <article className="mac-dataset" key={item.approvalId}>
          <h3>{item.action} dataset</h3><p className="mac-id">Dataset: {item.datasetId}</p>
          <p className="mac-muted">Requested by {item.requestedBy} · Expires {new Date(item.expiresAt).toLocaleString()}</p>
          <p className="mac-id">Approval reference: {item.approvalId}</p>
          <div className="mac-actions"><button type="button" disabled={busy} onClick={() => void decideQueuedApproval(item, 'APPROVED')}>Approve</button>
            <button type="button" className="mac-danger" disabled={busy} onClick={() => void decideQueuedApproval(item, 'REJECTED')}>Reject</button></div>
        </article>)}
      </section>
      {approval && <section className="mac-panel" aria-labelledby="approval-title">
        <h2 id="approval-title">Your approval request</h2>
        <p>Operation: <strong>{approval.action}</strong> · Dataset: <code>{approval.datasetId}</code></p>
        <p className="mac-id">Approval reference: {approval.approvalId}</p>
        <p className="mac-muted">Status: <strong>{approval.status ?? 'PENDING'}</strong>. This session cannot approve its own request. A second authorized platform administrator must decide it in the approval queue.</p>
        <button type="button" disabled={busy} onClick={() => void refreshOwnApprovalStatus()}>Refresh my approval status</button>
        {approval.status === 'APPROVED' && <div><p className="mac-muted">Independently approved. Execution is single-use, audited and requires a platform-admin session different from the approver.</p><button type="button" disabled={busy || inventoryState !== 'ready'} onClick={() => void executeApprovedOperation()}>Execute approved operation</button></div>}
        {approval.status === 'EXECUTED' && <p className="mac-muted">Executed successfully. The inventory is refreshed and the operation is recorded in the platform audit trail.</p>}
        {approval.status === 'REJECTED' && <p className="mac-muted">Rejected. No dataset change was made.</p>}
        {approval.status === 'EXPIRED' && <p className="mac-muted">Expired. Submit a new request if the operation is still required.</p>}
      </section>}
      <p className="mac-footnote">All changes require separate approval and are audited. New datasets start disabled and hidden. Production demo-data operations are blocked.</p>
    </main>
  );
}
