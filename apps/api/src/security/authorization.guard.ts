import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { AuthorizationService } from './authorization.service';
import { AuthorizationResource } from './authorization.types';

const REQUIRED_PERMISSION = 'ulms:required-permission';
export interface RequiredPermission { action: string; resourceType: string; }

/** Apply only after a server-side tenant-scoped resource loader is in place. */
export const RequirePermission = (action: string, resourceType: string) =>
  SetMetadata(REQUIRED_PERMISSION, { action, resourceType } satisfies RequiredPermission);

export interface AuthorizationApiRequest extends AuthenticatedApiRequest {
  authorizationResource?: AuthorizationResource;
  id?: string;
}

export const CurrentAuthorizationResource = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthorizationResource | undefined =>
    context.switchToHttp().getRequest<AuthorizationApiRequest>().authorizationResource,
);

/** Opt-in guard: missing metadata, context, resource, or policy grant always denies. */
@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authorization: AuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<RequiredPermission | undefined>(
      REQUIRED_PERMISSION,
      [context.getHandler(), context.getClass()],
    );
    if (!required || typeof required.action !== 'string' || !required.action.trim() ||
      typeof required.resourceType !== 'string' || !required.resourceType.trim()) {
      throw new ForbiddenException('No explicit authorization requirement is defined');
    }
    const request = context.switchToHttp().getRequest<AuthorizationApiRequest>();
    const actorId = request.user?.sub;
    const tenantId = request.tenantId;
    const membershipId = request.membershipId;
    const roleIds = request.roleIds;
    const resource = request.authorizationResource;
    if (!actorId || !tenantId || !membershipId || !Array.isArray(roleIds) || !resource ||
      resource.type !== required.resourceType || resource.tenantId !== tenantId) {
      throw new ForbiddenException('Verified tenant membership and a tenant-scoped resource are required');
    }
    const allowed = await this.authorization.isAllowed({
      action: required.action,
      subject: { actorId, membershipId, roleIds: [...roleIds] },
      context: { tenantId, requestId: request.id },
      resource,
    });
    if (!allowed) throw new ForbiddenException('The requested action is not authorized');
    return true;
  }
}
