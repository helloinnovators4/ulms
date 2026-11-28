import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { TenantMembershipService } from './tenant-membership.service';
import { TenantRequestContext } from './tenant-request-context';

@Injectable()
export class TenantContextGuard implements CanActivate {
  constructor(private readonly memberships: TenantMembershipService, private readonly tenantContext: TenantRequestContext) {}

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
    request.tenantId = this.tenantContext.tenantId;
    request.membershipId = this.tenantContext.membershipId;
    request.roleIds = [...this.tenantContext.roleIds];
    return true;
  }
}
