import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MacDemoDataConsole } from './MacDemoDataConsole';
import { MacAuthorizationPolicyConsole } from './MacAuthorizationPolicyConsole';
import { MacPlatformAuditConsole } from './MacPlatformAuditConsole';
import { MacPlatformGrantInventory } from './MacPlatformGrantInventory';
import { TenantDemoFixtureConsumer } from './TenantDemoFixtureConsumer';
import { MadOperationsOverview } from './MadOperationsOverview';
import { GradebookWorkspace } from './GradebookWorkspace';
import { StudentReleasedResultsWorkspace } from './StudentReleasedResultsWorkspace';
import { OidcSessionProvider, useOidcSession } from './auth/OidcSessionProvider';
import { PwaUpdatePrompt } from './PwaUpdatePrompt';
import DeviceWorkspace from './DeviceWorkspace';
import { findWorkspace, workspaceGroups, WorkspaceNavigation, type WorkspaceId } from './WorkspaceNavigation';
import { PlannedWorkspace } from './PlannedWorkspace';
import { WorkspaceTabs } from './WorkspaceTabs';

const AdmissionsWorkspace = lazy(() => import('./AdmissionsWorkspace'));
const AcademicStructureWorkspace = lazy(() => import('./AcademicStructureWorkspace'));
const CourseOfferingWorkspace = lazy(() => import('./CourseOfferingWorkspace'));
const StudentRecordsWorkspace = lazy(() => import('./StudentRecordsWorkspace'));

function workspaceFromLocation(): WorkspaceId {
  const requested = new URLSearchParams(window.location.search).get('workspace');
  return workspaceGroups.flatMap(group => group.items).some(item => item.id === requested)
    ? requested as WorkspaceId
    : 'mac';
}

function AuthenticatedApp() {
  const session = useOidcSession();
  const request = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    if (!session.accessToken) throw new Error('A verified authenticated session is required for admissions data.');
    const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/api';
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${session.accessToken}`);
    headers.set('Accept', 'application/json');
    const response = await fetch(apiBase + path, {
      ...init,
      headers,
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
    });
    if (response.status === 401 || response.status === 403) throw new Error('AUTH');
    if (!response.ok) throw new Error('API');
    return response.json() as Promise<T>;
  }, [session.accessToken]);
  const [workspace, setWorkspace] = useState<WorkspaceId>(workspaceFromLocation);
  const [openTabs, setOpenTabs] = useState<WorkspaceId[]>(() => [workspaceFromLocation()]);

  useEffect(() => {
    const restoreWorkspace = () => {
      const restored = workspaceFromLocation();
      setWorkspace(restored);
      setOpenTabs(current => current.includes(restored) ? current : [...current, restored]);
    };
    window.addEventListener('popstate', restoreWorkspace);
    return () => window.removeEventListener('popstate', restoreWorkspace);
  }, []);

  const selectWorkspace = (next: WorkspaceId) => {
    if (next === workspace) return;
    setWorkspace(next);
    setOpenTabs(current => current.includes(next) ? current : [...current, next]);
    const url = new URL(window.location.href);
    url.searchParams.set('workspace', next);
    window.history.pushState({ workspace: next }, '', url.pathname + url.search + url.hash);
  };

  const closeWorkspace = (closing: WorkspaceId) => {
    if (openTabs.length <= 1) return;
    const remaining = openTabs.filter(id => id !== closing);
    setOpenTabs(remaining);
    if (workspace === closing) {
      const next = remaining[Math.min(openTabs.indexOf(closing), remaining.length - 1)];
      setWorkspace(next);
      const url = new URL(window.location.href);
      url.searchParams.set('workspace', next);
      window.history.pushState({ workspace: next }, '', url.pathname + url.search + url.hash);
    }
  };

  let activeWorkspace;
  switch (workspace) {
    case 'mac': activeWorkspace = <MacDemoDataConsole accessToken={session.accessToken} />; break;
    case 'policies': activeWorkspace = <MacAuthorizationPolicyConsole accessToken={session.accessToken} />; break;
    case 'audit': activeWorkspace = <MacPlatformAuditConsole accessToken={session.accessToken} />; break;
    case 'grants': activeWorkspace = <MacPlatformGrantInventory accessToken={session.accessToken} />; break;
    case 'tenant': activeWorkspace = <TenantDemoFixtureConsumer accessToken={session.accessToken} />; break;
    case 'mad': activeWorkspace = <MadOperationsOverview accessToken={session.accessToken} />; break;
    case 'admissions': activeWorkspace = <AdmissionsWorkspace request={request} />; break;
    case 'academic-structure': activeWorkspace = <AcademicStructureWorkspace request={request} />; break;
    case 'courses': activeWorkspace = <CourseOfferingWorkspace request={request} />; break;
    case 'student-records': activeWorkspace = <StudentRecordsWorkspace request={request} />; break;
    case 'gradebook': activeWorkspace = <GradebookWorkspace accessToken={session.accessToken} />; break;
    case 'student-results': activeWorkspace = <StudentReleasedResultsWorkspace accessToken={session.accessToken} />; break;
    case 'devices': activeWorkspace = <DeviceWorkspace installAvailable={false} installed={false} installStatus="unavailable" installing={false} onInstall={() => {}} />; break;
    case 'hosting': activeWorkspace = <MacDemoDataConsole accessToken={session.accessToken} initialSection="hosting" />; break;
    default: activeWorkspace = <PlannedWorkspace item={findWorkspace(workspace)} />;
  }

  return (
    <>
      <PwaUpdatePrompt />
      <a className="skip-to-workspace" href="#workspace-main">Skip to workspace</a>
      <header className="app-topbar">
        <a className="app-brand" href="#workspace-main" aria-label="ULMS home">
          <span className="app-brand-mark" aria-hidden="true">U</span>
          <span><strong>ULMS</strong><small>University platform</small></span>
        </a>
        <div className="app-topbar-context">
          <span className="app-platform-label">Unified learning & institutional services</span>
          {session.error && <span className="session-error" role="alert">{session.error}</span>}
        </div>
        <div className="app-session-actions">
          <span className="session-state">{session.status === 'authenticated' ? 'Authenticated session' : 'Institution access'}</span>
          {session.status === 'authenticated'
            ? <button type="button" onClick={session.signOut}>Sign out</button>
            : <button type="button" onClick={() => void session.signIn()} disabled={session.status === 'signing-in' || session.status === 'unconfigured'}>
                {session.status === 'signing-in' ? 'Redirecting…' : 'Sign in'}
              </button>}
        </div>
      </header>
      {session.status === 'unconfigured' &&
        <div className="app-config-alert" role="status">OIDC is not configured. Set the public VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID settings.</div>}
      <div className="app-layout">
        <WorkspaceNavigation active={workspace} onSelect={selectWorkspace} />
        <div className="app-main" id="workspace-main" tabIndex={-1}>
          <WorkspaceTabs openTabs={openTabs} active={workspace} onSelect={selectWorkspace} onClose={closeWorkspace} />
          <div id="workspace-tabpanel" role="tabpanel" aria-labelledby={'workspace-tab-' + workspace} tabIndex={-1}>
            <Suspense fallback={<div className="workspace-loading" role="status">Loading workspace…</div>}>
              {activeWorkspace}
            </Suspense>
          </div>
        </div>
      </div>
    </>
  );
}

export function App() {
  return <OidcSessionProvider><AuthenticatedApp /></OidcSessionProvider>;
}
