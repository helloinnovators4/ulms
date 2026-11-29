import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtPayload } from 'jsonwebtoken';
import { OidcJwtVerificationService } from './oidc-jwt-verification.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { AuthenticationFailureCode } from './platform-audit-event.types';

export interface VerifiedIdentity extends JwtPayload {
  sub: string;
  exp: number;
}

export interface AuthenticatedApiRequest {
  headers: Record<string, string | string[] | undefined>;
  id?: string;
  user?: VerifiedIdentity;
  tenantId?: string;
  membershipId?: string;
  roleIds?: string[];
}

/** Verifies bearer tokens before placing identity claims on the request. */
@Injectable()
export class OidcAuthenticationGuard implements CanActivate {
  constructor(
    private readonly verifier: OidcJwtVerificationService,
    private readonly platformAudit: PlatformAuditEventService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedApiRequest>();
    request.user = undefined;
    request.tenantId = undefined;
    request.membershipId = undefined;
    request.roleIds = undefined;

    const authorization = request.headers?.authorization;
    if (authorization === undefined) {
      await this.recordFailure('MISSING_BEARER_TOKEN', request.id);
      throw new UnauthorizedException('A bearer access token is required');
    }
    if (typeof authorization !== 'string') {
      await this.recordFailure('MALFORMED_AUTHORIZATION_HEADER', request.id);
      throw new UnauthorizedException('Authorization must contain one bearer JWT');
    }

    const match = /^Bearer ([A-Za-z0-9_-]+[.][A-Za-z0-9_-]+[.][A-Za-z0-9_-]+)$/i.exec(
      authorization.trim(),
    );
    if (!match) {
      await this.recordFailure('MALFORMED_AUTHORIZATION_HEADER', request.id);
      throw new UnauthorizedException('Authorization must contain one bearer JWT');
    }

    let identity: VerifiedIdentity;
    try {
      identity = await this.verifier.verify(match[1]);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        await this.recordFailure('INVALID_OR_EXPIRED_TOKEN', request.id);
      }
      throw error;
    }

    try {
      await this.platformAudit.recordAuthenticationSuccess(identity.sub, request.id);
    } catch {
      throw new ServiceUnavailableException('Authentication evidence could not be persisted');
    }
    request.user = identity;
    return true;
  }

  private async recordFailure(reasonCode: AuthenticationFailureCode, requestId?: string): Promise<void> {
    try {
      await this.platformAudit.recordAuthenticationFailure(reasonCode, requestId);
    } catch {
      throw new ServiceUnavailableException('Authentication evidence could not be persisted');
    }
  }
}
