import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { TenantMembershipService } from './tenant-membership.service';

/**
 * Treats X-Tenant-ID only as a requested tenant. Access is granted only after
 * the verified JWT subject has an active, time-valid membership in that tenant.
 */
@Injectable()
export class TenantContextGuard implements CanActivate {
  constructor(private readonly memberships: TenantMembershipService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedApiRequest>();
    request.tenantId = undefined;
    request.membershipId = undefined;
    request.roleIds = undefined;
    const actorId = request.user?.sub;
    const requestedTenant = request.headers?.['x-tenant-id'];

    if (
      typeof actorId !== 'string' ||
      actorId.trim().length === 0 ||
      typeof requestedTenant !== 'string' ||
      requestedTenant.trim().length === 0 ||
      requestedTenant.length > 128
    ) {
      throw new UnauthorizedException('Verified identity and a single requested tenant are required');
    }

    const tenantId = requestedTenant.trim();
    const membership = await this.memberships.findActiveMembership(actorId, tenantId);
    if (!membership) {
      throw new UnauthorizedException('Active membership in the requested tenant is required');
    }

    request.tenantId = tenantId;
    request.membershipId = membership.membershipId;
    request.roleIds = membership.roleIds;
    return true;
  }
}
