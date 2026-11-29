import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { OidcJwtVerificationService } from './oidc-jwt-verification.service';
import { OidcAuthenticationGuard } from './oidc-authentication.guard';

describe('OidcAuthenticationGuard', () => {
  const token = 'header.payload.signature';
  const identity = { sub: 'actor-1', exp: 2_000_000_000 };
  const makeContext = (request: unknown) => ({
    switchToHttp: () => ({ getRequest: () => request }),
  }) as ExecutionContext;

  it('places only verified claims on the request', async () => {
    const verifier = { verify: jest.fn().mockResolvedValue(identity) } as unknown as OidcJwtVerificationService;
    const guard = new OidcAuthenticationGuard(verifier);
    const request = { headers: { authorization: `Bearer ${token}` } };
    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(verifier.verify).toHaveBeenCalledWith(token);
    expect(request).toHaveProperty('user', identity);
  });

  it.each([undefined, ['Bearer one'], 'Basic abc', 'Bearer malformed'])(
    'rejects missing or malformed authorization headers: %p',
    async (authorization) => {
      const verifier = { verify: jest.fn() } as unknown as OidcJwtVerificationService;
      const guard = new OidcAuthenticationGuard(verifier);
      const request = { headers: { authorization }, user: identity, tenantId: 'stale', membershipId: 'stale', roleIds: ['admin'] };
      await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
      expect(verifier.verify).not.toHaveBeenCalled();
      expect(request.user).toBeUndefined();
      expect(request.tenantId).toBeUndefined();
      expect(request.membershipId).toBeUndefined();
      expect(request.roleIds).toBeUndefined();
    },
  );

  it('clears any prior request identity when verification fails', async () => {
    const verifier = { verify: jest.fn().mockRejectedValue(new UnauthorizedException()) } as unknown as OidcJwtVerificationService;
    const guard = new OidcAuthenticationGuard(verifier);
    const request = { headers: { authorization: `Bearer ${token}` }, user: identity };
    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(UnauthorizedException);
    expect(request.user).toBeUndefined();
  });
});
