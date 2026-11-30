import { useState } from 'react';
import { MacDemoDataConsole } from './MacDemoDataConsole';
import { MacAuthorizationPolicyConsole } from './MacAuthorizationPolicyConsole';
import { MacPlatformAuditConsole } from './MacPlatformAuditConsole';
import { TenantDemoFixtureConsumer } from './TenantDemoFixtureConsumer';
import { MadOperationsOverview } from './MadOperationsOverview';
import { GradebookWorkspace } from './GradebookWorkspace';
import { StudentReleasedResultsWorkspace } from './StudentReleasedResultsWorkspace';
import { OidcSessionProvider, useOidcSession } from './auth/OidcSessionProvider';

type Workspace = 'mac' | 'policies' | 'audit' | 'tenant' | 'mad' | 'gradebook' | 'student-results';

function AuthenticatedApp() {
  const session = useOidcSession();
  const [workspace, setWorkspace] = useState<Workspace>('mac');
  return (
    <>
      <header className="session-bar">
        <span>ULMS platform identity</span>
        {session.status === 'authenticated'
          ? <button type="button" onClick={session.signOut}>Sign out</button>
          : <button type="button" onClick={() => void session.signIn()} disabled={session.status === 'signing-in' || session.status === 'unconfigured'}>
              {session.status === 'signing-in' ? 'Redirecting…' : 'Sign in with institution'}
            </button>}
      </header>
      <nav className="workspace-nav" aria-label="ULMS workspaces">
        <button type="button" aria-current={workspace === 'mac' ? 'page' : undefined}
          className={workspace === 'mac' ? 'workspace-active' : ''} onClick={() => setWorkspace('mac')}>
          Master Admin Console
        </button>
        <button type="button" aria-current={workspace === 'policies' ? 'page' : undefined}
          className={workspace === 'policies' ? 'workspace-active' : ''} onClick={() => setWorkspace('policies')}>
          Authorization policies
        </button>
        <button type="button" aria-current={workspace === 'audit' ? 'page' : undefined}
          className={workspace === 'audit' ? 'workspace-active' : ''} onClick={() => setWorkspace('audit')}>
          Platform audit events
        </button>
        <button type="button" aria-current={workspace === 'tenant' ? 'page' : undefined}
          className={workspace === 'tenant' ? 'workspace-active' : ''} onClick={() => setWorkspace('tenant')}>
          Tenant test workspace
        </button>
        <button type="button" aria-current={workspace === 'gradebook' ? 'page' : undefined}
          className={workspace === 'gradebook' ? 'workspace-active' : ''} onClick={() => setWorkspace('gradebook')}>
          Academic gradebook
        </button>
        <button type="button" aria-current={workspace === 'mad' ? 'page' : undefined}
          className={workspace === 'mad' ? 'workspace-active' : ''} onClick={() => setWorkspace('mad')}>
          Master Admin Dashboard
        </button>
        <button type="button" aria-current={workspace === 'student-results' ? 'page' : undefined}
          className={workspace === 'student-results' ? 'workspace-active' : ''} onClick={() => setWorkspace('student-results')}>
          My released results
        </button>
      </nav>
      {session.error && <div className="mac-alert mac-error" role="alert">{session.error}</div>}
      {session.status === 'unconfigured' && <div className="mac-alert" role="status">OIDC is not configured. Set the public VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID settings.</div>}
      {workspace === 'mac'
        ? <MacDemoDataConsole accessToken={session.accessToken} />
        : workspace === 'policies'
          ? <MacAuthorizationPolicyConsole accessToken={session.accessToken} />
          : workspace === 'audit'
            ? <MacPlatformAuditConsole accessToken={session.accessToken} />
            : workspace === 'tenant'
              ? <TenantDemoFixtureConsumer accessToken={session.accessToken} />
            : workspace === 'gradebook'
              ? <GradebookWorkspace accessToken={session.accessToken} />
              : workspace === 'student-results'
                ? <StudentReleasedResultsWorkspace accessToken={session.accessToken} />
                : <MadOperationsOverview accessToken={session.accessToken} />}
    </>
  );
}

export function App() {
  return <OidcSessionProvider><AuthenticatedApp /></OidcSessionProvider>;
}
