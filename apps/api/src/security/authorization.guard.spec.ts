import { ExecutionContext, ForbiddenException, ServiceUnavailableException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthorizationService } from './authorization.service';
import { AuthorizationGuard } from './authorization.guard';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';

describe('AuthorizationGuard', () => {
  const makeContext = (request: unknown) => ({
    getHandler: () => function handler() {},
    getClass: () => class TestController {},
    switchToHttp: () => ({ getRequest: () => request }),
  }) as unknown as ExecutionContext;
  const reflectorFor = () => ({ getAllAndOverride: jest.fn().mockReturnValue({
    action: 'course.read', resourceType: 'course',
  }) }) as unknown as Reflector;
  const auditMock = () => ({ append: jest.fn().mockResolvedValue(undefined) }) as unknown as AuditEventService;
  const establishedContext = () => {
    const context = new TenantRequestContext();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['role-1'],
    });
    return context;
  };

  it('denies routes without explicit permission metadata', async () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) } as unknown as Reflector;
    const authz = { evaluate: jest.fn() } as unknown as AuthorizationService;
    const audit = auditMock();
    await expect(new AuthorizationGuard(reflector, authz, establishedContext(), audit).canActivate(makeContext({ id: 'request-1' })))
      .rejects.toThrow(ForbiddenException);
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'authorization.requirement_missing', resourceType: 'authorization', outcome: 'DENIED',
    }));
    expect(authz.evaluate).not.toHaveBeenCalled();
  });
  it('rejects absent request context and cross-tenant resource context', async () => {
    const authz = { evaluate: jest.fn().mockResolvedValue({ allowed: true, outcome: 'SUCCESS' }) } as unknown as AuthorizationService;
    const request = {
      user: { sub: 'actor-1' }, tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['role-1'],
      authorizationResource: { tenantId: 'tenant-b', type: 'course', id: 'course-1', attributes: {} },
    };
    await expect(new AuthorizationGuard(reflectorFor(), authz, new TenantRequestContext(), auditMock()).canActivate(makeContext(request)))
      .rejects.toThrow(ForbiddenException);
    await expect(new AuthorizationGuard(reflectorFor(), authz, establishedContext(), auditMock()).canActivate(makeContext(request)))
      .rejects.toThrow(ForbiddenException);
    expect(authz.evaluate).not.toHaveBeenCalled();
  });
  it('denies a request whose copied tenant or actor differs from trusted context', async () => {
    const authz = { evaluate: jest.fn().mockResolvedValue({ allowed: true, outcome: 'SUCCESS' }) } as unknown as AuthorizationService;
    const request = {
      user: { sub: 'actor-2' }, tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['role-1'],
      authorizationResource: { tenantId: 'tenant-a', type: 'course', id: 'course-1', attributes: {} },
    };
    await expect(new AuthorizationGuard(reflectorFor(), authz, establishedContext(), auditMock()).canActivate(makeContext(request)))
      .rejects.toThrow(ForbiddenException);
    expect(authz.evaluate).not.toHaveBeenCalled();
  });
  it('delegates a valid resource decision using trusted context and denies when policy denies', async () => {
    const authz = { evaluate: jest.fn().mockResolvedValue({ allowed: false, outcome: 'DENIED' }) } as unknown as AuthorizationService;
    const audit = auditMock();
    const request = {
      user: { sub: 'actor-1' }, tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['role-1'],
      authorizationResource: { tenantId: 'tenant-a', type: 'course', id: 'course-1', attributes: { visibility: 'private' } },
    };
    await expect(new AuthorizationGuard(reflectorFor(), authz, establishedContext(), audit).canActivate(makeContext(request)))
      .rejects.toThrow(ForbiddenException);
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({ action: 'authorization.denied', outcome: 'DENIED' }));
    expect(authz.evaluate).toHaveBeenCalledWith(expect.objectContaining({
      action: 'course.read',
      subject: { actorId: 'actor-1', membershipId: 'membership-1', roleIds: ['role-1'] },
      context: expect.objectContaining({ tenantId: 'tenant-a' }),
    }));
  });

  it('records an allowed authorization decision before returning access', async () => {
    const authz = { evaluate: jest.fn().mockResolvedValue({ allowed: true, outcome: 'SUCCESS' }) } as unknown as AuthorizationService;
    const audit = auditMock();
    const request = {
      user: { sub: 'actor-1' }, tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['role-1'],
      authorizationResource: { tenantId: 'tenant-a', type: 'course', id: 'course-1', attributes: {} },
    };
    await expect(new AuthorizationGuard(reflectorFor(), authz, establishedContext(), audit).canActivate(makeContext(request)))
      .resolves.toBe(true);
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'authorization.allowed', resourceType: 'course', resourceId: 'course-1', outcome: 'SUCCESS',
    }));
  });

  it('fails closed when a decision cannot be durably audited', async () => {
    const authz = { evaluate: jest.fn().mockResolvedValue({ allowed: true, outcome: 'SUCCESS' }) } as unknown as AuthorizationService;
    const audit = { append: jest.fn().mockRejectedValue(new Error('database unavailable')) } as unknown as AuditEventService;
    const request = {
      user: { sub: 'actor-1' }, tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['role-1'],
      authorizationResource: { tenantId: 'tenant-a', type: 'course', id: 'course-1', attributes: {} },
    };
    await expect(new AuthorizationGuard(reflectorFor(), authz, establishedContext(), audit).canActivate(makeContext(request)))
      .rejects.toThrow(ServiceUnavailableException);
  });
  it('records policy-provider failures distinctly and returns service unavailable', async () => {
    const authz = { evaluate: jest.fn().mockResolvedValue({ allowed: false, outcome: 'FAILURE' }) } as unknown as AuthorizationService;
    const audit = auditMock();
    const request = {
      user: { sub: 'actor-1' }, tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['role-1'],
      authorizationResource: { tenantId: 'tenant-a', type: 'course', id: 'course-1', attributes: {} },
    };
    await expect(new AuthorizationGuard(reflectorFor(), authz, establishedContext(), audit).canActivate(makeContext(request)))
      .rejects.toThrow(ServiceUnavailableException);
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'authorization.evaluation_failed', resourceType: 'course', resourceId: 'course-1', outcome: 'FAILURE',
    }));
  });
  it('rejects hostile and revoked request role arrays before authorization evaluation', async () => {
    const authz = { evaluate: jest.fn().mockResolvedValue({ allowed: true, outcome: 'SUCCESS' }) } as unknown as AuthorizationService;
    const hostile = new Proxy(['role-1'], {
      getPrototypeOf() { throw new Error('prototype trap'); },
      ownKeys() { throw new Error('keys trap'); },
    });
    const revoked = Proxy.revocable(['role-1'], {});
    revoked.revoke();
    for (const roleIds of [hostile, revoked.proxy]) {
      const request = {
        user: { sub: 'actor-1' }, tenantId: 'tenant-a', membershipId: 'membership-1', roleIds,
        authorizationResource: { tenantId: 'tenant-a', type: 'course', id: 'course-1', attributes: {} },
      };
      await expect(new AuthorizationGuard(reflectorFor(), authz, establishedContext(), auditMock())
        .canActivate(makeContext(request))).rejects.toThrow(ForbiddenException);
    }
    expect(authz.evaluate).not.toHaveBeenCalled();
  });

});
