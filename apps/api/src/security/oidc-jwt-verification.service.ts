import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import jwt, { GetPublicKeyOrSecret, JwtPayload } from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';

export function isJwksAvailabilityError(error: unknown): boolean {
  const errorName = typeof error === 'object' && error !== null && 'name' in error
    ? String((error as { name?: unknown }).name)
    : '';
  const message = typeof error === 'object' && error !== null && 'message' in error
    ? String((error as { message?: unknown }).message)
    : '';
  return ['JwksError', 'JwksRateLimitError', 'JwksTimeoutError'].includes(errorName) ||
    message.includes('ULMS_JWKS_UNAVAILABLE:');
}

@Injectable()
export class OidcJwtVerificationService {
  private keyClient?: ReturnType<typeof jwksClient>;

  async verify(token: string): Promise<JwtPayload & { sub: string; exp: number }> {
    const issuer = process.env.OIDC_ISSUER?.trim();
    const audience = process.env.OIDC_AUDIENCE?.trim();
    const jwksUri = process.env.OIDC_JWKS_URI?.trim();

    if (!issuer || !audience || !jwksUri) {
      throw new ServiceUnavailableException(
        'OIDC_ISSUER, OIDC_AUDIENCE, and OIDC_JWKS_URI must be configured before protected routes are used',
      );
    }

    let issuerUrl: URL;
    let jwksUrl: URL;
    try {
      issuerUrl = new URL(issuer);
      jwksUrl = new URL(jwksUri);
    } catch {
      throw new ServiceUnavailableException('OIDC issuer or JWKS URL is invalid');
    }

    const allowLocalHttp =
      process.env.NODE_ENV !== 'production' &&
      issuerUrl.hostname === 'localhost' &&
      jwksUrl.hostname === 'localhost';
    if (
      (issuerUrl.protocol !== 'https:' || jwksUrl.protocol !== 'https:') &&
      !(allowLocalHttp && issuerUrl.protocol === 'http:' && jwksUrl.protocol === 'http:')
    ) {
      throw new ServiceUnavailableException('OIDC issuer and JWKS endpoints must use HTTPS');
    }

    this.keyClient ??= jwksClient({
      jwksUri,
      cache: true,
      rateLimit: true,
      jwksRequestsPerMinute: 10,
      timeout: 5000,
    });

    const getKey: GetPublicKeyOrSecret = (header, callback) => {
      if (!header.kid) {
        callback(new Error('JWT signing key ID is missing'));
        return;
      }
      const client = this.keyClient;
      if (!client) {
        callback(new Error('JWKS client is unavailable'));
        return;
      }
      client.getSigningKey(header.kid, (error, key) => {
        if (error || !key) {
          const keyError = error ?? new Error('JWT signing key was not found');
          callback(isJwksAvailabilityError(keyError)
            ? new Error(`ULMS_JWKS_UNAVAILABLE: ${keyError.message}`)
            : keyError);
          return;
        }
        callback(null, key.getPublicKey());
      });
    };

    return new Promise((resolve, reject) => {
      jwt.verify(
        token,
        getKey,
        {
          algorithms: ['RS256', 'ES256'],
          issuer,
          audience,
          clockTolerance: 5,
        },
        (error, decoded) => {
          if (error) {
            if (isJwksAvailabilityError(error)) {
              reject(new ServiceUnavailableException('OIDC signing keys are temporarily unavailable'));
            } else {
              reject(new UnauthorizedException('Bearer token is invalid or expired'));
            }
            return;
          }
          if (typeof decoded !== 'object' || decoded === null) {
            reject(new UnauthorizedException('Bearer token is invalid or expired'));
            return;
          }
          const claims = decoded as JwtPayload;
          if (
            typeof claims.sub !== 'string' ||
            claims.sub.trim().length === 0 ||
            typeof claims.exp !== 'number' ||
            !Number.isFinite(claims.exp) ||
            (Array.isArray(claims.aud) && claims.aud.length > 1 && claims.azp !== audience)
          ) {
            reject(new UnauthorizedException('Bearer token lacks required subject or expiry claims'));
            return;
          }
          resolve({ ...claims, sub: claims.sub.trim(), exp: claims.exp });
        },
      );
    });
  }
}
