import { ServiceUnavailableException } from '@nestjs/common';
import { isJwksAvailabilityError, OidcJwtVerificationService } from './oidc-jwt-verification.service';

describe('OidcJwtVerificationService configuration', () => {
  const originalIssuer = process.env.OIDC_ISSUER;
  const originalAudience = process.env.OIDC_AUDIENCE;
  const originalJwksUri = process.env.OIDC_JWKS_URI;
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    if (originalIssuer === undefined) delete process.env.OIDC_ISSUER;
    else process.env.OIDC_ISSUER = originalIssuer;
    if (originalAudience === undefined) delete process.env.OIDC_AUDIENCE;
    else process.env.OIDC_AUDIENCE = originalAudience;
    if (originalJwksUri === undefined) delete process.env.OIDC_JWKS_URI;
    else process.env.OIDC_JWKS_URI = originalJwksUri;
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  });

  it('fails closed when issuer, audience, or JWKS URI is not configured', async () => {
    delete process.env.OIDC_ISSUER;
    delete process.env.OIDC_AUDIENCE;
    delete process.env.OIDC_JWKS_URI;
    await expect(new OidcJwtVerificationService().verify('header.payload.signature')).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('rejects non-HTTPS issuer and JWKS endpoints in production', async () => {
    process.env.OIDC_ISSUER = 'http://issuer.example';
    process.env.OIDC_AUDIENCE = 'ulms-api';
    process.env.OIDC_JWKS_URI = 'http://issuer.example/jwks';
    process.env.NODE_ENV = 'production';
    await expect(new OidcJwtVerificationService().verify('header.payload.signature')).rejects.toThrow(
      'OIDC issuer and JWKS endpoints must use HTTPS',
    );
  });
});


describe('JWKS availability error classification', () => {
  it.each(['JwksError', 'JwksRateLimitError', 'JwksTimeoutError'])(
    'classifies %s as an identity-provider availability failure',
    (name) => expect(isJwksAvailabilityError({ name })).toBe(true),
  );

  it.each(['JsonWebTokenError', 'TokenExpiredError', 'SigningKeyNotFoundError', 'Error'])(
    'does not classify %s as a JWKS availability failure',
    (name) => expect(isJwksAvailabilityError({ name, message: 'invalid token' })).toBe(false),
  );

  it('recognizes a JWKS outage marker preserved inside jsonwebtoken callback wrapping', () => {
    expect(isJwksAvailabilityError({
      name: 'JsonWebTokenError',
      message: 'error in secret or public key callback: ULMS_JWKS_UNAVAILABLE: request timed out',
    })).toBe(true);
  });
});
