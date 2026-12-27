import { AuthorizationPolicySource, AuthorizationService } from './authorization.service';
import { AuthorizationDecisionInput, AuthorizationPolicyRule } from './authorization.types';

describe('AuthorizationService', () => {
  const input: AuthorizationDecisionInput = {
    action: 'course.read',
    subject: { actorId: 'actor-1', membershipId: 'membership-1', roleIds: ['role-learner'] },
    context: { tenantId: 'tenant-a', requestId: 'request-1' },
    resource: { tenantId: 'tenant-a', type: 'course', id: 'course-1', attributes: { visibility: 'tenant', classification: 'internal' } },
  };
  const serviceWith = (rules: readonly AuthorizationPolicyRule[]) => {
    const source = { getPolicies: jest.fn().mockResolvedValue(rules) } as unknown as AuthorizationPolicySource;
    return { service: new AuthorizationService(source), source };
  };

  it('denies by default when no policy source grants access', async () => {
    await expect(new AuthorizationService(new AuthorizationPolicySource()).isAllowed(input)).resolves.toBe(false);
  });
  it('denies unknown actions, resources, and role mismatches', async () => {
    const { service } = serviceWith([{ id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course', roleIds: ['role-instructor'] }]);
    await expect(service.isAllowed({ ...input, action: 'course.delete' })).resolves.toBe(false);
    await expect(service.isAllowed({ ...input, resource: { ...input.resource, type: 'grade' } })).resolves.toBe(false);
    await expect(service.isAllowed(input)).resolves.toBe(false);
  });
  it('evaluates resource attributes for resource-level access', async () => {
    const { service } = serviceWith([{
      id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course',
      conditions: { 'resource.attributes.visibility': { equals: 'tenant' } },
    }]);
    await expect(service.isAllowed(input)).resolves.toBe(true);
  });
  it('applies explicit deny-overrides when allow and deny rules both match', async () => {
    const { service } = serviceWith([
      { id: 'allow', effect: 'ALLOW', action: 'course.read', resourceType: 'course' },
      { id: 'deny', effect: 'DENY', action: 'course.read', resourceType: 'course',
        conditions: { 'resource.attributes.classification': { equals: 'internal' } } },
    ]);
    await expect(service.isAllowed(input)).resolves.toBe(false);
  });
  it('denies cross-tenant contexts before consulting policies', async () => {
    const { service, source } = serviceWith([{ id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course' }]);
    await expect(service.isAllowed({ ...input, resource: { ...input.resource, tenantId: 'tenant-b' } })).resolves.toBe(false);
    expect(source.getPolicies).not.toHaveBeenCalled();
  });
  it('denies provider failures and prototype traversal paths', async () => {
    const failing = { getPolicies: jest.fn().mockRejectedValue(new Error('unavailable')) } as unknown as AuthorizationPolicySource;
    await expect(new AuthorizationService(failing).isAllowed(input)).resolves.toBe(false);
    const { service } = serviceWith([{
      id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course',
      conditions: { 'subject.__proto__.admin': { equals: true } },
    }]);
    await expect(service.isAllowed(input)).resolves.toBe(false);
  });
  it('distinguishes provider failures from policy denials while preserving the boolean API', async () => {
    const failing = { getPolicies: jest.fn().mockRejectedValue(new Error('unavailable')) } as unknown as AuthorizationPolicySource;
    const service = new AuthorizationService(failing);
    await expect(service.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
    await expect(service.isAllowed(input)).resolves.toBe(false);
  });

  it('classifies invalid tenant context and missing grants as denials', async () => {
    const { service } = serviceWith([]);
    await expect(service.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'DENIED' });
    await expect(service.evaluate({ ...input, resource: { ...input.resource, tenantId: 'tenant-b' } }))
      .resolves.toEqual({ allowed: false, outcome: 'DENIED' });
  });


  it('fails closed when any persisted policy rule is malformed, even beside a matching allow', async () => {
    const malformed = {
      id: 'broken-deny', effect: 'DENY', action: 'course.read', resourceType: 'course',
      conditions: { 'resource.attributes.visibility': { equals: Number.NaN } },
    } as unknown as AuthorizationPolicyRule;
    const { service } = serviceWith([
      { id: 'allow', effect: 'ALLOW', action: 'course.read', resourceType: 'course' },
      malformed,
    ]);
    await expect(service.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
  });

  it('fails closed on duplicate roles, malformed condition operators and oversized policy fields', async () => {
    const invalidRules = [
      { id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course', roleIds: ['student', 'student'] },
      { id: 'p2', effect: 'ALLOW', action: 'course.read', resourceType: 'course', conditions: { 'resource.attributes.visibility': { matches: 'tenant' } } },
      { id: 'p3', effect: 'ALLOW', action: 'course.read', resourceType: 'course', conditions: { 'resource.attributes.visibility': { oneOf: [] } } },
      { id: 'x'.repeat(129), effect: 'ALLOW', action: 'course.read', resourceType: 'course' },
    ] as unknown as AuthorizationPolicyRule[];
    for (const rule of invalidRules) {
      const { service } = serviceWith([rule]);
      await expect(service.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
    }
  });

  it('classifies malformed provider responses as evaluation failures', async () => {
    const invalid = { getPolicies: jest.fn().mockResolvedValue(null) } as unknown as AuthorizationPolicySource;
    await expect(new AuthorizationService(invalid).evaluate(input))
      .resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
  });

  it('rejects accessor-backed policy fields without invoking getters', async () => {
    let getterCalled = false;
    const accessor = { effect: 'ALLOW', action: 'course.read', resourceType: 'course' } as Record<string, unknown>;
    Object.defineProperty(accessor, 'id', { enumerable: true, get() { getterCalled = true; return 'p1'; } });
    const { service } = serviceWith([accessor as unknown as AuthorizationPolicyRule]);
    await expect(service.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
    expect(getterCalled).toBe(false);
  });

  it('fails closed on revoked proxies and hostile reflection in persisted policy documents', async () => {
    const revoked = Proxy.revocable({ id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course' }, {});
    revoked.revoke();
    const { service: revokedService } = serviceWith([revoked.proxy as unknown as AuthorizationPolicyRule]);
    await expect(revokedService.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });

    const hostile = new Proxy({ id: 'p2', effect: 'ALLOW', action: 'course.read', resourceType: 'course' }, {
      ownKeys() { throw new Error('hostile policy reflection'); },
    });
    const { service: hostileService } = serviceWith([hostile as unknown as AuthorizationPolicyRule]);
    await expect(hostileService.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
  });

  it('rejects sparse, accessor-backed and extended policy arrays', async () => {
    const sparse = new Array(1);
    const sparseRule = { id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course', roleIds: sparse };
    const { service: sparseService } = serviceWith([sparseRule as unknown as AuthorizationPolicyRule]);
    await expect(sparseService.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });

    const accessorRoles: string[] = [];
    Object.defineProperty(accessorRoles, '0', { enumerable: true, configurable: true, get() { throw new Error('must not execute'); } });
    Object.defineProperty(accessorRoles, 'length', { value: 1 });
    const accessorRule = { id: 'p2', effect: 'ALLOW', action: 'course.read', resourceType: 'course', roleIds: accessorRoles };
    const { service: accessorService } = serviceWith([accessorRule as unknown as AuthorizationPolicyRule]);
    await expect(accessorService.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });

    const extended = ['role-learner'] as string[] & { unexpected?: boolean };
    extended.unexpected = true;
    const extendedRule = { id: 'p3', effect: 'ALLOW', action: 'course.read', resourceType: 'course', roleIds: extended };
    const { service: extendedService } = serviceWith([extendedRule as unknown as AuthorizationPolicyRule]);
    await expect(extendedService.evaluate(input)).resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
  });

  it('rejects a revoked policy result array as an evaluation failure', async () => {
    const revoked = Proxy.revocable([], {});
    revoked.revoke();
    const invalid = { getPolicies: jest.fn().mockResolvedValue(revoked.proxy) } as unknown as AuthorizationPolicySource;
    await expect(new AuthorizationService(invalid).evaluate(input))
      .resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
  });


  it('denies malformed authorization inputs without invoking accessors', async () => {
    let getterCalled = false;
    const subject = { actorId: 'actor-1', membershipId: 'membership-1', roleIds: ['role-learner'] };
    Object.defineProperty(subject, 'actorId', { enumerable: true, get() { getterCalled = true; return 'actor-1'; } });
    const unsafe = { ...input, subject };
    await expect(serviceWith([{ id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course' }])
      .service.evaluate(unsafe as unknown as AuthorizationDecisionInput))
      .resolves.toEqual({ allowed: false, outcome: 'DENIED' });
    expect(getterCalled).toBe(false);
  });

  it('denies revoked and hostile authorization decision objects without throwing', async () => {
    const revoked = Proxy.revocable({ ...input }, {});
    revoked.revoke();
    await expect(serviceWith([]).service.evaluate(revoked.proxy as unknown as AuthorizationDecisionInput))
      .resolves.toEqual({ allowed: false, outcome: 'DENIED' });
    const hostile = new Proxy({ ...input }, { ownKeys() { throw new Error('hostile input reflection'); } });
    await expect(serviceWith([]).service.evaluate(hostile as unknown as AuthorizationDecisionInput))
      .resolves.toEqual({ allowed: false, outcome: 'DENIED' });
  });

});

  it('fails closed on Proxy-backed and revoked authorization records and role arrays', async () => {
    const hostileRecord = new Proxy({ ...input }, {
      getPrototypeOf() { throw new Error('prototype trap'); },
      ownKeys() { throw new Error('keys trap'); },
    });
    const { service: hostileService } = serviceWith([{ id: 'p1', effect: 'ALLOW', action: 'course.read', resourceType: 'course' }]);
    await expect(hostileService.evaluate(hostileRecord as unknown as AuthorizationDecisionInput))
      .resolves.toEqual({ allowed: false, outcome: 'FAILURE' });

    const revokedRoles = Proxy.revocable(['role-learner'], {});
    revokedRoles.revoke();
    const unsafe = { ...input, subject: { ...input.subject, roleIds: revokedRoles.proxy } };
    await expect(hostileService.evaluate(unsafe as unknown as AuthorizationDecisionInput))
      .resolves.toEqual({ allowed: false, outcome: 'FAILURE' });
  });
