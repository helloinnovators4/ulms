import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlatformAdminAuthorizationGuard } from './platform-admin-authorization.guard';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

describe('PlatformAdminAuthorizationGuard', () => {
  const contextFor = (request: unknown) => ({
    getHandler: () => function handler() {},
    getClass: () => class TestController {},
    switchToHttp: () => ({ getRequest: () => request }),
  }) as unknown as ExecutionContext;
  const reflectorFor = () => ({ getAllAndOverride: jest.fn().mockReturnValue({
    operation: 'tenant.suspend', targetType: 'tenant',
  }) }) as unknown as Reflector;
  const identity = { sub: 'admin-1', exp: 9999999999, acr: 'urn:ulms:mfa', amr: ['mfa'], auth_time: Math.floor(Date.now() / 1000) };
  const request = () => ({
    id: 'request-1', user: { ...identity, amr: [...identity.amr] }, platformAdminTarget: { id: 'tenant-1', type: 'tenant' },
    headers: { 'x-platform-approval-id': 'approval-1' },
  });

  afterEach(() => {
    delete process.env.OIDC_PLATFORM_ADMIN_ACR;
    delete process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS;
  });

  it('requires an explicit action and trusted verified identity', async () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) } as unknown as Reflector;
    const authorization = { authorize: jest.fn() } as unknown as PlatformAdminAuthorizationService;
    const audit = { recordPlatformAdminAction: jest.fn() } as unknown as PlatformAuditEventService;
    await expect(new PlatformAdminAuthorizationGuard(reflector, authorization, audit)
      .canActivate(contextFor(request()))).rejects.toThrow(ForbiddenException);
    expect(authorization.authorize).not.toHaveBeenCalled();
  });

  it('requires configured, recent MFA claims from the verified OIDC identity', async () => {
    process.env.OIDC_PLATFORM_ADMIN_ACR = 'urn:ulms:mfa';
    process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS = '300';
    const authorization = { authorize: jest.fn().mockResolvedValue(true) } as unknown as PlatformAdminAuthorizationService;
    const audit = { recordPlatformAdminAction: jest.fn().mockResolvedValue(undefined) } as unknown as PlatformAuditEventService;
    const req = request();
    (req.user as typeof identity).amr = ['pwd'];
    await expect(new PlatformAdminAuthorizationGuard(reflectorFor(), authorization, audit)
      .canActivate(contextFor(req))).rejects.toThrow(ForbiddenException);
    expect(authorization.authorize).not.toHaveBeenCalled();
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'FAILURE' }));
  });

  it('requires the permission grant and target-bound approval after MFA', async () => {
    process.env.OIDC_PLATFORM_ADMIN_ACR = 'urn:ulms:mfa';
    process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS = '300';
    const authorization = { authorize: jest.fn().mockResolvedValue(true) } as unknown as PlatformAdminAuthorizationService;
    const audit = { recordPlatformAdminAction: jest.fn() } as unknown as PlatformAuditEventService;
    await expect(new PlatformAdminAuthorizationGuard(reflectorFor(), authorization, audit)
      .canActivate(contextFor(request()))).resolves.toBe(true);
    expect(authorization.authorize).toHaveBeenCalledWith(expect.objectContaining({
      actorId: 'admin-1', operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1', approvalId: 'approval-1',
    }));
    expect(audit.recordPlatformAdminAction).not.toHaveBeenCalled();
  });

  it('fails closed if denied-action audit persistence fails', async () => {
    process.env.OIDC_PLATFORM_ADMIN_ACR = 'urn:ulms:mfa';
    process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS = '300';
    const authorization = { authorize: jest.fn().mockResolvedValue(false) } as unknown as PlatformAdminAuthorizationService;
    const audit = { recordPlatformAdminAction: jest.fn().mockRejectedValue(new Error('unavailable')) } as unknown as PlatformAuditEventService;
    await expect(new PlatformAdminAuthorizationGuard(reflectorFor(), authorization, audit)
      .canActivate(contextFor(request()))).rejects.toThrow('Platform authorization audit evidence could not be persisted');
  });
});
