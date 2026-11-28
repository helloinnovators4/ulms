import { CanActivate, ExecutionContext, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { TenantMembershipService } from './tenant-membership.service';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { TenantMembershipFailureCode } from './platform-audit-event.types';

@Injectable()
export class TenantContextGuard implements CanActivate {
  constructor(
    private readonly memberships: TenantMembershipService,
    private readonly tenantContext: TenantRequestContext,
    private readonly auditEvents: AuditEventService,
    private readonly platformAudit: PlatformAuditEventService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedApiRequest>();
    request.tenantId = undefined;
    request.membershipId = undefined;
    request.roleIds = undefined;
    this.tenantContext.clear();

    const actorId = request.user?.sub;
    if (typeof actorId !== 'string' || !actorId.trim() || actorId.trim().length > 256) {
      throw new UnauthorizedException('Verified identity and an active tenant membership are required');
    }

    const requestedTenant = request.headers?.['x-tenant-id'];
    if (requestedTenant === undefined) {
      await this.recordMembershipFailure(actorId, 'MISSING_TENANT_SELECTOR', request.id);
      throw new UnauthorizedException('Verified identity and an active tenant membership are required');
    }
    if (typeof requestedTenant !== 'string' || !requestedTenant.trim() || requestedTenant.trim().length > 128) {
      await this.recordMembershipFailure(actorId, 'MALFORMED_TENANT_SELECTOR', request.id);
      throw new UnauthorizedException('Verified identity and an active tenant membership are required');
    }

    const tenantId = requestedTenant.trim();
    let membership: Awaited<ReturnType<TenantMembershipService['findActiveMembership']>>;
    try {
      membership = await this.memberships.findActiveMembership(actorId, tenantId);
    } catch {
      await this.recordMembershipFailure(actorId, 'MEMBERSHIP_LOOKUP_UNAVAILABLE', request.id);
      throw new ServiceUnavailableException('Tenant membership could not be verified');
    }
    if (!membership) {
      await this.recordMembershipFailure(actorId, 'MEMBERSHIP_NOT_AVAILABLE', request.id);
      throw new UnauthorizedException('Verified identity and an active tenant membership are required');
    }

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

  private async recordMembershipFailure(
    actorId: string,
    reasonCode: TenantMembershipFailureCode,
    requestId?: string,
  ): Promise<void> {
    try {
      await this.platformAudit.recordTenantMembershipSelectionFailure(actorId, reasonCode, requestId);
    } catch {
      throw new ServiceUnavailableException('Security audit evidence could not be persisted');
    }
  }
}
