import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { AuthorizationService } from './authorization.service';
import { AuthorizationResource } from './authorization.types';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';

const REQUIRED_PERMISSION = 'ulms:required-permission';
export interface RequiredPermission { action: string; resourceType: string; }
export const RequirePermission = (action: string, resourceType: string) =>
  SetMetadata(REQUIRED_PERMISSION, { action, resourceType } satisfies RequiredPermission);
export interface AuthorizationApiRequest extends AuthenticatedApiRequest { authorizationResource?: AuthorizationResource; id?: string; }
export const CurrentAuthorizationResource = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthorizationResource | undefined =>
    context.switchToHttp().getRequest<AuthorizationApiRequest>().authorizationResource,
);

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authorization: AuthorizationService,
    private readonly tenantContext: TenantRequestContext,
    private readonly auditEvents: AuditEventService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<RequiredPermission | undefined>(
      REQUIRED_PERMISSION, [context.getHandler(), context.getClass()],
    );
    const request = context.switchToHttp().getRequest<AuthorizationApiRequest>();
    if (!required || typeof required.action !== 'string' || !required.action.trim() ||
      typeof required.resourceType !== 'string' || !required.resourceType.trim()) {
      if (this.tenantContext.isEstablished) {
        await this.record({
          action: 'authorization.requirement_missing',
          resourceType: 'authorization',
          outcome: 'DENIED',
          requestId: request.id,
        });
      }
      throw new ForbiddenException('No explicit authorization requirement is defined');
    }

    const resource = request.authorizationResource;
    const contextMatches = this.tenantContext.isEstablished &&
      request.user?.sub === this.tenantContext.actorId &&
      request.tenantId === this.tenantContext.tenantId &&
      request.membershipId === this.tenantContext.membershipId &&
      Array.isArray(request.roleIds);
    const trustedTenantId = contextMatches ? this.tenantContext.tenantId : undefined;
    const resourceMatches = !!resource && resource.type === required.resourceType &&
      resource.tenantId === trustedTenantId &&
      typeof resource.id === 'string' && !!resource.id.trim();

    if (!contextMatches || !resource || !resourceMatches) {
      if (this.tenantContext.isEstablished) {
        await this.record({
          action: 'authorization.context_mismatch',
          resourceType: 'authorization',
          outcome: 'DENIED',
          requestId: request.id,
        });
      }
      throw new ForbiddenException('Verified tenant membership and a tenant-scoped resource are required');
    }

    const decision = await this.authorization.evaluate({
      action: required.action,
      subject: { actorId: this.tenantContext.actorId, membershipId: this.tenantContext.membershipId,
        roleIds: [...this.tenantContext.roleIds] },
      context: { tenantId: this.tenantContext.tenantId, requestId: request.id },
      resource,
    });

    await this.record({
      action: decision.outcome === 'FAILURE' ? 'authorization.evaluation_failed'
        : decision.allowed ? 'authorization.allowed' : 'authorization.denied',
      resourceType: required.resourceType,
      resourceId: resource.id,
      outcome: decision.outcome,
      requestId: request.id,
    });
    if (decision.outcome === 'FAILURE') {
      throw new ServiceUnavailableException('Authorization decision could not be completed');
    }
    if (!decision.allowed) throw new ForbiddenException('The requested action is not authorized');
    return true;
  }

  private async record(input: {
    action: string; resourceType: string; resourceId?: string;
    outcome: 'SUCCESS' | 'DENIED' | 'FAILURE'; requestId?: string;
  }): Promise<void> {
    try {
      await this.auditEvents.append(input);
    } catch {
      throw new ServiceUnavailableException('Security audit evidence could not be persisted');
    }
  }
}
