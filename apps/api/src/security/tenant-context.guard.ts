import { CanActivate, ExecutionContext, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { TenantMembershipService } from './tenant-membership.service';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';

@Injectable()
export class TenantContextGuard implements CanActivate {
  constructor(
    private readonly memberships: TenantMembershipService,
    private readonly tenantContext: TenantRequestContext,
    private readonly auditEvents: AuditEventService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedApiRequest>();
    request.tenantId = undefined;
    request.membershipId = undefined;
    request.roleIds = undefined;
    this.tenantContext.clear();
    const actorId = request.user?.sub;
    const requestedTenant = request.headers?.['x-tenant-id'];
    if (typeof actorId !== 'string' || !actorId.trim() ||
      typeof requestedTenant !== 'string' || !requestedTenant.trim() || requestedTenant.length > 128) {
      throw new UnauthorizedException('Verified identity and a single requested tenant are required');
    }
    const tenantId = requestedTenant.trim();
    const membership = await this.memberships.findActiveMembership(actorId, tenantId);
    if (!membership) throw new UnauthorizedException('Active membership in the requested tenant is required');
    this.tenantContext.establishVerifiedMembership({
      actorId, tenantId, membershipId: membership.membershipId, roleIds: membership.roleIds,
    });
    try {
      await this.auditEvents.append({
        action: 'tenant.membership.selected',
        resourceType: 'tenant_membership',
        resourceId: membership.membershipId,
        outcome: 'SUCCESS',
        requestId: request.id,
      });
    } catch {
      this.tenantContext.clear();
      throw new ServiceUnavailableException('Security audit evidence could not be persisted');
    }
    request.tenantId = this.tenantContext.tenantId;
    request.membershipId = this.tenantContext.membershipId;
    request.roleIds = [...this.tenantContext.roleIds];
    return true;
  }
}
