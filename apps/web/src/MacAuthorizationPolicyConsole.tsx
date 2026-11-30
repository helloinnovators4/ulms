import { useState } from 'react';

type Effect = 'ALLOW' | 'DENY';
type Decision = 'APPROVED' | 'REJECTED';
type PolicyDraft = {
  tenantId: string;
  id: string;
  effect: Effect;
  action: string;
  resourceType: string;
  status: 'ACTIVE' | 'DISABLED';
  validFrom: string;
  validUntil: string;
};
const API = '/api/platform/mac/authorization-policies';
const initialDraft: PolicyDraft = {
  tenantId: '', id: '', effect: 'ALLOW', action: 'course.read',
  resourceType: 'course', status: 'ACTIVE',
  validFrom: '2026-11-30T00:00:00.000Z', validUntil: '2027-01-01T00:00:00.000Z',
};

export function MacAuthorizationPolicyConsole({ accessToken }: { accessToken?: string }) {
  const [draft, setDraft] = useState<PolicyDraft>(initialDraft);
  const [approvalId, setApprovalId] = useState('');
  const [decision, setDecision] = useState<Decision>('APPROVED');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const request = async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    if (!accessToken) throw new Error('A verified MAC OIDC session is required.');
    const response = await fetch(`${API}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error('Access denied. Verify the MAC grant, recent MFA step-up and independent approver identity.');
      }
      throw new Error(`MAC policy request failed (${response.status}).`);
    }
    return response.json() as Promise<T>;
  };

  const run = async (operation: () => Promise<void>) => {
    setBusy(true); setError(''); setNotice('');
    try { await operation(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'MAC policy operation failed.'); }
    finally { setBusy(false); }
  };

  const policy = () => ({
    ...draft,
    tenantId: draft.tenantId.trim(),
    id: draft.id.trim(),
    action: draft.action.trim(),
    resourceType: draft.resourceType.trim(),
  });

  if (!accessToken) {
    return <section className="mac-panel" aria-labelledby="policy-console-title">
      <p className="eyebrow">ULMS · Master Admin Console</p>
      <h1 id="policy-console-title">Authorization policy management</h1>
      <p className="mac-muted">Sign in with a verified platform administrator OIDC session. Policy changes require mapped grants and recent MFA.</p>
    </section>;
  }

  return <main className="mac-shell">
    <header className="mac-header"><div>
      <p className="eyebrow">ULMS · Master Admin Console</p>
      <h1 id="policy-console-title">Authorization policy management</h1>
      <p className="mac-muted">Create a tenant-scoped policy change request, obtain an independent administrator decision, then apply the exact approved payload.</p>
    </div></header>
    {error && <div className="mac-alert mac-error" role="alert">{error}</div>}
    {notice && <div className="mac-alert" role="status">{notice}</div>}

    <section className="mac-panel" aria-labelledby="policy-draft-title">
      <h2 id="policy-draft-title">Policy change payload</h2>
      <p className="mac-muted">All fields are validated again by the API. The approval is cryptographically bound to this complete policy payload.</p>
      <div className="mac-policy-grid">
        <label className="mac-field">Tenant identifier<input value={draft.tenantId} maxLength={128} onChange={e => setDraft({ ...draft, tenantId: e.target.value })} /></label>
        <label className="mac-field">Policy identifier<input value={draft.id} maxLength={128} onChange={e => setDraft({ ...draft, id: e.target.value })} /></label>
        <label className="mac-field">Effect<select value={draft.effect} onChange={e => setDraft({ ...draft, effect: e.target.value as Effect })}><option value="ALLOW">ALLOW</option><option value="DENY">DENY</option></select></label>
        <label className="mac-field">Action<input value={draft.action} maxLength={128} onChange={e => setDraft({ ...draft, action: e.target.value })} /></label>
        <label className="mac-field">Resource type<input value={draft.resourceType} maxLength={128} onChange={e => setDraft({ ...draft, resourceType: e.target.value })} /></label>
        <label className="mac-field">Status<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value as PolicyDraft['status'] })}><option value="ACTIVE">ACTIVE</option><option value="DISABLED">DISABLED</option></select></label>
        <label className="mac-field">Valid from (UTC ISO)<input value={draft.validFrom} onChange={e => setDraft({ ...draft, validFrom: e.target.value })} /></label>
        <label className="mac-field">Valid until (UTC ISO)<input value={draft.validUntil} onChange={e => setDraft({ ...draft, validUntil: e.target.value })} /></label>
      </div>
      <button type="button" disabled={busy || !draft.tenantId.trim() || !draft.id.trim()} onClick={() => void run(async () => {
        const result = await request<{ approvalId: string }>('/approvals', { method: 'POST', body: JSON.stringify({ policy: policy() }) });
        setApprovalId(result.approvalId);
        setNotice(`Approval requested. Share reference ${result.approvalId} with a different authorized administrator. The policy has not been changed.`);
      })}>Request independent approval</button>
    </section>

    <section className="mac-panel" aria-labelledby="policy-decision-title">
      <h2 id="policy-decision-title">Independent approval decision</h2>
      <p className="mac-muted">A different administrator must sign in with their own OIDC identity, recent MFA and the platform approval grant. Copy the reference from the requester's screen.</p>
      <label className="mac-field">Approval reference<input value={approvalId} onChange={e => setApprovalId(e.target.value)} maxLength={36} placeholder="UUID approval reference" /></label>
      <label className="mac-field">Decision<select value={decision} onChange={e => setDecision(e.target.value as Decision)}><option value="APPROVED">Approve</option><option value="REJECTED">Reject</option></select></label>
      <button type="button" disabled={busy || !/^[0-9a-f-]{36}$/i.test(approvalId)} onClick={() => void run(async () => {
        await request(`/approvals/${encodeURIComponent(approvalId)}/decision`, { method: 'POST', body: JSON.stringify({ decision }) });
        setNotice(decision === 'APPROVED' ? 'Independent approval recorded. The policy is not yet applied.' : 'Approval rejected. No policy change was applied.');
      })}>Record independent decision</button>
    </section>

    <section className="mac-panel" aria-labelledby="policy-apply-title">
      <h2 id="policy-apply-title">Apply approved policy</h2>
      <p className="mac-muted">The applying administrator must hold the policy-management grant and recent MFA. The server verifies the approval and exact payload; approval is single-use.</p>
      <label className="mac-field">Approval reference<input value={approvalId} onChange={e => setApprovalId(e.target.value)} maxLength={36} placeholder="UUID approval reference" /></label>
      <button type="button" disabled={busy || !/^[0-9a-f-]{36}$/i.test(approvalId)} onClick={() => void run(async () => {
        await request('/apply', { method: 'POST', body: JSON.stringify({ policy: policy(), approvalId }) });
        setNotice('Approved policy applied and audited successfully. The approval has been consumed.');
      })}>Apply exact approved policy</button>
    </section>
    <p className="mac-footnote">Control-plane only: no tenant-facing policy mutation endpoint is exposed. Never share access tokens. Approval references are not credentials. The API remains authoritative for separation of duties, MFA, grants, expiry, exact-target matching and audit.</p>
  </main>;
}
