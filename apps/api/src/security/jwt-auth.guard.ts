import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';

type JwtClaims = {
  sub: string;
  tenantId: string;
  iss: string;
  aud: string | string[];
  exp: number;
  nbf?: number;
  [claim: string]: unknown;
};

type AuthRequest = {
  headers: { authorization?: string | string[] };
  user?: JwtClaims;
};

function unauthorized(): UnauthorizedException {
  return new UnauthorizedException('A valid bearer token is required');
}

/**
 * Verifies HS256 access tokens and attaches verified claims to request.user.
 * Requires AUTH_JWT_SECRET (32+ bytes), AUTH_JWT_ISSUER and AUTH_JWT_AUDIENCE.
 * Apply explicitly to protected routes; this does not issue tokens or authenticate
 * users against an identity store.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const header = request.headers.authorization;
    if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
      throw unauthorized();
    }

    const secret = process.env.AUTH_JWT_SECRET;
    const issuer = process.env.AUTH_JWT_ISSUER;
    const audience = process.env.AUTH_JWT_AUDIENCE;
    if (!secret || Buffer.byteLength(secret, 'utf8') < 32 || !issuer || !audience) {
      throw new UnauthorizedException('JWT authentication is not configured');
    }

    try {
      const token = header.slice('Bearer '.length);
      const parts = token.split('.');
      if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
        throw unauthorized();
      }

      const [encodedHeader, encodedPayload, encodedSignature] = parts;
      const jwtHeader: unknown = JSON.parse(
        Buffer.from(encodedHeader, 'base64url').toString('utf8'),
      );
      if (
        typeof jwtHeader !== 'object' ||
        jwtHeader === null ||
        (jwtHeader as { alg?: unknown }).alg !== 'HS256' ||
        (jwtHeader as { typ?: unknown }).typ !== 'JWT'
      ) {
        throw unauthorized();
      }

      const expected = createHmac('sha256', secret)
        .update(`${encodedHeader}.${encodedPayload}`)
        .digest();
      const actual = Buffer.from(encodedSignature, 'base64url');
      if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
        throw unauthorized();
      }

      const claims: unknown = JSON.parse(
        Buffer.from(encodedPayload, 'base64url').toString('utf8'),
      );
      if (typeof claims !== 'object' || claims === null || Array.isArray(claims)) {
        throw unauthorized();
      }
      const value = claims as Partial<JwtClaims>;
      const now = Math.floor(Date.now() / 1000);
      const audienceMatches = Array.isArray(value.aud)
        ? value.aud.includes(audience)
        : value.aud === audience;

      if (
        typeof value.sub !== 'string' || value.sub.trim() === '' ||
        typeof value.tenantId !== 'string' || value.tenantId.trim() === '' ||
        value.iss !== issuer || !audienceMatches ||
        typeof value.exp !== 'number' || !Number.isFinite(value.exp) || value.exp <= now ||
        (value.nbf !== undefined &&
          (typeof value.nbf !== 'number' || !Number.isFinite(value.nbf) || value.nbf > now))
      ) {
        throw unauthorized();
      }

      request.user = value as JwtClaims;
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw unauthorized();
    }
  }
}
