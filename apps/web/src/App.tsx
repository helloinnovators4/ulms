import { MacDemoDataConsole } from './MacDemoDataConsole';
import { OidcSessionProvider, useOidcSession } from './auth/OidcSessionProvider';

function AuthenticatedApp() {
  const session = useOidcSession();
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
      {session.error && <div className="mac-alert mac-error" role="alert">{session.error}</div>}
      {session.status === 'unconfigured' && <div className="mac-alert" role="status">OIDC is not configured. Set the public VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID settings.</div>}
      <MacDemoDataConsole accessToken={session.accessToken} />
    </>
  );
}

export function App() {
  return <OidcSessionProvider><AuthenticatedApp /></OidcSessionProvider>;
}
