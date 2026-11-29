import { useState } from 'react';
import { MacDemoDataConsole } from './MacDemoDataConsole';
import { TenantDemoFixtureConsumer } from './TenantDemoFixtureConsumer';
import { OidcSessionProvider, useOidcSession } from './auth/OidcSessionProvider';

type Workspace = 'mac' | 'tenant';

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
        <button type="button" aria-current={workspace === 'tenant' ? 'page' : undefined}
          className={workspace === 'tenant' ? 'workspace-active' : ''} onClick={() => setWorkspace('tenant')}>
          Tenant test workspace
        </button>
      </nav>
      {session.error && <div className="mac-alert mac-error" role="alert">{session.error}</div>}
      {session.status === 'unconfigured' && <div className="mac-alert" role="status">OIDC is not configured. Set the public VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID settings.</div>}
      {workspace === 'mac'
        ? <MacDemoDataConsole accessToken={session.accessToken} />
        : <TenantDemoFixtureConsumer accessToken={session.accessToken} />}
    </>
  );
}

export function App() {
  return <OidcSessionProvider><AuthenticatedApp /></OidcSessionProvider>;
}
