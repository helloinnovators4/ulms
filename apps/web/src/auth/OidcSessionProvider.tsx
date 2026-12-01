import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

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

type JwtClaims = {
  iss?: string;
  aud?: string | string[];
  azp?: string;
  exp?: number;
  iat?: number;
  nbf?: number;
  nonce?: string;
};

const OIDC_STATE_KEY = 'ulms.oidc.state';
const OIDC_VERIFIER_KEY = 'ulms.oidc.verifier';
const OIDC_NONCE_KEY = 'ulms.oidc.nonce';
const OIDC_ISSUER_KEY = 'ulms.oidc.issuer';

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

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function decodeClaims(idToken: string): { header: { alg?: string; kid?: string }; claims: JwtClaims; signingInput: Uint8Array; signature: Uint8Array } {
  const parts = idToken.split('.');
  if (parts.length !== 3) throw new Error('The identity provider returned a malformed ID token.');
  const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0]))) as { alg?: string; kid?: string };
  const claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1]))) as JwtClaims;
  return {
    header,
    claims,
    signingInput: new TextEncoder().encode(parts.slice(0, 2).join('.')),
    signature: decodeBase64Url(parts[2]),
  };
}

async function discover(issuer: string): Promise<Discovery> {
  const response = await fetch(`${issuer}/.well-known/openid-configuration`, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`OIDC discovery failed (${response.status}).`);
  const metadata = await response.json() as Discovery;
  if (metadata.issuer?.replace(/\/$/, '') !== issuer) throw new Error('OIDC discovery issuer does not match the configured issuer.');
  for (const endpoint of [metadata.authorization_endpoint, metadata.token_endpoint, metadata.jwks_uri]) {
    if (!endpoint) throw new Error('OIDC discovery is missing a required endpoint.');
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') throw new Error('OIDC endpoints must use HTTPS.');
  }
  return metadata;
}

async function verifyIdToken(idToken: string, metadata: Discovery, expected: {
  issuer: string; clientId: string; nonce: string;
}): Promise<void> {
  const { header, claims, signingInput, signature } = decodeClaims(idToken);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('The ID token uses an unsupported signing algorithm or has no key ID.');
  const keysResponse = await fetch(metadata.jwks_uri, { headers: { Accept: 'application/json' } });
  if (!keysResponse.ok) throw new Error(`OIDC signing-key retrieval failed (${keysResponse.status}).`);
  const jwks = await keysResponse.json() as { keys?: JsonWebKey[] };
  const key = jwks.keys?.find(candidate => {
    const metadata = candidate as JsonWebKey & { kid?: string; alg?: string; use?: string; kty?: string; key_ops?: string[] };
    return metadata.kid === header.kid && metadata.kty === 'RSA' &&
      (!metadata.use || metadata.use === 'sig') && (!metadata.alg || metadata.alg === 'RS256') &&
      (!metadata.key_ops || metadata.key_ops.includes('verify'));
  });
  if (!key) throw new Error('No matching OIDC signing key was published for the ID token.');
  const publicKey = await crypto.subtle.importKey(
    'jwk', key, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'],
  );
  const validSignature = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, signature, signingInput);
  const now = Math.floor(Date.now() / 1000);
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!validSignature || claims.iss?.replace(/\/$/, '') !== expected.issuer ||
      !audiences.includes(expected.clientId) ||
      (audiences.length > 1 && claims.azp !== expected.clientId) ||
      typeof claims.exp !== 'number' || claims.exp <= now ||
      typeof claims.iat !== 'number' || claims.iat > now + 60 ||
      (typeof claims.nbf === 'number' && claims.nbf > now) ||
      claims.nonce !== expected.nonce) {
    throw new Error('The OIDC ID token failed signature or claims validation.');
  }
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
      const config = configuration();
      if (!config) throw new Error('Configure VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID before processing an OIDC callback.');
      const expectedState = sessionStorage.getItem(OIDC_STATE_KEY);
      const verifier = sessionStorage.getItem(OIDC_VERIFIER_KEY);
      const nonce = sessionStorage.getItem(OIDC_NONCE_KEY);
      const storedIssuer = sessionStorage.getItem(OIDC_ISSUER_KEY);
      sessionStorage.removeItem(OIDC_STATE_KEY);
      sessionStorage.removeItem(OIDC_VERIFIER_KEY);
      sessionStorage.removeItem(OIDC_NONCE_KEY);
      sessionStorage.removeItem(OIDC_ISSUER_KEY);
      if (!returnedState || returnedState !== expectedState || !verifier || !nonce || storedIssuer !== config.issuer) {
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
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body,
      });
      if (!response.ok) throw new Error(`OIDC token exchange failed (${response.status}).`);
      const tokens = await response.json() as { access_token?: string; id_token?: string; token_type?: string; expires_in?: number };
      if (!tokens.access_token || tokens.token_type?.toLowerCase() !== 'bearer' || !tokens.id_token ||
          typeof tokens.expires_in !== 'number' || !Number.isFinite(tokens.expires_in) || tokens.expires_in <= 0) {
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

  useEffect(() => {
    if (!accessTokenExpiresAt) return;
    const remaining = accessTokenExpiresAt - Date.now();
    if (remaining <= 0) {
      setAccessToken(undefined);
      setAccessTokenExpiresAt(undefined);
      setStatus('ready');
      setError('Your OIDC session expired. Sign in again.');
      return;
    }
    const timer = window.setTimeout(() => {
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
    setAccessToken(undefined);
    setAccessTokenExpiresAt(undefined);
    setError(undefined);
    setStatus('ready');
    sessionStorage.removeItem(OIDC_STATE_KEY);
    sessionStorage.removeItem(OIDC_VERIFIER_KEY);
    sessionStorage.removeItem(OIDC_NONCE_KEY);
    sessionStorage.removeItem(OIDC_ISSUER_KEY);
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
