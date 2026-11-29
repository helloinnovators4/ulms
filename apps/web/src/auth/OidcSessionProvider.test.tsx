import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OidcSessionProvider, useOidcSession } from './OidcSessionProvider';

function SessionStatus() {
  const session = useOidcSession();
  return <div><span>{session.status}</span>{session.error && <p role="alert">{session.error}</p>}</div>;
}

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  window.history.replaceState({}, document.title, '/');
  vi.unstubAllEnvs();
});

describe('OIDC web session provider', () => {
  it('fails closed when the public OIDC client is not configured', async () => {
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByText('unconfigured')).toBeTruthy();
  });

  it('rejects an authorization callback without a matching state and PKCE verifier', async () => {
    vi.stubEnv('VITE_OIDC_ISSUER', 'https://identity.example.test');
    vi.stubEnv('VITE_OIDC_CLIENT_ID', 'ulms-web');
    window.history.replaceState({}, document.title, '/?code=authorization-code&state=unexpected');
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'OIDC state validation failed. Start sign-in again.');
    expect(screen.getByText('error')).toBeTruthy();
  });
});
