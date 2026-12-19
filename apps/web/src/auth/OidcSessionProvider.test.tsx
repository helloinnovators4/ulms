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

  it('rejects expired OIDC authorization transactions and consumes their one-time state', async () => {
    vi.stubEnv('VITE_OIDC_ISSUER', 'https://identity.example.test');
    vi.stubEnv('VITE_OIDC_CLIENT_ID', 'ulms-web');
    const state = 's'.repeat(43);
    sessionStorage.setItem('ulms.oidc.state', state);
    sessionStorage.setItem('ulms.oidc.verifier', 'v'.repeat(64));
    sessionStorage.setItem('ulms.oidc.nonce', 'n'.repeat(43));
    sessionStorage.setItem('ulms.oidc.issuer', 'https://identity.example.test');
    sessionStorage.setItem('ulms.oidc.created-at', String(Date.now() - 10 * 60 * 1000 - 1));
    window.history.replaceState({}, document.title, `/?error=access_denied&state=${state}`);
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'OIDC state validation failed. Start sign-in again.');
    expect(sessionStorage.getItem('ulms.oidc.created-at')).toBeNull();
    expect(sessionStorage.getItem('ulms.oidc.verifier')).toBeNull();
  });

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

  it('validates state before accepting an authorization error callback', async () => {
    vi.stubEnv('VITE_OIDC_ISSUER', 'https://identity.example.test');
    vi.stubEnv('VITE_OIDC_CLIENT_ID', 'ulms-web');
    sessionStorage.setItem('ulms.oidc.state', 's'.repeat(43));
    sessionStorage.setItem('ulms.oidc.verifier', 'v'.repeat(64));
    sessionStorage.setItem('ulms.oidc.nonce', 'n'.repeat(43));
    sessionStorage.setItem('ulms.oidc.issuer', 'https://identity.example.test');
    sessionStorage.setItem('ulms.oidc.created-at', String(Date.now()));
    window.history.replaceState({}, document.title, '/?error=access_denied&state=${'s'.repeat(43)}');
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'OIDC state validation failed. Start sign-in again.');
    expect(screen.getByText('error')).toBeTruthy();
    expect(sessionStorage.getItem('ulms.oidc.state')).toBeNull();
    expect(sessionStorage.getItem('ulms.oidc.verifier')).toBeNull();
    expect(sessionStorage.getItem('ulms.oidc.nonce')).toBeNull();
    expect(sessionStorage.getItem('ulms.oidc.issuer')).toBeNull();
  });

  it('clears one-time callback values even when OIDC configuration is invalid', async () => {
    vi.stubEnv('VITE_OIDC_ISSUER', 'not a valid issuer URL');
    vi.stubEnv('VITE_OIDC_CLIENT_ID', 'ulms-web');
    sessionStorage.setItem('ulms.oidc.state', 's'.repeat(43));
    sessionStorage.setItem('ulms.oidc.verifier', 'v'.repeat(64));
    sessionStorage.setItem('ulms.oidc.nonce', 'n'.repeat(43));
    sessionStorage.setItem('ulms.oidc.issuer', 'https://identity.example.test');
    window.history.replaceState({}, document.title, '/?error=access_denied&state=${'s'.repeat(43)}');
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(sessionStorage.getItem('ulms.oidc.state')).toBeNull();
    expect(sessionStorage.getItem('ulms.oidc.verifier')).toBeNull();
    expect(sessionStorage.getItem('ulms.oidc.nonce')).toBeNull();
    expect(sessionStorage.getItem('ulms.oidc.issuer')).toBeNull();
  });
});
