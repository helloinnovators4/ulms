import { useEffect, useState } from 'react';
import { MacDemoDataConsole } from './MacDemoDataConsole';
import { MacAuthorizationPolicyConsole } from './MacAuthorizationPolicyConsole';
import { MacPlatformAuditConsole } from './MacPlatformAuditConsole';
import { TenantDemoFixtureConsumer } from './TenantDemoFixtureConsumer';
import { MadOperationsOverview } from './MadOperationsOverview';
import { GradebookWorkspace } from './GradebookWorkspace';
import { StudentReleasedResultsWorkspace } from './StudentReleasedResultsWorkspace';
import { OidcSessionProvider, useOidcSession } from './auth/OidcSessionProvider';
import { PwaUpdatePrompt } from './PwaUpdatePrompt';
import { findWorkspace, workspaceGroups, WorkspaceNavigation, type WorkspaceId } from './WorkspaceNavigation';
import { PlannedWorkspace } from './PlannedWorkspace';
import { HostingDeploymentWorkspace } from './HostingDeploymentWorkspace';

function workspaceFromLocation(): WorkspaceId {
  const requested = new URLSearchParams(window.location.search).get('workspace');
  return workspaceGroups.flatMap(group => group.items).some(item => item.id === requested)
    ? requested as WorkspaceId
    : 'mac';
}

function AuthenticatedApp() {
  const session = useOidcSession();
  const [workspace, setWorkspace] = useState<WorkspaceId>(workspaceFromLocation);

  useEffect(() => {
    const restoreWorkspace = () => setWorkspace(workspaceFromLocation());
    window.addEventListener('popstate', restoreWorkspace);
    return () => window.removeEventListener('popstate', restoreWorkspace);
  }, []);

  const selectWorkspace = (next: WorkspaceId) => {
    if (next === workspace) return;
    setWorkspace(next);
    const url = new URL(window.location.href);
    url.searchParams.set('workspace', next);
    window.history.pushState({ workspace: next }, '', url.pathname + url.search + url.hash);
  };

  let activeWorkspace;
  switch (workspace) {
    case 'mac': activeWorkspace = <MacDemoDataConsole accessToken={session.accessToken} />; break;
    case 'policies': activeWorkspace = <MacAuthorizationPolicyConsole accessToken={session.accessToken} />; break;
    case 'audit': activeWorkspace = <MacPlatformAuditConsole accessToken={session.accessToken} />; break;
    case 'tenant': activeWorkspace = <TenantDemoFixtureConsumer accessToken={session.accessToken} />; break;
    case 'mad': activeWorkspace = <MadOperationsOverview accessToken={session.accessToken} />; break;
    case 'gradebook': activeWorkspace = <GradebookWorkspace accessToken={session.accessToken} />; break;
    case 'student-results': activeWorkspace = <StudentReleasedResultsWorkspace accessToken={session.accessToken} />; break;
    case 'hosting': activeWorkspace = <HostingDeploymentWorkspace />; break;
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
          {activeWorkspace}
        </div>
      </div>
    </>
  );
}

export function App() {
  return <OidcSessionProvider><AuthenticatedApp /></OidcSessionProvider>;
}
