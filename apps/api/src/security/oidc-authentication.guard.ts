import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtPayload } from 'jsonwebtoken';
import { OidcJwtVerificationService } from './oidc-jwt-verification.service';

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
  constructor(private readonly verifier: OidcJwtVerificationService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedApiRequest>();
    request.user = undefined;
    request.tenantId = undefined;
    request.membershipId = undefined;
    request.roleIds = undefined;

    const authorization = request.headers?.authorization;
    if (typeof authorization !== 'string') {
      throw new UnauthorizedException('A bearer access token is required');
    }

    const match = /^Bearer ([A-Za-z0-9_-]+[.][A-Za-z0-9_-]+[.][A-Za-z0-9_-]+)$/i.exec(
      authorization.trim(),
    );
    if (!match) {
      throw new UnauthorizedException('Authorization must contain one bearer JWT');
    }

    request.user = await this.verifier.verify(match[1]);
    return true;
  }
}
