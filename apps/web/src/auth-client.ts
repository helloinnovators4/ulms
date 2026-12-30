import { verifyIdToken } from "./oidc-id-token.mjs";
import { validatePendingAuthorization } from "./oidc-callback-validation.mjs";
import { validateIssuerUrl, validateRedirectUri, validateOidcScope } from "./oidc-configuration.mjs";
import { announceSessionInvalidation } from "./session-invalidation.mjs";

type DiscoveryDocument = {
  issuer?: string;
  authorization_endpoint?: string;
  token_endpoint?: string;
  jwks_uri?: string;
};

type PendingAuthorization = {
  state: string;
  verifier: string;
  createdAt: number;
  nonce: string;
  issuer: string;
};


type TokenResponse = {
  access_token?: unknown;
  id_token?: unknown;
  token_type?: unknown;
  expires_in?: unknown;
  error?: unknown;
  error_description?: unknown;
};

const PENDING_KEY = "ulms.oidc.pending";
let accessToken: string | null = null;
let expiresAt = 0;
let expiryTimer: number | null = null;
let activeTenantId: string | null = null;
let discoveryPromise: Promise<DiscoveryDocument> | null = null;

function configuredIssuer(): string {
  const issuer = (import.meta.env.VITE_OIDC_ISSUER as string | undefined)?.trim();
  if (!issuer) throw new Error("ULMS sign-in is not configured. Set VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID.");
  try {
    validateIssuerUrl(issuer);
  } catch {
    throw new Error("The identity provider must use a trusted HTTPS issuer URL without credentials, query or fragment.");
  }
  return issuer;
}

function clientId(): string {
  const value = (import.meta.env.VITE_OIDC_CLIENT_ID as string | undefined)?.trim();
  if (!value) throw new Error("ULMS sign-in is not configured. Set VITE_OIDC_CLIENT_ID.");
  return value;
}

function redirectUri(): string {
  const configured = (import.meta.env.VITE_OIDC_REDIRECT_URI as string | undefined)?.trim();
  const value = configured || window.location.origin + window.location.pathname;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("The OIDC redirect URI is invalid.");
  }
  try {
    validateRedirectUri(url.toString(), window.location.origin);
  } catch {
    throw new Error("The OIDC redirect URI must use the current application origin over HTTPS (or localhost during development).");
  }
  return url.toString();
}

