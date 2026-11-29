import { useCallback, useEffect, useState } from 'react';

type DashboardCounts = {
  activePlatformGrants: number;
  pendingPlatformApprovals: number;
  activeTenantMemberships: number;
  demoDatasets: {
    total: number;
    enabled: number;
    disabled: number;
    hidden: number;
    visible: number;
    test: number;
    sandbox: number;
  };
  platformAdminActions: {
    success: number;
    denied: number;
    failure: number;
  };
};

type DashboardOverview = DashboardCounts & {
  status: 'ready';
  generatedAt: string;
};

export interface MadOperationsOverviewProps {
  /** Supplied by the verified OIDC session provider; never persisted by this component. */
  accessToken?: string;
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isDashboardOverview(value: unknown): value is DashboardOverview {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  const demo = candidate.demoDatasets;
  const actions = candidate.platformAdminActions;
  if (candidate.status !== 'ready' || typeof candidate.generatedAt !== 'string' ||
      !Number.isFinite(Date.parse(candidate.generatedAt)) ||
      !isCount(candidate.activePlatformGrants) ||
      !isCount(candidate.pendingPlatformApprovals) ||
      !isCount(candidate.activeTenantMemberships) ||
      !demo || typeof demo !== 'object' || !actions || typeof actions !== 'object') return false;
  const demoCounts = demo as Record<string, unknown>;
  const actionCounts = actions as Record<string, unknown>;
  return ['total', 'enabled', 'disabled', 'hidden', 'visible', 'test', 'sandbox'].every(key => isCount(demoCounts[key])) &&
    ['success', 'denied', 'failure'].every(key => isCount(actionCounts[key]));
}

export function MadOperationsOverview({ accessToken }: MadOperationsOverviewProps) {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!accessToken) {
      setOverview(null);
      setError('Connect a verified platform administrator OIDC session to view operational metrics.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/platform/mad/overview', {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
      });
      if (response.status === 401 || response.status === 403) {
        throw new Error('Access denied. An active platform-admin grant and recent MFA step-up are required.');
      }
      if (response.status === 503) {
        throw new Error('The MAD overview is unavailable because database readiness or audit evidence could not be confirmed.');
      }
      if (!response.ok) throw new Error(`MAD overview request failed (${response.status}).`);
      const result: unknown = await response.json();
      if (!isDashboardOverview(result)) throw new Error('MAD overview returned an invalid aggregate response.');
      setOverview(result);
    } catch (cause) {
      setOverview(null);
      setError(cause instanceof Error ? cause.message : 'Unable to load the MAD overview.');
    } finally {
      setBusy(false);
    }
  }, [accessToken]);

  useEffect(() => { void refresh(); }, [refresh]);

  if (!accessToken) {
    return (
      <section className="mac-panel" aria-labelledby="mad-title">
        <p className="eyebrow">ULMS · Master Admin Dashboard</p>
        <h1 id="mad-title">Platform operations overview</h1>
        <p className="mac-muted">Read-only visibility into platform operations and MAC-governed demo-data status.</p>
        <div className="mac-alert" role="status">Sign in with a verified platform administrator account. The overview requires an active grant and recent MFA.</div>
      </section>
    );
  }

  return (
    <main className="mac-shell">
      <header className="mac-header">
        <div>
          <p className="eyebrow">ULMS · Master Admin Dashboard</p>
          <h1 id="mad-title">Platform operations overview</h1>
          <p className="mac-muted">Aggregate, read-only operational visibility. Administrative changes remain in MAC.</p>
        </div>
        <button type="button" onClick={() => void refresh()} disabled={busy}>Refresh overview</button>
      </header>

      {error && <div className="mac-alert mac-error" role="alert">{error}</div>}
      {busy && <p className="mac-muted" role="status">Loading platform overview…</p>}
      {overview && (
        <>
          <p className="mac-muted mad-generated">Generated {new Date(overview.generatedAt).toLocaleString()}</p>
          <section className="mad-metric-grid" aria-label="Platform summary">
            <article className="mad-metric-card" aria-label="Active platform grants">
              <span>Active platform grants</span><strong>{overview.activePlatformGrants}</strong>
            </article>
            <article className="mad-metric-card" aria-label="Pending approvals">
              <span>Pending approvals</span><strong>{overview.pendingPlatformApprovals}</strong>
            </article>
            <article className="mad-metric-card" aria-label="Active tenant memberships">
              <span>Active tenant memberships</span><strong>{overview.activeTenantMemberships}</strong>
            </article>
          </section>

          <section className="mac-panel" aria-labelledby="mad-demo-title">
            <div className="mac-section-heading">
              <div><h2 id="mad-demo-title">MAC demo-data status</h2><p className="mac-muted">Aggregate counts only. Use MAC for approved lifecycle operations.</p></div>
              <span className="mac-count">{overview.demoDatasets.total} datasets</span>
            </div>
            <div className="mad-metric-grid">
              {([
                ['Enabled', overview.demoDatasets.enabled],
                ['Disabled', overview.demoDatasets.disabled],
                ['Visible', overview.demoDatasets.visible],
                ['Hidden', overview.demoDatasets.hidden],
                ['TEST', overview.demoDatasets.test],
                ['SANDBOX', overview.demoDatasets.sandbox],
              ] as const).map(([label, count]) => (
                <article className="mad-metric-card" key={label} aria-label={`${label} demo datasets`}>
                  <span>{label}</span><strong>{count}</strong>
                </article>
              ))}
            </div>
          </section>

          <section className="mac-panel" aria-labelledby="mad-audit-title">
            <div className="mac-section-heading">
              <div><h2 id="mad-audit-title">Platform-admin action outcomes</h2><p className="mac-muted">Integrity-protected aggregate audit outcomes.</p></div>
            </div>
            <div className="mad-metric-grid">
              {([
                ['Success', overview.platformAdminActions.success],
                ['Denied', overview.platformAdminActions.denied],
                ['Failure', overview.platformAdminActions.failure],
              ] as const).map(([label, count]) => (
                <article className="mad-metric-card" key={label} aria-label={`${label} platform-admin actions`}>
                  <span>{label}</span><strong>{count}</strong>
                </article>
              ))}
            </div>
          </section>
          <p className="mac-footnote">MAD is read-only. It does not create, enable, disable, hide, unhide or remove demo data, and it does not expose fixture records or personal identifiers.</p>
        </>
      )}
    </main>
  );
}
