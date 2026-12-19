// @vitest-environment node
import { createSign, generateKeyPairSync, webcrypto } from 'node:crypto';

import { describe, expect, it } from 'vitest';
import { verifyIdToken } from './oidc-id-token.mjs';

const testCrypto = {
  subtle: {
    importKey: (
      format: KeyFormat,
      keyData: JsonWebKey | BufferSource,
      algorithm: AlgorithmIdentifier | RsaHashedImportParams | EcKeyImportParams | HmacImportParams | AesKeyAlgorithm,
      extractable: boolean,
      keyUsages: KeyUsage[]
    ) => {
      if (format !== 'jwk') throw new Error('OIDC test adapter only imports JWK keys');
      return webcrypto.subtle.importKey('jwk', keyData as JsonWebKey, algorithm, extractable, keyUsages);
    },
    verify: (algorithm: AlgorithmIdentifier | RsaPssParams | EcdsaParams, key: CryptoKey, signature: BufferSource, data: BufferSource) =>
      webcrypto.subtle.verify(algorithm, key, Buffer.from(new Uint8Array(signature as ArrayBuffer)), Buffer.from(new Uint8Array(data as Uint8Array)))
  }
} as unknown as Crypto;

const issuer = 'https://identity.example.test';
const clientId = 'ulms-web';
const nonce = 'nonce-value-for-this-authorization-transaction';
const now = Math.floor(Date.now() / 1000);
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048, publicExponent: 65537 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test-key', alg: 'RS256', use: 'sig', key_ops: ['verify'] };
const fetcher = async () => ({ ok: true, json: async () => ({ keys: [jwk] }) });
const provider = { jwks_uri: 'https://identity.example.test/.well-known/jwks.json' };
const expected = { issuer, clientId, nonce };

function sign(claimOverrides = {}, headerOverrides = {}) {
  const header = { alg: 'RS256', typ: 'JWT', kid: 'test-key', ...headerOverrides };
  const claims = { iss: issuer, aud: clientId, sub: 'subject-123', exp: now + 300, iat: now, nonce, ...claimOverrides };
  const encoded = Buffer.from(JSON.stringify(header)).toString('base64url') + '.' +
    Buffer.from(JSON.stringify(claims)).toString('base64url');
  const signer = createSign('RSA-SHA256');
  signer.update(encoded);
  signer.end();
  return encoded + '.' + signer.sign(privateKey).toString('base64url');
}

describe('strict OIDC ID-token verification', () => {
  it('accepts a signed token with matching issuer, audience, time and nonce', async () => {
    await expect(verifyIdToken(sign(), provider, expected, fetcher, testCrypto)).resolves.toBeUndefined();
  });

  it('rejects tampered signatures and wrong issuer, audience, nonce or expiry', async () => {
    const token = sign();
    const parts = token.split('.');
    const changed = (parts[2][0] === 'A' ? 'B' : 'A') + parts[2].slice(1);
    await expect(verifyIdToken([...parts.slice(0, 2), changed].join('.'), provider, expected, fetcher, testCrypto)).rejects.toThrow(/signature|validation/i);
    for (const claims of [{ iss: 'https://attacker.example' }, { aud: 'another-client' }, { nonce: 'another' }, { exp: now - 1 }, { iat: now + 300 }, { iat: 0 }, { nbf: 'not-a-number' }, { nbf: now + 300 }]) {
      await expect(verifyIdToken(sign(claims), provider, expected, fetcher, testCrypto)).rejects.toThrow(/validation/i);
    }
  });

  it('requires matching authorized party for multiple audiences and whenever azp is present', async () => {
    await expect(verifyIdToken(sign({ aud: [clientId, 'another-client'] }), provider, expected, fetcher, testCrypto)).rejects.toThrow(/validation/i);
    await expect(verifyIdToken(sign({ aud: clientId, azp: 'another-client' }), provider, expected, fetcher, testCrypto)).rejects.toThrow(/validation/i);
    await expect(verifyIdToken(sign({ aud: [clientId, 'another-client'], azp: clientId }), provider, expected, fetcher, testCrypto)).resolves.toBeUndefined();
  });

  it('rejects unsupported algorithms, unknown or invalid key sets, and unavailable JWKS', async () => {
    await expect(verifyIdToken(sign({}, { alg: 'none' }), provider, expected, fetcher, testCrypto)).rejects.toThrow(/unsupported signing algorithm/i);
    await expect(verifyIdToken(sign(), provider, expected, async () => ({ ok: true, json: async () => ({ keys: [] }) }), testCrypto)).rejects.toThrow(/invalid signing-key set/i);
    await expect(verifyIdToken(sign(), provider, expected, async () => ({ ok: false, json: async () => ({}) }), testCrypto)).rejects.toThrow(/Unable to retrieve/i);
  });
});
