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
      roleIds: ['learner', 'instructor'],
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

  it('detaches role identifiers from caller-owned arrays', () => {
    const context = new TenantRequestContext();
    const roles = ['student'];
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: roles,
    });
    roles[0] = 'platform-admin';
    expect(context.roleIds).toEqual(['student']);
  });

  it('normalizes duplicate roles and rejects sparse, oversized and accessor-backed role arrays', () => {
    const normalized = new TenantRequestContext();
    normalized.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: ['student', 'student'],
    });
    expect(normalized.roleIds).toEqual(['student']);
    const context = new TenantRequestContext();
    const sparse = new Array(1);
    expect(() => context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: sparse,
    })).toThrow(/valid verified membership/i);

    const accessor: string[] = [];
    Object.defineProperty(accessor, '0', {
      enumerable: true,
      get() { throw new Error('getter must not execute'); },
    });
    Object.defineProperty(accessor, 'length', { value: 1 });
    expect(() => context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: accessor,
    })).toThrow(/valid verified membership/i);

    expect(() => context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: new Array(101).fill('role'),
    })).toThrow(/valid verified membership/i);
  });

  it('rejects inherited, unknown, symbol and accessor-backed membership fields', () => {
    const context = new TenantRequestContext();
    const valid = { actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: [] };
    expect(() => context.establishVerifiedMembership(Object.assign(Object.create({ extra: true }), valid))).toThrow(/valid verified membership/i);
    expect(() => context.establishVerifiedMembership({ ...valid, extra: true } as never)).toThrow(/valid verified membership/i);
    expect(() => context.establishVerifiedMembership({ ...valid, [Symbol('extra')]: true } as never)).toThrow(/valid verified membership/i);

    let invoked = false;
    const accessor = { ...valid };
    Object.defineProperty(accessor, 'tenantId', {
      enumerable: true,
      get() { invoked = true; return 'tenant-a'; },
    });
    expect(() => context.establishVerifiedMembership(accessor)).toThrow(/valid verified membership/i);
    expect(invoked).toBe(false);
  });

  it('rejects non-enumerable membership fields and extended role arrays', () => {
    const valid = { actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: [] };
    const hidden = { ...valid };
    Object.defineProperty(hidden, 'hidden', { value: true, enumerable: false });
    expect(() => new TenantRequestContext().establishVerifiedMembership(hidden as never))
      .toThrow(/valid verified membership/i);

    const extended = ['student'] as string[] & { metadata?: string };
    extended.metadata = 'unexpected';
    expect(() => new TenantRequestContext().establishVerifiedMembership({
      ...valid, roleIds: extended,
    })).toThrow(/valid verified membership/i);
  });

  it('fails closed on hostile and revoked proxies', () => {
    const context = new TenantRequestContext();
    const valid = { actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: [] };
    const hostile = new Proxy(valid, { ownKeys() { throw new Error('hostile reflection'); } });
    expect(() => context.establishVerifiedMembership(hostile)).toThrow(/valid verified membership/i);

    const revoked = Proxy.revocable(valid, {});
    revoked.revoke();
    expect(() => context.establishVerifiedMembership(revoked.proxy)).toThrow(/valid verified membership/i);

    const hostileRoles = new Proxy(['student'], { getPrototypeOf() { throw new Error('hostile prototype'); } });
    expect(() => context.establishVerifiedMembership({ ...valid, roleIds: hostileRoles })).toThrow(/valid verified membership/i);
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


  it('rejects hostile and revoked Proxy membership envelopes and role arrays before reflection', () => {
    const valid = { actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'm1', roleIds: ['student'] };
    const hostileInput = new Proxy(valid, {
      getPrototypeOf() { throw new Error('prototype trap'); },
      ownKeys() { throw new Error('keys trap'); },
    });
    const revokedInput = Proxy.revocable(valid, {});
    revokedInput.revoke();
    expect(() => new TenantRequestContext().establishVerifiedMembership(hostileInput)).toThrow(/valid verified membership/i);
    expect(() => new TenantRequestContext().establishVerifiedMembership(revokedInput.proxy)).toThrow(/valid verified membership/i);

    const hostileRoles = new Proxy(['student'], {
      getPrototypeOf() { throw new Error('role prototype trap'); },
      ownKeys() { throw new Error('role keys trap'); },
    });
    const revokedRoles = Proxy.revocable(['student'], {});
    revokedRoles.revoke();
    for (const roleIds of [hostileRoles, revokedRoles.proxy]) {
      expect(() => new TenantRequestContext().establishVerifiedMembership({ ...valid, roleIds }))
        .toThrow(/valid verified membership/i);
    }
  });
