import { ExecutionContext, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { TenantMembershipService } from './tenant-membership.service';
import { TenantContextGuard } from './tenant-context.guard';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

describe('TenantContextGuard', () => {
  const makeContext = (request: unknown) => ({
    switchToHttp: () => ({ getRequest: () => request }),
  }) as ExecutionContext;

  const setup = (membership: unknown = { membershipId: 'membership-1', roleIds: ['student'] }) => {
    const memberships = { findActiveMembership: jest.fn().mockResolvedValue(membership) } as unknown as TenantMembershipService;
    const tenantContext = new TenantRequestContext();
    const tenantAudit = { append: jest.fn().mockResolvedValue(undefined) } as unknown as AuditEventService;
    const platformAudit = {
      recordTenantMembershipSelectionFailure: jest.fn().mockResolvedValue(undefined),
    } as unknown as PlatformAuditEventService;
    const guard = new TenantContextGuard(memberships, tenantContext, tenantAudit, platformAudit);
    return { guard, memberships, tenantContext, tenantAudit, platformAudit };
  };

  it('accepts a tenant only after active membership verification and tenant-scoped success evidence', async () => {
    const { guard, memberships, tenantContext, tenantAudit, platformAudit } = setup();
    const request: { headers: Record<string, string | string[] | undefined>; user: { sub: string; tenantId?: string }; id?: string; tenantId?: string; membershipId?: string; roleIds?: string[] } = {
      headers: { 'x-tenant-id': ' tenant-a ' }, id: 'request-1',
      user: { sub: 'actor-1', tenantId: 'untrusted-claim-tenant' },
      tenantId: 'client-supplied',
    };
    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(memberships.findActiveMembership).toHaveBeenCalledWith('actor-1', 'tenant-a');
    expect(request.tenantId).toBe('tenant-a');
    expect(request.membershipId).toBe('membership-1');
    expect(request.roleIds).toEqual(['student']);
    expect(tenantContext.tenantId).toBe('tenant-a');
    expect(tenantAudit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'tenant.membership.selected', resourceType: 'tenant_membership',
      resourceId: 'membership-1', outcome: 'SUCCESS', requestId: 'request-1',
    }));
    expect(platformAudit.recordTenantMembershipSelectionFailure).not.toHaveBeenCalled();
  });

  it('records a missing tenant selector against the verified actor without recording a tenant identifier', async () => {
    const { guard, memberships, platformAudit, tenantContext } = setup();
    const request = { headers: {}, user: { sub: 'verified-actor' }, id: 'request-2' };
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
    expect(platformAudit.recordTenantMembershipSelectionFailure).toHaveBeenCalledWith(
      'verified-actor', 'MISSING_TENANT_SELECTOR', 'request-2',
    );
    expect(memberships.findActiveMembership).not.toHaveBeenCalled();
    expect(tenantContext.isEstablished).toBe(false);
  });

  it.each([
    ['array header', ['tenant-a']],
    ['blank header', '  '],
    ['overlong header', 't'.repeat(129)],
  ])('records malformed tenant selectors (%s) without querying membership', async (_label, value) => {
    const { guard, memberships, platformAudit } = setup();
    await expect(guard.canActivate(makeContext({
      headers: { 'x-tenant-id': value }, user: { sub: 'verified-actor' }, id: 'request-3',
    }))).rejects.toThrow(UnauthorizedException);
    expect(platformAudit.recordTenantMembershipSelectionFailure).toHaveBeenCalledWith(
      'verified-actor', 'MALFORMED_TENANT_SELECTOR', 'request-3',
    );
    expect(memberships.findActiveMembership).not.toHaveBeenCalled();
  });

  it('records absent, inactive, expired, malformed, or duplicate membership as a generic non-enumerating failure', async () => {
    const { guard, platformAudit, tenantContext } = setup(null);
    await expect(guard.canActivate(makeContext({
      headers: { 'x-tenant-id': 'tenant-a' }, user: { sub: 'verified-actor' }, id: 'request-4',
    }))).rejects.toThrow(UnauthorizedException);
    expect(platformAudit.recordTenantMembershipSelectionFailure).toHaveBeenCalledWith(
      'verified-actor', 'MEMBERSHIP_NOT_AVAILABLE', 'request-4',
    );
    expect(tenantContext.isEstablished).toBe(false);
  });

  it('records database lookup failure and returns service unavailable', async () => {
    const { guard, memberships, platformAudit, tenantContext } = setup();
    memberships.findActiveMembership = jest.fn().mockRejectedValue(new Error('database unavailable'));
    await expect(guard.canActivate(makeContext({
      headers: { 'x-tenant-id': 'tenant-a' }, user: { sub: 'verified-actor' }, id: 'request-5',
    }))).rejects.toThrow(ServiceUnavailableException);
    expect(platformAudit.recordTenantMembershipSelectionFailure).toHaveBeenCalledWith(
      'verified-actor', 'MEMBERSHIP_LOOKUP_UNAVAILABLE', 'request-5',
    );
    expect(tenantContext.isEstablished).toBe(false);
  });

  it('fails closed when platform failure evidence cannot be persisted', async () => {
    const { guard, platformAudit, tenantContext } = setup(null);
    platformAudit.recordTenantMembershipSelectionFailure = jest.fn().mockRejectedValue(new Error('audit unavailable'));
    await expect(guard.canActivate(makeContext({
      headers: { 'x-tenant-id': 'tenant-a' }, user: { sub: 'verified-actor' },
    }))).rejects.toThrow(ServiceUnavailableException);
    expect(tenantContext.isEstablished).toBe(false);
  });

  it('does not attribute a missing verified identity to an actor', async () => {
    const { guard, platformAudit, memberships } = setup();
    await expect(guard.canActivate(makeContext({ headers: { 'x-tenant-id': 'tenant-a' } })))
      .rejects.toThrow(UnauthorizedException);
    expect(platformAudit.recordTenantMembershipSelectionFailure).not.toHaveBeenCalled();
    expect(memberships.findActiveMembership).not.toHaveBeenCalled();
  });

  it('clears request and trusted context when successful tenant audit persistence fails', async () => {
    const { guard, tenantAudit, tenantContext } = setup();
    tenantAudit.append = jest.fn().mockRejectedValue(new Error('audit unavailable'));
    const request = { headers: { 'x-tenant-id': 'tenant-a' }, user: { sub: 'actor-1' } };
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(ServiceUnavailableException);
    expect(tenantContext.isEstablished).toBe(false);
    expect(request).toMatchObject({ tenantId: undefined, membershipId: undefined, roleIds: undefined });
  });
});