function randomBase64Url(bytes = 32): string {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  let binary = "";
  data.forEach((value) => { binary += String.fromCharCode(value); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function challengeFor(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  let binary = "";
  new Uint8Array(digest).forEach((value) => { binary += String.fromCharCode(value); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function discovery(): Promise<DiscoveryDocument> {
  if (!discoveryPromise) {
    const issuer = configuredIssuer();
    discoveryPromise = fetch(issuer.replace(/\/$/, "") + "/.well-known/openid-configuration", {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      redirect: "error"
    }).then(async (response) => {
      if (!response.ok) throw new Error("Unable to load identity-provider configuration.");
      const document = await response.json() as DiscoveryDocument;
      if (document.issuer !== issuer ||
          typeof document.authorization_endpoint !== "string" ||
          typeof document.token_endpoint !== "string" ||
          typeof document.jwks_uri !== "string") {
        throw new Error("Identity-provider discovery returned an invalid issuer or endpoint.");
      }
      for (const endpoint of [document.authorization_endpoint, document.token_endpoint, document.jwks_uri]) {
        const url = new URL(endpoint);
        if ((url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost")) ||
            url.username || url.password || url.hash) {
          throw new Error("Identity-provider endpoints must use trusted HTTPS URLs.");
        }
      }
      return document;
    }).catch((error: unknown) => {
      discoveryPromise = null;
      throw error;
    });
  }
  return discoveryPromise;
}

export function getAccessToken(): string | null {
  if (!accessToken || Date.now() >= expiresAt) return null;
  return accessToken;
}

export function clearSession(): void {
  if (expiryTimer !== null && typeof window !== "undefined") window.clearTimeout(expiryTimer);
  expiryTimer = null;
  accessToken = null;
  expiresAt = 0;
  activeTenantId = null;
}

export function getActiveTenantId(): string | null {
  return activeTenantId;
}

export function setActiveTenantId(tenantId: string | null): void {
  if (tenantId !== null && (tenantId.length === 0 || tenantId.length > 128 || tenantId.trim() !== tenantId)) {
    throw new Error("Invalid tenant selection.");
  }
  const changed = activeTenantId !== tenantId;
  activeTenantId = tenantId;
  if (changed && typeof window !== "undefined") {
    window.dispatchEvent(new Event("ulms:tenant-context-changed"));
  }
}

export async function beginSignIn(): Promise<void> {
  const issuer = configuredIssuer();
  const id = clientId();
  const provider = await discovery();
  const verifier = randomBase64Url(48);
  const state = randomBase64Url(32);
  const nonce = randomBase64Url(32);
  const challenge = await challengeFor(verifier);
  const pending: PendingAuthorization = { state, verifier, createdAt: Date.now(), nonce, issuer };
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));

  const authorization = new URL(provider.authorization_endpoint!);
  authorization.searchParams.set("client_id", id);
  authorization.searchParams.set("redirect_uri", redirectUri());
  authorization.searchParams.set("response_type", "code");
  const requestedScope = validateOidcScope((import.meta.env.VITE_OIDC_SCOPE as string | undefined)?.trim() || "openid profile email");
  authorization.searchParams.set("scope", requestedScope);
  authorization.searchParams.set("state", state);
  authorization.searchParams.set("nonce", nonce);
  authorization.searchParams.set("code_challenge", challenge);
  authorization.searchParams.set("code_challenge_method", "S256");
  authorization.searchParams.set("prompt", "select_account");
  authorization.searchParams.set("response_mode", "query");
  if (new URL(provider.authorization_endpoint!).origin !== new URL(issuer).origin) {
    if (new URL(provider.authorization_endpoint!).protocol !== "https:") {
      sessionStorage.removeItem(PENDING_KEY);
      throw new Error("Identity-provider authorization endpoint must use HTTPS.");
    }
  }
  window.location.assign(authorization.toString());
}

export async function completeSignIn(search: string): Promise<boolean> {
  const params = new URLSearchParams(search);
  const code = params.get("code");
  const returnedState = params.get("state");
  const providerError = params.get("error");
  if (!code && !providerError) return false;

  const rawPending = sessionStorage.getItem(PENDING_KEY);
  sessionStorage.removeItem(PENDING_KEY);
  window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
  let pending: PendingAuthorization;
  try {
    pending = validatePendingAuthorization(rawPending, returnedState, configuredIssuer()) as PendingAuthorization;
  } catch {
    throw new Error("The sign-in request expired or failed state validation. Please try again.");
  }
  if (providerError) {
    throw new Error(params.get("error_description") || "The identity provider did not complete sign-in.");
  }
  if (!code) throw new Error("The sign-in response is incomplete. Please try again.");

  const issuer = configuredIssuer();
  const provider = await discovery();
  const responseIssuer = params.get("iss");
  if (responseIssuer && responseIssuer !== issuer) {
    throw new Error("The authorization response came from an unexpected identity provider.");
  }
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: clientId(),
    code,
    redirect_uri: redirectUri(),
    code_verifier: pending.verifier
  });
  const response = await fetch(provider.token_endpoint!, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body,
    credentials: "omit",
    cache: "no-store",
    redirect: "error"
  });
  const token = await response.json() as TokenResponse;
  if (!response.ok || token.error) {
    throw new Error(typeof token.error_description === "string" ? token.error_description : "The identity provider rejected the authorization code.");
  }
  if (typeof token.access_token !== "string" || token.access_token.length === 0 ||
      token.access_token.length > 8192 || token.token_type !== "Bearer" ||
      typeof token.id_token !== "string" || token.id_token.length === 0 ||
      typeof token.expires_in !== "number" || !Number.isSafeInteger(token.expires_in) ||
      token.expires_in < 1 || token.expires_in > 3600) {
    throw new Error("The identity provider returned an unsupported access-token response.");
  }
  await verifyIdToken(token.id_token, provider, { issuer, clientId: clientId(), nonce: pending.nonce });
  if (expiryTimer !== null) window.clearTimeout(expiryTimer);
  accessToken = token.access_token;
  expiresAt = Date.now() + token.expires_in * 1000;
  const tokenExpiresAt = expiresAt;
  expiryTimer = window.setTimeout(() => {
    if (!accessToken || expiresAt !== tokenExpiresAt) return;
    clearSession();
    announceSessionInvalidation();
    window.dispatchEvent(new Event("ulms:session-expired"));
  }, Math.max(0, tokenExpiresAt - Date.now()));
  return true;
}
