import { useCallback, useEffect, useRef, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/api';
import { DashboardGrid, FeedbackPanel, MetricCard, PageHeader, SectionCard, StatusBadge, WorkspaceTabs } from './ui/Primitives';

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
  const requestSequence = useRef(0);

  const refresh = useCallback(async (preserveCurrent = false) => {
    const sequence = ++requestSequence.current;
    if (!accessToken) {
      setOverview(null);
      setError('Connect a verified platform administrator OIDC session to view operational metrics.');
      setBusy(false);
      return;
    }
    if (!preserveCurrent) setOverview(null);
    setBusy(true);
    setError('');
    try {
      const response = await fetch(API_BASE + '/platform/mad/overview', {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
        credentials: 'omit', cache: 'no-store', redirect: 'error',
      });
      if (sequence !== requestSequence.current) return;
      if (response.status === 401 || response.status === 403) {
        throw new Error('Access denied. An active platform-admin grant and recent MFA step-up are required.');
      }
      if (response.status === 404) {
        throw new Error('The MAD overview API is not registered in the current backend release. No operational metrics can be displayed until the authenticated platform overview endpoint is deployed.');
      }
      if (response.status === 503) {
        throw new Error('The MAD overview is unavailable because database readiness or audit evidence could not be confirmed.');
      }
      if (!response.ok) throw new Error(`MAD overview request failed (${response.status}).`);
      const result: unknown = await response.json();
      if (sequence !== requestSequence.current) return;
      if (!isDashboardOverview(result)) throw new Error('MAD overview returned an invalid aggregate response.');
      setOverview(result);
    } catch (cause) {
      if (sequence !== requestSequence.current) return;
      setOverview(null);
      setError(cause instanceof Error ? cause.message : 'Unable to load the MAD overview.');
    } finally {
      if (sequence === requestSequence.current) setBusy(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void refresh();
    return () => { requestSequence.current += 1; };
  }, [refresh]);

  useEffect(() => {
    if (!accessToken) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh(true);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [accessToken, refresh]);

  if (!accessToken) {
    return (
      <main className="mac-shell">
        <PageHeader eyebrow="ULMS · Master Admin Dashboard" title="Platform operations overview"
          description="Read-only visibility into platform operations and MAC-governed demo-data status." />
        <FeedbackPanel kind="denied" title="Administrator session required"
          message="Sign in with a verified platform administrator account. The overview requires an active grant and recent MFA." />
      </main>
    );
  }

  return (
    <main className="mac-shell">
      <PageHeader
        eyebrow="ULMS · Master Admin Dashboard"
        title="Platform operations overview"
        description="Aggregate, read-only operational visibility. Administrative changes remain in MAC."
        status={overview ? <StatusBadge variant="success">Live aggregate</StatusBadge> : <StatusBadge variant="neutral">Awaiting data</StatusBadge>}
        actions={<button type="button" onClick={() => void refresh()} disabled={busy}>Refresh overview</button>}
      />

      {error && <FeedbackPanel kind="error" title="Overview unavailable" message={error} />}
      {busy && <FeedbackPanel kind="loading" title="Loading platform overview" message="Retrieving authorized aggregate metrics." />}
      {overview && (
        <>
          <p className="mac-muted mad-generated">Generated {new Date(overview.generatedAt).toLocaleString()}</p>
          <SectionCard title="Platform summary" description="Current aggregate operational indicators.">
            <DashboardGrid columns={3}>
              <MetricCard label="Active platform grants" value={overview.activePlatformGrants} />
              <MetricCard label="Pending approvals" value={overview.pendingPlatformApprovals} />
              <MetricCard label="Active tenant memberships" value={overview.activeTenantMemberships} />
            </DashboardGrid>
          </SectionCard>
          <WorkspaceTabs label="Platform operations detail" tabs={[
            { id: 'demo-data', label: 'Demo-data governance', content: (
              <SectionCard title="MAC demo-data status" description="Aggregate counts only. Use MAC for approved lifecycle operations.">
                <p className="mac-muted">{overview.demoDatasets.total} datasets across TEST and SANDBOX governance.</p>
                <DashboardGrid columns={3}>
                  <MetricCard label="Enabled demo datasets" value={overview.demoDatasets.enabled} />
                  <MetricCard label="Disabled demo datasets" value={overview.demoDatasets.disabled} />
                  <MetricCard label="Visible demo datasets" value={overview.demoDatasets.visible} />
                  <MetricCard label="Hidden demo datasets" value={overview.demoDatasets.hidden} />
                  <MetricCard label="TEST demo datasets" value={overview.demoDatasets.test} />
                  <MetricCard label="SANDBOX demo datasets" value={overview.demoDatasets.sandbox} />
                </DashboardGrid>
              </SectionCard>
            )},
            { id: 'audit-outcomes', label: 'Administrative audit', content: (
              <SectionCard title="Platform-admin action outcomes" description="Integrity-protected aggregate audit outcomes.">
                <DashboardGrid columns={3}>
                  <MetricCard label="Success platform-admin actions" value={overview.platformAdminActions.success} />
                  <MetricCard label="Denied platform-admin actions" value={overview.platformAdminActions.denied} />
                  <MetricCard label="Failure platform-admin actions" value={overview.platformAdminActions.failure} />
                </DashboardGrid>
              </SectionCard>
            )},
          ]} />
          <p className="mac-footnote">MAD is read-only. It does not create, enable, disable, hide, unhide or remove demo data, and it does not expose fixture records or personal identifiers.</p>
        </>
      )}
    </main>
  );
}
