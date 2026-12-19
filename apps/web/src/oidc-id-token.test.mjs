import { describe, it, expect } from "vitest";
import { generateKeyPairSync, createSign, webcrypto } from "node:crypto";
import { verifyIdToken } from "./oidc-id-token.mjs";

const issuer = "https://identity.example.test";
const clientId = "ulms-web";
const nonce = "nonce-value-for-this-authorization-transaction";
const now = Math.floor(Date.now() / 1000);
const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicExponent: 65537
});
const testCrypto = {
  subtle: {
    importKey: (...args) => webcrypto.subtle.importKey(...args),
    verify: (algorithm, key, signature, data) =>
      webcrypto.subtle.verify(algorithm, key, Buffer.from(signature), Buffer.from(data))
  }
};
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256", use: "sig", key_ops: ["verify"] };
const fetcher = async () => ({ ok: true, json: async () => ({ keys: [jwk] }) });
const provider = { jwks_uri: "https://identity.example.test/.well-known/jwks.json" };
const expected = { issuer, clientId, nonce };

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

function sign(claimOverrides = {}, headerOverrides = {}) {
  const header = { alg: "RS256", typ: "JWT", kid: "test-key", ...headerOverrides };
  const claims = {
    iss: issuer, aud: clientId, sub: "subject-123", exp: now + 300,
    iat: now, nonce, ...claimOverrides
  };
  const encoded = base64url(JSON.stringify(header)) + "." + base64url(JSON.stringify(claims));
  const signer = createSign("RSA-SHA256");
  signer.update(encoded);
  signer.end();
  return encoded + "." + signer.sign(privateKey).toString("base64url");
}

describe("OIDC ID-token verification", () => {
  it("accepts a correctly signed token with matching issuer, audience, time and nonce", async () => {
    await verifyIdToken(sign(), provider, expected, fetcher, testCrypto);
  });

  it("rejects a tampered ID-token signature", async () => {
    const parts = sign().split(".");
    const signature = parts[2];
    const tamperedSignature = (signature[0] === "A" ? "B" : "A") + signature.slice(1);
    await expect(verifyIdToken([...parts.slice(0, 2), tamperedSignature].join("."), provider, expected, fetcher, testCrypto))
      .rejects.toThrow(/signature|validation/i);
  });

  it("rejects wrong issuer, audience, nonce and expired claims", async () => {
    for (const claims of [
      { iss: "https://attacker.example" },
      { aud: "another-client" },
      { nonce: "another-transaction" },
      { exp: now - 1 }
    ]) {
      await expect(verifyIdToken(sign(claims), provider, expected, fetcher, testCrypto)).rejects.toThrow(/validation/i);
    }
  });

  it("requires authorized party for multiple audiences and rejects mismatches", async () => {
    await expect(verifyIdToken(sign({ aud: [clientId, "another-client"] }), provider, expected, fetcher, testCrypto))
      .rejects.toThrow(/validation/i);
    await expect(verifyIdToken(sign({ aud: [clientId, "another-client"], azp: "another-client" }), provider, expected, fetcher, testCrypto))
      .rejects.toThrow(/validation/i);
    await verifyIdToken(sign({ aud: [clientId, "another-client"], azp: clientId }), provider, expected, fetcher, testCrypto);
  });

  it("rejects a mismatched authorized party even with a single audience", async () => {
    await expect(verifyIdToken(sign({ azp: "another-client" }), provider, expected, fetcher, testCrypto))
      .rejects.toThrow(/validation/i);
  });

  it("rejects malformed or future issued-at and not-before claims", async () => {
    for (const claims of [
      { iat: "not-a-number" },
      { iat: now + 300 },
      { iat: 0 },
      { nbf: "not-a-number" },
      { nbf: now + 300 }
    ]) {
      await expect(verifyIdToken(sign(claims), provider, expected, fetcher, testCrypto)).rejects.toThrow(/validation/i);
    }
  });

  it("rejects unsupported algorithms and unknown signing keys", async () => {
    await expect(verifyIdToken(sign({}, { alg: "none" }), provider, expected, fetcher, testCrypto))
      .rejects.toThrow(/unsupported signing algorithm/i);
    const unavailableKeys = async () => ({ ok: true, json: async () => ({ keys: [] }) });
    await expect(verifyIdToken(sign(), provider, expected, unavailableKeys, testCrypto))
      .rejects.toThrow(/invalid signing-key set/i);
  });

  it("fails closed when the JWKS endpoint is unavailable", async () => {
    const unavailable = async () => ({ ok: false, json: async () => ({}) });
    await expect(verifyIdToken(sign(), provider, expected, unavailable, testCrypto)).rejects.toThrow(/Unable to retrieve/i);
  });
});


describe("OIDC signing-key and header hardening", () => {
  it("rejects unsupported critical JOSE extensions", async () => {
    await expect(verifyIdToken(sign({}, { crit: ["example"] }), provider, expected, fetcher, testCrypto))
      .rejects.toThrow(/unsupported signing algorithm/i);
    await expect(verifyIdToken(sign({}, { b64: false }), provider, expected, fetcher, testCrypto))
      .rejects.toThrow(/unsupported signing algorithm/i);
  });

  it("rejects ambiguous duplicate key IDs", async () => {
    const duplicateKeys = async () => ({ ok: true, json: async () => ({ keys: [jwk, jwk] }) });
    await expect(verifyIdToken(sign(), provider, expected, duplicateKeys, testCrypto))
      .rejects.toThrow(/ambiguous signing-key set/i);
  });

  it("rejects RSA keys below 2048 bits and public JWKS entries containing private parameters", async () => {
    const { publicKey: weakPublicKey } = generateKeyPairSync("rsa", {
      modulusLength: 1024, publicExponent: 65537
    });
    const weakJwk = { ...weakPublicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256", use: "sig", key_ops: ["verify"] };
    const weakFetcher = async () => ({ ok: true, json: async () => ({ keys: [weakJwk] }) });
    await expect(verifyIdToken(sign(), provider, expected, weakFetcher, testCrypto))
      .rejects.toThrow(/invalid signing key/i);
    const privateJwkFetcher = async () => ({ ok: true, json: async () => ({ keys: [{ ...jwk, d: "private-material" }] }) });
    await expect(verifyIdToken(sign(), provider, expected, privateJwkFetcher, testCrypto))
      .rejects.toThrow(/invalid signing key/i);
  });

  it("requires a non-empty subject claim", async () => {
    await expect(verifyIdToken(sign({ sub: "" }), provider, expected, fetcher, testCrypto))
      .rejects.toThrow(/validation/i);
  });
});


describe("OIDC verifier configuration validation", () => {
  it("fails closed when issuer, client ID or nonce expectations are missing", async () => {
    await expect(verifyIdToken(sign(), provider, undefined, fetcher, testCrypto))
      .rejects.toThrow(/malformed ID token/i);
    await expect(verifyIdToken(sign(), provider, { ...expected, issuer: "" }, fetcher, testCrypto))
      .rejects.toThrow(/malformed ID token/i);
    await expect(verifyIdToken(sign(), provider, { ...expected, clientId: "" }, fetcher, testCrypto))
      .rejects.toThrow(/malformed ID token/i);
    await expect(verifyIdToken(sign(), provider, { ...expected, nonce: "" }, fetcher, testCrypto))
      .rejects.toThrow(/malformed ID token/i);
  });
});
