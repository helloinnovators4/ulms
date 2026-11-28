import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

/** Minimal request shape populated only by a verified authentication strategy. */
export interface AuthenticatedTenantRequest {
  user?: { tenantId?: unknown };
  tenantId?: string;
}

/**
 * Copies tenant scope from verified identity claims into the request.
 * Deliberately ignores client-controlled headers, query params, and body fields.
 * Register on tenant-protected routes only after authentication is configured.
 */
@Injectable()
export class TenantContextGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedTenantRequest>();
    const tenantId = request.user?.tenantId;

    if (typeof tenantId !== 'string' || tenantId.trim().length === 0) {
      throw new UnauthorizedException('Authenticated tenant context is required');
    }

    request.tenantId = tenantId.trim();
    return true;
  }
}
