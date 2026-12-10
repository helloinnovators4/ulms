import { TenantRequestContext } from './tenant-request-context';

describe('TenantRequestContext', () => {
  it('cannot provide tenant scope before verified membership is established', () => {
    const context = new TenantRequestContext();
    expect(context.isEstablished).toBe(false);
    expect(() => context.requireTenantId()).toThrow('Verified tenant request context is not established');
  });
  it('keeps verified membership state out of runtime-visible object properties', () => {
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'],
    });

    expect(Object.keys(context)).toEqual([]);
    expect(Object.getOwnPropertyNames(context)).toEqual([]);
    expect('verified' in context).toBe(false);
    expect('verified' in context).toBe(false);
  });

  it('ignores a forged runtime property named verified', () => {
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'],
    });

    Reflect.set(context, 'verified', {
      actorId: 'attacker', tenantId: 'tenant-b', membershipId: 'forged', roleIds: ['admin'],
    });

    expect(context.actorId).toBe('actor-1');
    expect(context.tenantId).toBe('tenant-a');
    expect(context.membershipId).toBe('membership-1');
    expect(context.roleIds).toEqual(['student']);
  });

  it('stores an immutable, normalized membership context', () => {
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: ' actor-1 ', tenantId: ' tenant-a ', membershipId: ' membership-1 ',
      roleIds: ['learner', 'learner', 'instructor'],
    });
    expect(context.isEstablished).toBe(true);
    expect(context.actorId).toBe('actor-1');
    expect(context.tenantId).toBe('tenant-a');
    expect(context.membershipId).toBe('membership-1');
    expect(context.roleIds).toEqual(['learner', 'instructor']);
    expect(() => context.establishVerifiedMembership({
      actorId: 'actor-2', tenantId: 'tenant-b', membershipId: 'm2', roleIds: [],
    })).toThrow('Tenant request context is already established');
  });
  it('rejects malformed context and clears stale request state', () => {
    const context = new TenantRequestContext();
    expect(() => context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: ' ', membershipId: 'm1', roleIds: [],
    })).toThrow('A valid verified membership is required to establish tenant context');
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: ['admin'],
    });
    context.clear();
    expect(context.isEstablished).toBe(false);
    expect(() => context.tenantId).toThrow('Verified tenant request context is not established');
  });
});
