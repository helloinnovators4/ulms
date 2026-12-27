import { ExecutionContext, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { TenantMembershipService } from './tenant-membership.service';
import { TenantContextGuard } from './tenant-context.guard';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

describe('TenantContextGuard', () => {
  const makeContext = (request: unknown) => ({ switchToHttp: () => ({ getRequest: () => request }) }) as ExecutionContext;
  const makePlatformAudit = () => {
    const recordTenantMembershipSelectionFailure = jest.fn().mockResolvedValue(undefined);
    return { recordTenantMembershipSelectionFailure } as unknown as PlatformAuditEventService & {
      recordTenantMembershipSelectionFailure: jest.Mock;
    };
  };

  it('accepts a tenant only after active membership verification and tenant audit persistence', async () => {
    const memberships = { findActiveMembershipResult: jest.fn().mockResolvedValue({
      ok: true, membership: { membershipId: 'membership-1', roleIds: ['student'] },
    }) } as unknown as TenantMembershipService;
    const tenantContext = new TenantRequestContext();
    const audit = { append: jest.fn().mockResolvedValue(undefined) } as unknown as AuditEventService;
    const platformAudit = makePlatformAudit();
    const guard = new TenantContextGuard(memberships, tenantContext, audit, platformAudit);
    const request: { headers: { 'x-tenant-id': string }; id: string; user: { sub: string; tenantId: string };
      tenantId?: string; membershipId?: string; roleIds?: string[] } = {
      headers: { 'x-tenant-id': ' tenant-a ' }, id: 'request-1',
      user: { sub: 'actor-1', tenantId: 'untrusted-claim-tenant' }, tenantId: 'client-supplied',
    };
    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(memberships.findActiveMembershipResult).toHaveBeenCalledWith('actor-1', 'tenant-a');
    expect(request.tenantId).toBe('tenant-a');
    expect(request.membershipId).toBe('membership-1');
    expect(request.roleIds).toEqual(['student']);
    expect(tenantContext.isEstablished).toBe(true);
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'tenant.membership.selected', resourceType: 'tenant_membership',
      resourceId: 'membership-1', outcome: 'SUCCESS', requestId: 'request-1',
    }));
    expect(platformAudit.recordTenantMembershipSelectionFailure).not.toHaveBeenCalled();
  });

  it.each([
    [{}, undefined],
    [{ headers: { 'x-tenant-id': 'tenant-a' } }, undefined],
    [{ headers: { 'x-tenant-id': ['tenant-a'] }, user: { sub: 'actor-1' } }, 'actor-1'],
    [{ headers: { 'x-tenant-id': ' ' }, user: { sub: 'actor-1' } }, 'actor-1'],
    [{ headers: { 'x-tenant-id': 'x'.repeat(129) }, user: { sub: 'actor-1' } }, 'actor-1'],
  ])('records invalid selection requests without trusting supplied tenant values', async (request, actorId) => {
    const memberships = { findActiveMembershipResult: jest.fn() } as unknown as TenantMembershipService;
    const platformAudit = makePlatformAudit();
    const guard = new TenantContextGuard(memberships, new TenantRequestContext(),
      { append: jest.fn() } as unknown as AuditEventService, platformAudit);
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
    expect(memberships.findActiveMembershipResult).not.toHaveBeenCalled();
    expect(platformAudit.recordTenantMembershipSelectionFailure).toHaveBeenCalledWith('REQUEST_INVALID', actorId, undefined);
  });

  it('records missing membership with verified actor but never the requested tenant', async () => {
    const memberships = { findActiveMembershipResult: jest.fn().mockResolvedValue({
      ok: false, reasonCode: 'NO_ACTIVE_MEMBERSHIP',
    }) } as unknown as TenantMembershipService;
    const tenantContext = new TenantRequestContext();
    tenantContext.establishVerifiedMembership({ actorId: 'stale', tenantId: 'stale', membershipId: 'stale', roleIds: ['admin'] });
    const platformAudit = makePlatformAudit();
    const guard = new TenantContextGuard(memberships, tenantContext,
      { append: jest.fn() } as unknown as AuditEventService, platformAudit);
    const request = { headers: { 'x-tenant-id': 'private-tenant-name' }, user: { sub: 'actor-1' },
      tenantId: 'stale', membershipId: 'stale', roleIds: ['admin'] };
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
    expect(request.tenantId).toBeUndefined();
    expect(request.membershipId).toBeUndefined();
    expect(request.roleIds).toBeUndefined();
    expect(tenantContext.isEstablished).toBe(false);
    expect(platformAudit.recordTenantMembershipSelectionFailure).toHaveBeenCalledWith('NO_ACTIVE_MEMBERSHIP', 'actor-1', undefined);
    expect(JSON.stringify(platformAudit.recordTenantMembershipSelectionFailure.mock.calls)).not.toContain('private-tenant-name');
  });

  it('records database lookup failures and returns a generic unavailable response', async () => {
    const memberships = { findActiveMembershipResult: jest.fn().mockRejectedValue(new Error('sensitive database detail')) } as unknown as TenantMembershipService;
    const platformAudit = makePlatformAudit();
    const guard = new TenantContextGuard(memberships, new TenantRequestContext(),
      { append: jest.fn() } as unknown as AuditEventService, platformAudit);
    await expect(guard.canActivate(makeContext({
      headers: { 'x-tenant-id': 'private-tenant-name' }, user: { sub: 'actor-1' }, id: 'request-1',
    }))).rejects.toThrow(ServiceUnavailableException);
    expect(platformAudit.recordTenantMembershipSelectionFailure).toHaveBeenCalledWith(
      'MEMBERSHIP_LOOKUP_UNAVAILABLE', 'actor-1', 'request-1',
    );
    expect(JSON.stringify(platformAudit.recordTenantMembershipSelectionFailure.mock.calls)).not.toContain('private-tenant-name');
  });

  it('fails closed when membership failure evidence cannot be persisted', async () => {
    const memberships = { findActiveMembershipResult: jest.fn().mockResolvedValue({
      ok: false, reasonCode: 'NO_ACTIVE_MEMBERSHIP',
    }) } as unknown as TenantMembershipService;
    const tenantContext = new TenantRequestContext();
    const recordMembershipFailure = jest.fn().mockRejectedValue(new Error('database unavailable'));
    const platformAudit = { recordTenantMembershipSelectionFailure: recordMembershipFailure } as unknown as PlatformAuditEventService;
    const guard = new TenantContextGuard(memberships, tenantContext,
      { append: jest.fn() } as unknown as AuditEventService, platformAudit);
    await expect(guard.canActivate(makeContext({ headers: { 'x-tenant-id': 'tenant-a' }, user: { sub: 'actor-1' } })))
      .rejects.toThrow(ServiceUnavailableException);
    expect(tenantContext.isEstablished).toBe(false);
  });

  it('clears context and fails closed when successful membership evidence fails', async () => {
    const memberships = { findActiveMembershipResult: jest.fn().mockResolvedValue({
      ok: true, membership: { membershipId: 'membership-1', roleIds: [] },
    }) } as unknown as TenantMembershipService;
    const tenantContext = new TenantRequestContext();
    const audit = { append: jest.fn().mockRejectedValue(new Error('database unavailable')) } as unknown as AuditEventService;
    const guard = new TenantContextGuard(memberships, tenantContext, audit, makePlatformAudit());
    const request = { headers: { 'x-tenant-id': 'tenant-a' }, user: { sub: 'actor-1' } };
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(ServiceUnavailableException);
    expect(tenantContext.isEstablished).toBe(false);
    expect(request).toHaveProperty('tenantId', undefined);
    expect(request).toHaveProperty('membershipId', undefined);
    expect(request).toHaveProperty('roleIds', undefined);
  });
});


  it('rejects hostile and revoked principal/header proxies without executing their traps', async () => {
    let invoked = false;
    const hostileUser = new Proxy({ sub: 'actor-1' }, {
      get() { invoked = true; throw new Error('principal getter trap'); },
      getOwnPropertyDescriptor() { invoked = true; throw new Error('principal descriptor trap'); },
    });
    const revokedUser = Proxy.revocable({ sub: 'actor-1' }, {});
    revokedUser.revoke();
    const hostileHeaders = new Proxy({ 'x-tenant-id': 'tenant-a' }, {
      getOwnPropertyDescriptor() { invoked = true; throw new Error('header descriptor trap'); },
    });
    const revokedHeaders = Proxy.revocable({ 'x-tenant-id': 'tenant-a' }, {});
    revokedHeaders.revoke();
    const memberships = { findActiveMembershipResult: jest.fn() } as unknown as TenantMembershipService;
    const platformAudit = makePlatformAudit();
    const guard = new TenantContextGuard(memberships, new TenantRequestContext(),
      { append: jest.fn() } as unknown as AuditEventService, platformAudit);

    for (const request of [
      { user: hostileUser, headers: { 'x-tenant-id': 'tenant-a' } },
      { user: revokedUser.proxy, headers: { 'x-tenant-id': 'tenant-a' } },
      { user: { sub: 'actor-1' }, headers: hostileHeaders },
      { user: { sub: 'actor-1' }, headers: revokedHeaders.proxy },
    ]) {
      await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
    }
    expect(invoked).toBe(false);
    expect(memberships.findActiveMembershipResult).not.toHaveBeenCalled();
    expect(platformAudit.recordTenantMembershipSelectionFailure).toHaveBeenCalledTimes(4);
  });

  it('rejects accessor-backed principal subject claims without invoking the getter', async () => {
    let invoked = false;
    const user = {};
    Object.defineProperty(user, 'sub', {
      enumerable: true,
      get() { invoked = true; throw new Error('subject getter trap'); },
    });
    const memberships = { findActiveMembershipResult: jest.fn() } as unknown as TenantMembershipService;
    const platformAudit = makePlatformAudit();
    const guard = new TenantContextGuard(memberships, new TenantRequestContext(),
      { append: jest.fn() } as unknown as AuditEventService, platformAudit);
    await expect(guard.canActivate(makeContext({
      user, headers: { 'x-tenant-id': 'tenant-a' },
    }))).rejects.toThrow(UnauthorizedException);
    expect(invoked).toBe(false);
    expect(memberships.findActiveMembershipResult).not.toHaveBeenCalled();
  });
