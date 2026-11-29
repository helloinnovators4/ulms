import { ExecutionContext, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { TenantMembershipService } from './tenant-membership.service';
import { TenantContextGuard } from './tenant-context.guard';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';

describe('TenantContextGuard', () => {
  const makeContext = (request: unknown) => ({
    switchToHttp: () => ({ getRequest: () => request }),
  }) as ExecutionContext;

  it('accepts requested tenant only after active membership verification', async () => {
    const memberships = {
      findActiveMembership: jest.fn().mockResolvedValue({
        membershipId: 'membership-1',
        roleIds: ['student'],
      }),
    } as unknown as TenantMembershipService;
    const tenantContext = new TenantRequestContext();
    const audit = { append: jest.fn().mockResolvedValue(undefined) } as unknown as AuditEventService;
    const guard = new TenantContextGuard(memberships, tenantContext, audit);
    const request: {
      headers: { 'x-tenant-id': string };
      user: { sub: string; tenantId: string };
      id: string;
      tenantId?: string;
      membershipId?: string;
      roleIds?: string[];
    } = {
      headers: { 'x-tenant-id': ' tenant-a ' },
      id: 'request-1',
      user: { sub: 'actor-1', tenantId: 'untrusted-claim-tenant' },
      tenantId: 'client-supplied',
    };
    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(memberships.findActiveMembership).toHaveBeenCalledWith('actor-1', 'tenant-a');
    expect(request.tenantId).toBe('tenant-a');
    expect(request.membershipId).toBe('membership-1');
    expect(request.roleIds).toEqual(['student']);
    expect(tenantContext.isEstablished).toBe(true);
    expect(tenantContext.tenantId).toBe('tenant-a');
    expect(tenantContext.actorId).toBe('actor-1');
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'tenant.membership.selected', resourceType: 'tenant_membership',
      resourceId: 'membership-1', outcome: 'SUCCESS', requestId: 'request-1',
    }));
  });

  it.each([
    {},
    { headers: { 'x-tenant-id': 'tenant-a' } },
    { headers: { 'x-tenant-id': ['tenant-a'] }, user: { sub: 'actor-1' } },
    { headers: { 'x-tenant-id': ' ' }, user: { sub: 'actor-1' } },
    { headers: { 'x-tenant-id': 'x'.repeat(129) }, user: { sub: 'actor-1' } },
  ])('rejects requests without a verified identity and single tenant: %p', async (request) => {
    const memberships = { findActiveMembership: jest.fn() } as unknown as TenantMembershipService;
    const guard = new TenantContextGuard(memberships, new TenantRequestContext(),
      { append: jest.fn() } as unknown as AuditEventService);
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
    expect(memberships.findActiveMembership).not.toHaveBeenCalled();
  });

  it('rejects a tenant when the verified actor has no active membership', async () => {
    const memberships = {
      findActiveMembership: jest.fn().mockResolvedValue(null),
    } as unknown as TenantMembershipService;
    const tenantContext = new TenantRequestContext();
    tenantContext.establishVerifiedMembership({ actorId: 'stale-actor', tenantId: 'stale', membershipId: 'stale', roleIds: ['admin'] });
    const audit = { append: jest.fn() } as unknown as AuditEventService;
    const guard = new TenantContextGuard(memberships, tenantContext, audit);
    const request = { headers: { 'x-tenant-id': 'tenant-b' }, user: { sub: 'actor-1' }, tenantId: 'stale', membershipId: 'stale', roleIds: ['admin'] };
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
    expect(request.tenantId).toBeUndefined();
    expect(request.membershipId).toBeUndefined();
    expect(request.roleIds).toBeUndefined();
    expect(tenantContext.isEstablished).toBe(false);
    expect(audit.append).not.toHaveBeenCalled();
  });

  it('clears trusted context and fails closed when membership audit persistence fails', async () => {
    const memberships = {
      findActiveMembership: jest.fn().mockResolvedValue({ membershipId: 'membership-1', roleIds: [] }),
    } as unknown as TenantMembershipService;
    const tenantContext = new TenantRequestContext();
    const audit = { append: jest.fn().mockRejectedValue(new Error('database unavailable')) } as unknown as AuditEventService;
    const guard = new TenantContextGuard(memberships, tenantContext, audit);
    const request = { headers: { 'x-tenant-id': 'tenant-a' }, user: { sub: 'actor-1' } };
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(ServiceUnavailableException);
    expect(tenantContext.isEstablished).toBe(false);
    expect(request).toHaveProperty('tenantId', undefined);
    expect(request).toHaveProperty('membershipId', undefined);
    expect(request).toHaveProperty('roleIds', undefined);
  });
});
