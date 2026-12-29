import { normalizePlatformConfigRecord } from './platform-config-registry-policy';

describe('MAC platform configuration registry policy', () => {
  const valid = () => ({
    key: 'platform.session.timeout',
    scope: 'platform' as const,
    value: { enabled: true, retry: 3, regions: ['eu-west', 'eu-central'] },
    version: 1,
  });

  it('normalizes and deeply freezes bounded JSON-compatible configuration', () => {
    const result = normalizePlatformConfigRecord(valid());
    expect(result.key).toBe('platform.session.timeout');
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.value)).toBe(true);
    expect(Object.isFrozen((result.value as { regions: readonly string[] }).regions)).toBe(true);
  });

  it('rejects proxy-backed records and nested values before trusting descriptors', () => {
    const record = new Proxy(valid(), {
      getOwnPropertyDescriptor(target, key) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, key);
        if (key === 'scope' && descriptor) return { ...descriptor, value: 'platform' };
        return descriptor;
      },
    });
    expect(() => normalizePlatformConfigRecord(record)).toThrow(/plain object/i);

    const nested = new Proxy({ enabled: true }, {
      getOwnPropertyDescriptor(target, key) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, key);
        if (key === 'enabled' && descriptor) return { ...descriptor, value: false };
        return descriptor;
      },
    });
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: nested })).toThrow(/plain JSON-compatible/i);

    const values = new Proxy([1, 2], {
      getOwnPropertyDescriptor(target, key) {
        const descriptor = Reflect.getOwnPropertyDescriptor(target, key);
        if (key === '0' && descriptor) return { ...descriptor, value: 999 };
        return descriptor;
      },
    });
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: values })).toThrow(/plain data arrays/i);
  });

  it('rejects accessor-backed values without executing getters', () => {
    let getterCalls = 0;
    const nested = Object.defineProperty({}, 'enabled', {
      enumerable: true,
      get() { getterCalls += 1; throw new Error('getter executed'); },
    });
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: nested })).toThrow(/plain JSON-compatible/i);
    expect(getterCalls).toBe(0);
  });

  it('rejects secret-bearing and prototype-sensitive configuration keys', () => {
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: { apiToken: 'do-not-store' } })).toThrow(/secret manager/i);
    const dangerous = JSON.parse('{"__proto__":{"polluted":true}}');
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: dangerous })).toThrow(/forbidden object key/i);
  });

  it('rejects sparse arrays, non-finite numbers, invalid versions and unsupported scopes', () => {
    const sparse = new Array(2);
    sparse[1] = 'present';
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: sparse })).toThrow(/dense own data arrays/i);
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: Number.NaN })).toThrow(/finite/i);
    expect(() => normalizePlatformConfigRecord({ ...valid(), version: 0 })).toThrow(/positive safe integer/i);
    expect(() => normalizePlatformConfigRecord({ ...valid(), scope: 'global' as never })).toThrow(/scope/i);
  });

  it('enforces nesting and node budgets', () => {
    let nested: unknown = true;
    for (let index = 0; index < 18; index += 1) nested = { child: nested };
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: nested })).toThrow(/nesting depth/i);
    expect(() => normalizePlatformConfigRecord({ ...valid(), value: Array.from({ length: 2001 }, () => 1) })).toThrow(/node count/i);
  });

  it('rejects configuration revisions outside the persisted BSON int32 range', () => {
    expect(normalizePlatformConfigRecord({ ...valid(), version: 2_147_483_647 }).version).toBe(2_147_483_647);
    expect(() => normalizePlatformConfigRecord({ ...valid(), version: 2_147_483_648 })).toThrow(/positive safe integer/i);
  });
});
