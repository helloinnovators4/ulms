import { withTenantScope } from './tenant-scoped-filter';

describe('withTenantScope', () => {
  it('adds the authenticated tenant to a filter', () => {
    expect(withTenantScope('tenant-a', { status: 'active' })).toEqual({
      status: 'active',
      tenantId: 'tenant-a',
    });
  });

  it('normalizes whitespace around the authenticated tenant identity', () => {
    expect(withTenantScope(' tenant-a ', { status: 'active' })).toEqual({
      status: 'active',
      tenantId: 'tenant-a',
    });
  });

  it('preserves an explicitly matching tenant predicate', () => {
    expect(withTenantScope('tenant-a', { tenantId: 'tenant-a' })).toEqual({
      tenantId: 'tenant-a',
    });
  });

  it('rejects a conflicting tenant predicate', () => {
    expect(() =>
      withTenantScope('tenant-a', { tenantId: 'tenant-b' }),
    ).toThrow('Filter tenantId conflicts with authenticated tenant scope');
  });

  it.each(['', '  '])('rejects missing tenant identity (%s)', (tenantId) => {
    expect(() => withTenantScope(tenantId)).toThrow(
      'A non-empty authenticated tenantId is required',
    );
  });
});
