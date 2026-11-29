import { CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { AuthorizationService } from './authorization.service';
import { AuthorizationResource } from './authorization.types';
import { TenantRequestContext } from './tenant-request-context';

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
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<RequiredPermission | undefined>(
      REQUIRED_PERMISSION, [context.getHandler(), context.getClass()],
    );
    if (!required || typeof required.action !== 'string' || !required.action.trim() ||
      typeof required.resourceType !== 'string' || !required.resourceType.trim()) {
      throw new ForbiddenException('No explicit authorization requirement is defined');
    }
    const request = context.switchToHttp().getRequest<AuthorizationApiRequest>();
    const resource = request.authorizationResource;
    if (!this.tenantContext.isEstablished || request.user?.sub !== this.tenantContext.actorId ||
      request.tenantId !== this.tenantContext.tenantId || request.membershipId !== this.tenantContext.membershipId ||
      !Array.isArray(request.roleIds) || resource?.type !== required.resourceType ||
      resource.tenantId !== this.tenantContext.tenantId) {
      throw new ForbiddenException('Verified tenant membership and a tenant-scoped resource are required');
    }
    const allowed = await this.authorization.isAllowed({
      action: required.action,
      subject: { actorId: this.tenantContext.actorId, membershipId: this.tenantContext.membershipId,
        roleIds: [...this.tenantContext.roleIds] },
      context: { tenantId: this.tenantContext.tenantId, requestId: request.id },
      resource,
    });
    if (!allowed) throw new ForbiddenException('The requested action is not authorized');
    return true;
  }
}
