const MAX_TOKEN_LENGTH = 16_384;
const MAX_JWKS_KEYS = 100;

function decodeBase64Url(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value) || value.length > MAX_TOKEN_LENGTH) {
    throw new Error("The identity provider returned an unreadable ID token.");
  }
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

/** Verify an OIDC ID token before accepting its paired access token. */
export async function verifyIdToken(idToken, provider, expected, fetcher = fetch, cryptoApi = crypto) {
  if (typeof idToken !== "string" || idToken.length > MAX_TOKEN_LENGTH ||
      typeof provider?.jwks_uri !== "string" || !provider.jwks_uri ||
      typeof expected?.issuer !== "string" || !expected.issuer ||
      typeof expected?.clientId !== "string" || !expected.clientId ||
      typeof expected?.nonce !== "string" || !expected.nonce) {
    throw new Error("The identity provider returned a malformed ID token.");
  }
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("The identity provider returned a malformed ID token.");
  let header;
  let claims;
  let signature;
  try {
    header = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
    claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1])));
    const bytes = decodeBase64Url(parts[2]);
    signature = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(signature).set(bytes);
  } catch {
    throw new Error("The identity provider returned an unreadable ID token.");
  }
  if (!header || typeof header !== "object" || Array.isArray(header) ||
      !claims || typeof claims !== "object" || Array.isArray(claims) ||
      header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid ||
      header.crit !== undefined || header.b64 === false) {
    throw new Error("The ID token uses an unsupported signing algorithm or has no key ID.");
  }
  const response = await fetcher(provider.jwks_uri, {
    headers: { Accept: "application/json" },
    credentials: "omit",
    cache: "no-store",
    redirect: "error"
  });
  if (!response.ok) throw new Error("Unable to retrieve identity-provider signing keys.");
  const jwks = await response.json();
  if (!jwks || typeof jwks !== "object" || !Array.isArray(jwks.keys) ||
      jwks.keys.length < 1 || jwks.keys.length > MAX_JWKS_KEYS) {
    throw new Error("The identity provider returned an invalid signing-key set.");
  }
  const matchingKeys = jwks.keys.filter(candidate =>
    candidate && candidate.kid === header.kid && candidate.kty === "RSA" &&
    (!candidate.use || candidate.use === "sig") &&
    (!candidate.alg || candidate.alg === "RS256") &&
    (!candidate.key_ops || (Array.isArray(candidate.key_ops) && candidate.key_ops.includes("verify")))
  );
  if (matchingKeys.length !== 1) {
    throw new Error("The identity provider returned an invalid or ambiguous signing-key set.");
  }
  const key = matchingKeys[0];
  let modulus;
  try {
    modulus = decodeBase64Url(key.n);
  } catch {
    throw new Error("The identity provider returned an invalid signing key.");
  }
  const privateParameters = ["d", "p", "q", "dp", "dq", "qi", "oth"];
  if (modulus.byteLength < 256 || key.e !== "AQAB" ||
      privateParameters.some(parameter => Object.hasOwn(key, parameter))) {
    throw new Error("The identity provider returned an invalid signing key.");
  }
  const publicKey = await cryptoApi.subtle.importKey(
    "jwk", key, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
  );
  const validSignature = await cryptoApi.subtle.verify(
    "RSASSA-PKCS1-v1_5", publicKey, signature, new TextEncoder().encode(parts.slice(0, 2).join("."))
  );
  const now = Math.floor(Date.now() / 1000);
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  const validAudienceShape = (typeof claims.aud === "string" && claims.aud.length > 0) ||
    (Array.isArray(claims.aud) && audiences.length > 0 &&
      audiences.every(value => typeof value === "string" && value.length > 0));
  if (!validSignature || claims.iss !== expected.issuer || !validAudienceShape ||
      !audiences.includes(expected.clientId) ||
      (audiences.length > 1 && claims.azp !== expected.clientId) ||
      (claims.azp !== undefined && claims.azp !== expected.clientId) ||
      typeof claims.exp !== "number" || !Number.isFinite(claims.exp) || claims.exp <= now ||
      typeof claims.iat !== "number" || !Number.isFinite(claims.iat) ||
      claims.iat <= 0 || claims.iat > now + 60 ||
      (claims.nbf !== undefined && (typeof claims.nbf !== "number" ||
        !Number.isFinite(claims.nbf) || claims.nbf > now)) ||
      typeof claims.sub !== "string" || claims.sub.length === 0 ||
      claims.nonce !== expected.nonce) {
    throw new Error("The ID token failed signature, issuer, audience, time or nonce validation.");
  }
}
