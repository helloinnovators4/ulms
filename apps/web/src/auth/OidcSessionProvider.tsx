import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { verifyIdToken } from '../oidc-id-token.mjs';
import { announceSessionInvalidation, subscribeToSessionInvalidation } from '../session-invalidation.mjs';

type SessionStatus = 'unconfigured' | 'ready' | 'signing-in' | 'authenticated' | 'error';
type OidcContextValue = {
  status: SessionStatus;
  accessToken?: string;
  error?: string;
  signIn: () => Promise<void>;
  signOut: () => void;
};

type Discovery = {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
};

const OIDC_STATE_KEY = 'ulms.oidc.state';
const OIDC_VERIFIER_KEY = 'ulms.oidc.verifier';
const OIDC_NONCE_KEY = 'ulms.oidc.nonce';
const OIDC_ISSUER_KEY = 'ulms.oidc.issuer';
const OIDC_CREATED_AT_KEY = 'ulms.oidc.created-at';
const MAX_PENDING_AUTHORIZATION_AGE_MS = 10 * 60 * 1000;

const SessionContext = createContext<OidcContextValue | null>(null);

function configuration() {
  const env = import.meta.env as Record<string, string | undefined>;
  const issuer = env.VITE_OIDC_ISSUER?.replace(/\/$/, '');
  const clientId = env.VITE_OIDC_CLIENT_ID;
  const redirectUri = env.VITE_OIDC_REDIRECT_URI || window.location.origin;
  const scopes = env.VITE_OIDC_SCOPES || 'openid profile email';
  if (!issuer || !clientId) return null;
  const issuerUrl = new URL(issuer);
  const redirectUrl = new URL(redirectUri);
  if (issuerUrl.username || issuerUrl.password || issuerUrl.search || issuerUrl.hash) {
    throw new Error('The OIDC issuer URL must not contain credentials, query parameters or fragments.');
  }
  if (redirectUrl.username || redirectUrl.password || redirectUrl.hash) {
    throw new Error('The OIDC redirect URI must not contain credentials or a fragment.');
  }
  if (issuerUrl.protocol !== 'https:' && issuerUrl.hostname !== 'localhost') {
    throw new Error('The OIDC issuer must use HTTPS.');
  }
  if (redirectUrl.protocol !== 'https:' && redirectUrl.hostname !== 'localhost') {
    throw new Error('The OIDC redirect URI must use HTTPS.');
  }
  if (redirectUrl.origin !== window.location.origin) {
    throw new Error('The OIDC redirect URI must use the current application origin.');
  }
  if (!scopes.split(/\s+/).includes('openid')) {
    throw new Error('The OIDC scopes must include openid.');
  }
  return { issuer, clientId, redirectUri, scopes };
}

function randomBase64Url(bytes = 32): string {
  const value = crypto.getRandomValues(new Uint8Array(bytes));
  let binary = '';
  value.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function discover(issuer: string): Promise<Discovery> {
  const response = await fetch(`${issuer}/.well-known/openid-configuration`, { method: 'GET', headers: { Accept: 'application/json' }, credentials: 'omit', cache: 'no-store', redirect: 'error' });
  if (!response.ok) throw new Error(`OIDC discovery failed (${response.status}).`);
  const metadata = await response.json() as Discovery;
  if (metadata.issuer !== issuer) throw new Error('OIDC discovery issuer does not match the configured issuer.');
  for (const endpoint of [metadata.authorization_endpoint, metadata.token_endpoint, metadata.jwks_uri]) {
    if (!endpoint) throw new Error('OIDC discovery is missing a required endpoint.');
    const url = new URL(endpoint);
    if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === 'localhost')) || url.username || url.password || url.hash) throw new Error('OIDC endpoints must use trusted HTTPS URLs.');
  }
  return metadata;
}

