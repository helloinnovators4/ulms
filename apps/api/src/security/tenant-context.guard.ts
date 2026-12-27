import { CanActivate, ExecutionContext, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { types as utilTypes } from 'node:util';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { MembershipSelectionResult, TenantMembershipService } from './tenant-membership.service';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { MembershipSelectionFailureCode } from './platform-audit-event.types';

function readOwnDataProperty(source: unknown, key: string): unknown {
  if (!source || typeof source !== 'object' || utilTypes.isProxy(source)) return undefined;
  try {
    const descriptor = Object.getOwnPropertyDescriptor(source, key);
    if (!descriptor || descriptor.enumerable !== true || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
      return undefined;
    }
    return descriptor.value;
  } catch {
    return undefined;
  }
}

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

    const actorClaim = readOwnDataProperty(request.user, 'sub');
    const actorId = typeof actorClaim === 'string' &&
      actorClaim.trim().length > 0 && actorClaim.trim().length <= 256 ? actorClaim.trim() : undefined;
    const requestedTenant = readOwnDataProperty(request.headers, 'x-tenant-id');
    const requestId = typeof request.id === 'string' && request.id.trim().length > 0 &&
      request.id.trim().length <= 128 ? request.id.trim() : undefined;

    if (!actorId || typeof requestedTenant !== 'string' || !requestedTenant.trim() || requestedTenant.trim().length > 128) {
      await this.recordMembershipFailure('REQUEST_INVALID', actorId, requestId);
      throw new UnauthorizedException('Verified identity and a single active tenant membership are required');
    }

    const tenantId = requestedTenant.trim();
    let selection: MembershipSelectionResult;
    try {
      selection = await this.memberships.findActiveMembershipResult(actorId, tenantId);
    } catch {
      await this.recordMembershipFailure('MEMBERSHIP_LOOKUP_UNAVAILABLE', actorId, requestId);
      throw new ServiceUnavailableException('Tenant membership selection is temporarily unavailable');
    }
    if (!selection.ok) {
      await this.recordMembershipFailure(selection.reasonCode, actorId, requestId);
      throw new UnauthorizedException('Verified identity and a single active tenant membership are required');
    }

    this.tenantContext.establishVerifiedMembership({
      actorId, tenantId, membershipId: selection.membership.membershipId, roleIds: selection.membership.roleIds,
    });
    try {
      await this.auditEvents.append({
        action: 'tenant.membership.selected', resourceType: 'tenant_membership',
        resourceId: selection.membership.membershipId, outcome: 'SUCCESS', requestId,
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

  private async recordMembershipFailure(reasonCode: MembershipSelectionFailureCode, verifiedActorId?: string, requestId?: string): Promise<void> {
    try {
      await this.platformAudit.recordTenantMembershipSelectionFailure(reasonCode, verifiedActorId, requestId);
    } catch {
      this.tenantContext.clear();
      throw new ServiceUnavailableException('Security audit evidence could not be persisted');
    }
  }
}
