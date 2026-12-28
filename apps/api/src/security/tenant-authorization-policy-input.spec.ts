import { normalizeTenantAuthorizationPolicy } from './tenant-authorization-policy-input';

describe('normalizeTenantAuthorizationPolicy', () => {
  const valid = () => ({
    tenantId: 'tenant-a', id: 'course-read-v1', effect: 'ALLOW' as const,
    action: 'course.read', resourceType: 'course', status: 'ACTIVE' as const,
    roleIds: ['student'],
    conditions: { 'resource.attributes.visibility': { oneOf: ['tenant', 'public'] } },
    validFrom: new Date('2026-11-01T00:00:00.000Z'),
    validUntil: new Date('2027-01-01T00:00:00.000Z'),
  });

  it('returns a detached normalized immutable policy', () => {
    const source = valid();
    const result = normalizeTenantAuthorizationPolicy(source);
    expect(result).not.toBeNull();
    expect(result).not.toBe(source);
    expect(result?.validFrom).not.toBe(source.validFrom);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result?.roleIds)).toBe(true);
    expect(Object.isFrozen(result?.conditions)).toBe(true);
    const firstCondition = result?.conditions?.['resource.attributes.visibility'];
    expect(Object.isFrozen(firstCondition?.oneOf)).toBe(true);
    const exposedDate = result?.validFrom;
    exposedDate?.setUTCFullYear(2035);
    expect(result?.validFrom.toISOString()).toBe('2026-11-01T00:00:00.000Z');
    source.roleIds[0] = 'mutated';
    expect(result?.roleIds).toEqual(['student']);
  });

  it('rejects unknown fields at the policy boundary', () => {
    expect(normalizeTenantAuthorizationPolicy({ ...valid(), platformSecret: 'never-copy' })).toBeNull();
  });

  it('rejects accessors without invoking them', () => {
    let invoked = false;
    const source = valid();
    Object.defineProperty(source, 'tenantId', {
      enumerable: true, get() { invoked = true; return 'tenant-a'; },
    });
    expect(normalizeTenantAuthorizationPolicy(source)).toBeNull();
    expect(invoked).toBe(false);
  });

  it('rejects sparse, decorated, and oversized role arrays', () => {
    const sparse = new Array(3);
    sparse[0] = 'student';
    sparse[2] = 'faculty';
    expect(normalizeTenantAuthorizationPolicy({ ...valid(), roleIds: sparse })).toBeNull();
    const decorated = ['student'] as string[] & { extra?: string };
    decorated.extra = 'unexpected';
    expect(normalizeTenantAuthorizationPolicy({ ...valid(), roleIds: decorated })).toBeNull();
    expect(normalizeTenantAuthorizationPolicy({ ...valid(), roleIds: Array(101).fill('student') })).toBeNull();
  });

  it('rejects unsafe condition paths and accessor-backed conditions', () => {
    const conditions = Object.create(null) as Record<string, unknown>;
    conditions['resource.__proto__.admin'] = { equals: true };
    expect(normalizeTenantAuthorizationPolicy({ ...valid(), conditions })).toBeNull();

    let invoked = false;
    const condition = {};
    Object.defineProperty(condition, 'equals', { enumerable: true, get() { invoked = true; return true; } });
    expect(normalizeTenantAuthorizationPolicy({ ...valid(), conditions: { 'resource.flags.admin': condition } })).toBeNull();
    expect(invoked).toBe(false);
  });

  it('rejects unsupported condition properties and sparse oneOf values', () => {
    expect(normalizeTenantAuthorizationPolicy({
      ...valid(), conditions: { 'resource.flags.enabled': { equals: true, injected: 'x' } },
    })).toBeNull();
    const sparseValues = new Array(3);
    sparseValues[0] = 'yes';
    sparseValues[2] = 'no';
    expect(normalizeTenantAuthorizationPolicy({
      ...valid(), conditions: { 'resource.flags.enabled': { oneOf: sparseValues } },
    })).toBeNull();
  });

  it('rejects decorated or invalid dates', () => {
    const date = new Date('2026-11-01T00:00:00.000Z') as Date & { injected?: string };
    date.injected = 'x';
    expect(normalizeTenantAuthorizationPolicy({ ...valid(), validFrom: date })).toBeNull();
    expect(normalizeTenantAuthorizationPolicy({ ...valid(), validUntil: new Date('invalid') })).toBeNull();
  });
});