export function OidcSessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('ready');
  const [accessToken, setAccessToken] = useState<string>();
  const [accessTokenExpiresAt, setAccessTokenExpiresAt] = useState<number>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    const finishCallback = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const returnedState = params.get('state');
      const providerError = params.get('error');
      if (!code && !providerError) {
        try {
          setStatus(configuration() ? 'ready' : 'unconfigured');
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : 'Invalid OIDC configuration.');
          setStatus('error');
        }
        return;
      }
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      const expectedState = sessionStorage.getItem(OIDC_STATE_KEY);
      const verifier = sessionStorage.getItem(OIDC_VERIFIER_KEY);
      const nonce = sessionStorage.getItem(OIDC_NONCE_KEY);
      const storedIssuer = sessionStorage.getItem(OIDC_ISSUER_KEY);
      const createdAtRaw = sessionStorage.getItem(OIDC_CREATED_AT_KEY);
      const createdAt = createdAtRaw === null ? Number.NaN : Number(createdAtRaw);
      sessionStorage.removeItem(OIDC_STATE_KEY);
      sessionStorage.removeItem(OIDC_VERIFIER_KEY);
      sessionStorage.removeItem(OIDC_NONCE_KEY);
      sessionStorage.removeItem(OIDC_ISSUER_KEY);
      sessionStorage.removeItem(OIDC_CREATED_AT_KEY);
      const config = configuration();
      if (!config) throw new Error('Configure VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID before processing an OIDC callback.');
      const pendingAge = Date.now() - createdAt;
      if (!returnedState || returnedState !== expectedState ||
          typeof expectedState !== 'string' || expectedState.length < 43 || expectedState.length > 128 ||
          typeof verifier !== 'string' || verifier.length < 43 || verifier.length > 128 ||
          typeof nonce !== 'string' || nonce.length < 32 || nonce.length > 128 ||
          !Number.isSafeInteger(createdAt) || pendingAge < 0 || pendingAge > MAX_PENDING_AUTHORIZATION_AGE_MS ||
          storedIssuer !== config.issuer) {
        throw new Error('OIDC state validation failed. Start sign-in again.');
      }
      if (providerError) throw new Error(params.get('error_description') || providerError);
      if (!code) throw new Error('The OIDC authorization response is missing a code.');
      const metadata = await discover(config.issuer);
      const body = new URLSearchParams({
        grant_type: 'authorization_code', client_id: config.clientId,
        code, redirect_uri: config.redirectUri, code_verifier: verifier,
      });
      const response = await fetch(metadata.token_endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body, credentials: 'omit', cache: 'no-store', redirect: 'error',
      });
      if (!response.ok) throw new Error(`OIDC token exchange failed (${response.status}).`);
      const tokens = await response.json() as { access_token?: string; id_token?: string; token_type?: string; expires_in?: number };
      if (typeof tokens.access_token !== 'string' || tokens.access_token.length === 0 || tokens.access_token.length > 8192 ||
          tokens.token_type?.toLowerCase() !== 'bearer' || typeof tokens.id_token !== 'string' || tokens.id_token.length === 0 ||
          typeof tokens.expires_in !== 'number' || !Number.isSafeInteger(tokens.expires_in) || tokens.expires_in < 1 || tokens.expires_in > 3600) {
        throw new Error('The OIDC token response is incomplete.');
      }
      await verifyIdToken(tokens.id_token, metadata, { issuer: config.issuer, clientId: config.clientId, nonce });
      if (active) {
        setAccessToken(tokens.access_token);
        setAccessTokenExpiresAt(Date.now() + tokens.expires_in * 1000);
        setError(undefined);
        setStatus('authenticated');
      }
    };
    void finishCallback().catch(cause => {
      if (active) {
        setAccessToken(undefined);
        setError(cause instanceof Error ? cause.message : 'OIDC sign-in failed.');
        setStatus('error');
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => subscribeToSessionInvalidation(() => {
    setAccessToken(undefined);
    setAccessTokenExpiresAt(undefined);
    setError('Your ULMS session was signed out in another tab. Sign in again.');
    setStatus('ready');
  }), []);

  useEffect(() => {
    if (!accessTokenExpiresAt) return;
    const remaining = accessTokenExpiresAt - Date.now();
    if (remaining <= 0) {
      announceSessionInvalidation();
      setAccessToken(undefined);
      setAccessTokenExpiresAt(undefined);
      setStatus('ready');
      setError('Your OIDC session expired. Sign in again.');
      return;
    }
    const timer = window.setTimeout(() => {
      announceSessionInvalidation();
      setAccessToken(undefined);
      setAccessTokenExpiresAt(undefined);
      setStatus('ready');
      setError('Your OIDC session expired. Sign in again.');
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [accessTokenExpiresAt]);

  const signIn = useCallback(async () => {
    setError(undefined);
    try {
      const config = configuration();
      if (!config) throw new Error('OIDC sign-in is not configured. Set VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID.');
      const metadata = await discover(config.issuer);
      const verifier = randomBase64Url(48);
      const challengeBytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
      const challenge = btoa(String.fromCharCode(...new Uint8Array(challengeBytes)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const state = randomBase64Url();
      const nonce = randomBase64Url();
      sessionStorage.setItem(OIDC_STATE_KEY, state);
      sessionStorage.setItem(OIDC_VERIFIER_KEY, verifier);
      sessionStorage.setItem(OIDC_NONCE_KEY, nonce);
      sessionStorage.setItem(OIDC_ISSUER_KEY, config.issuer);
      sessionStorage.setItem(OIDC_CREATED_AT_KEY, String(Date.now()));
      const authorization = new URL(metadata.authorization_endpoint);
      authorization.search = new URLSearchParams({
        response_type: 'code', response_mode: 'query', client_id: config.clientId,
        redirect_uri: config.redirectUri, scope: config.scopes, state, nonce,
        code_challenge: challenge, code_challenge_method: 'S256',
      }).toString();
      setStatus('signing-in');
      window.location.assign(authorization.toString());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to start OIDC sign-in.');
      setStatus('error');
    }
  }, []);

  const signOut = useCallback(() => {
    announceSessionInvalidation();
    setAccessToken(undefined);
    setAccessTokenExpiresAt(undefined);
    setError(undefined);
    setStatus('ready');
    sessionStorage.removeItem(OIDC_STATE_KEY);
    sessionStorage.removeItem(OIDC_VERIFIER_KEY);
    sessionStorage.removeItem(OIDC_NONCE_KEY);
    sessionStorage.removeItem(OIDC_ISSUER_KEY);
    sessionStorage.removeItem(OIDC_CREATED_AT_KEY);
  }, []);

  const value = useMemo<OidcContextValue>(() => ({
    status, accessToken, error, signIn, signOut,
  }), [status, accessToken, error, signIn, signOut]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useOidcSession(): OidcContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useOidcSession must be used within OidcSessionProvider.');
  return value;
}
