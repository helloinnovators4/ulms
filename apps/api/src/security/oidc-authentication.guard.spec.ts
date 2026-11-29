import { ExecutionContext, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { OidcJwtVerificationService } from './oidc-jwt-verification.service';
import { OidcAuthenticationGuard } from './oidc-authentication.guard';
import { PlatformAuditEventService } from './platform-audit-event.service';

describe('OidcAuthenticationGuard', () => {
  const token = 'header.payload.signature';
  const identity = { sub: 'actor-1', exp: 2_000_000_000 };
  const makeAudit = () => ({
    recordAuthenticationSuccess: jest.fn().mockResolvedValue(undefined),
    recordAuthenticationFailure: jest.fn().mockResolvedValue(undefined),
  }) as unknown as PlatformAuditEventService;
  const makeContext = (request: unknown) => ({
    switchToHttp: () => ({ getRequest: () => request }),
  }) as ExecutionContext;

  it('places only verified claims on the request', async () => {
    const verifier = { verify: jest.fn().mockResolvedValue(identity) } as unknown as OidcJwtVerificationService;
    const audit = makeAudit();
    const guard = new OidcAuthenticationGuard(verifier, audit);
    const request = { headers: { authorization: `Bearer ${token}` }, id: 'request-1' };
    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(verifier.verify).toHaveBeenCalledWith(token);
    expect(request).toHaveProperty('user', identity);
    expect(audit.recordAuthenticationSuccess).toHaveBeenCalledWith('actor-1', 'request-1');
  });

  it.each([undefined, ['Bearer one'], 'Basic abc', 'Bearer malformed'])(
    'rejects missing or malformed authorization headers: %p',
    async (authorization) => {
      const verifier = { verify: jest.fn() } as unknown as OidcJwtVerificationService;
      const audit = makeAudit();
      const guard = new OidcAuthenticationGuard(verifier, audit);
      const request = { headers: { authorization }, user: identity, tenantId: 'stale', membershipId: 'stale', roleIds: ['admin'] };
      await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
      expect(verifier.verify).not.toHaveBeenCalled();
      expect(request.user).toBeUndefined();
      expect(request.tenantId).toBeUndefined();
      expect(request.membershipId).toBeUndefined();
      expect(request.roleIds).toBeUndefined();
      expect(audit.recordAuthenticationFailure).toHaveBeenCalledWith(
        authorization === undefined ? 'MISSING_BEARER_TOKEN' : 'MALFORMED_AUTHORIZATION_HEADER', undefined,
      );
    },
  );

  it('clears any prior request identity when verification fails', async () => {
    const verifier = { verify: jest.fn().mockRejectedValue(new UnauthorizedException()) } as unknown as OidcJwtVerificationService;
    const audit = makeAudit();
    const guard = new OidcAuthenticationGuard(verifier, audit);
    const request = { headers: { authorization: `Bearer ${token}` }, user: identity };
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
    expect(request.user).toBeUndefined();
    expect(audit.recordAuthenticationFailure).toHaveBeenCalledWith('INVALID_OR_EXPIRED_TOKEN', undefined);
  });

  it('does not classify identity-provider outages as invalid credentials', async () => {
    const verifier = { verify: jest.fn().mockRejectedValue(new ServiceUnavailableException('JWKS unavailable')) } as unknown as OidcJwtVerificationService;
    const audit = makeAudit();
    const request = { headers: { authorization: `Bearer ${token}` } };
    await expect(new OidcAuthenticationGuard(verifier, audit).canActivate(makeContext(request)))
      .rejects.toThrow(ServiceUnavailableException);
    expect(audit.recordAuthenticationFailure).not.toHaveBeenCalled();
    expect(request).toHaveProperty('user', undefined);
  });

  it('does not establish identity if successful-authentication evidence cannot be persisted', async () => {
    const verifier = { verify: jest.fn().mockResolvedValue(identity) } as unknown as OidcJwtVerificationService;
    const audit = {
      recordAuthenticationSuccess: jest.fn().mockRejectedValue(new Error('database unavailable')),
      recordAuthenticationFailure: jest.fn(),
    } as unknown as PlatformAuditEventService;
    const request = { headers: { authorization: `Bearer ${token}` } };
    await expect(new OidcAuthenticationGuard(verifier, audit).canActivate(makeContext(request)))
      .rejects.toThrow(ServiceUnavailableException);
    expect(request).toHaveProperty('user', undefined);
  });

  it('fails closed when failed-authentication evidence cannot be persisted', async () => {
    const verifier = { verify: jest.fn() } as unknown as OidcJwtVerificationService;
    const audit = {
      recordAuthenticationSuccess: jest.fn(),
      recordAuthenticationFailure: jest.fn().mockRejectedValue(new Error('database unavailable')),
    } as unknown as PlatformAuditEventService;
    const request = { headers: {} };
    await expect(new OidcAuthenticationGuard(verifier, audit).canActivate(makeContext(request)))
      .rejects.toThrow(ServiceUnavailableException);
    expect(verifier.verify).not.toHaveBeenCalled();
  });
});
