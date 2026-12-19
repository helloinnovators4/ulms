import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OidcSessionProvider, useOidcSession } from './OidcSessionProvider';

function SessionStatus() {
  const session = useOidcSession();
  return <div><span>{session.status}</span>{session.error && <p role="alert">{session.error}</p>}</div>;
}

const state = 's'.repeat(43);
function setPendingAuthorization(createdAt = Date.now()) {
  sessionStorage.setItem('ulms.oidc.state', state);
  sessionStorage.setItem('ulms.oidc.verifier', 'v'.repeat(64));
  sessionStorage.setItem('ulms.oidc.nonce', 'n'.repeat(43));
  sessionStorage.setItem('ulms.oidc.issuer', 'https://identity.example.test');
  sessionStorage.setItem('ulms.oidc.created-at', String(createdAt));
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

  it('validates state before accepting an authorization error callback', async () => {
    vi.stubEnv('VITE_OIDC_ISSUER', 'https://identity.example.test');
    vi.stubEnv('VITE_OIDC_CLIENT_ID', 'ulms-web');
    setPendingAuthorization();
    window.history.replaceState({}, document.title, '/?error=access_denied&state=attacker-state');
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'OIDC state validation failed. Start sign-in again.');
    expect(screen.getByText('error')).toBeTruthy();
    for (const key of ['state', 'verifier', 'nonce', 'issuer', 'created-at']) {
      expect(sessionStorage.getItem(`ulms.oidc.${key}`)).toBeNull();
    }
  });

  it('rejects expired OIDC authorization transactions and consumes their one-time state', async () => {
    vi.stubEnv('VITE_OIDC_ISSUER', 'https://identity.example.test');
    vi.stubEnv('VITE_OIDC_CLIENT_ID', 'ulms-web');
    setPendingAuthorization(Date.now() - 10 * 60 * 1000 - 1);
    window.history.replaceState({}, document.title, `/?error=access_denied&state=${state}`);
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'OIDC state validation failed. Start sign-in again.');
    expect(sessionStorage.getItem('ulms.oidc.created-at')).toBeNull();
    expect(sessionStorage.getItem('ulms.oidc.verifier')).toBeNull();
  });

  it('rejects future-dated OIDC authorization transactions', async () => {
    vi.stubEnv('VITE_OIDC_ISSUER', 'https://identity.example.test');
    vi.stubEnv('VITE_OIDC_CLIENT_ID', 'ulms-web');
    setPendingAuthorization(Date.now() + 60_000);
    window.history.replaceState({}, document.title, `/?error=access_denied&state=${state}`);
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'OIDC state validation failed. Start sign-in again.');
  });

  it('clears one-time callback values even when OIDC configuration is invalid', async () => {
    vi.stubEnv('VITE_OIDC_ISSUER', 'not a valid issuer URL');
    vi.stubEnv('VITE_OIDC_CLIENT_ID', 'ulms-web');
    setPendingAuthorization();
    window.history.replaceState({}, document.title, `/?error=access_denied&state=${state}`);
    render(<OidcSessionProvider><SessionStatus /></OidcSessionProvider>);
    expect(await screen.findByRole('alert')).toBeTruthy();
    for (const key of ['state', 'verifier', 'nonce', 'issuer', 'created-at']) {
      expect(sessionStorage.getItem(`ulms.oidc.${key}`)).toBeNull();
    }
  });
});
