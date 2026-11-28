import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  const guard = new JwtAuthGuard();
  const secret = 'test-secret-that-is-at-least-32-bytes-long';
  const env = process.env;

  beforeEach(() => {
    process.env = {
      ...env,
      AUTH_JWT_SECRET: secret,
      AUTH_JWT_ISSUER: 'https://issuer.example.test',
      AUTH_JWT_AUDIENCE: 'ulms-api',
    };
  });

  afterAll(() => {
    process.env = env;
  });

  const makeToken = (
    claims: Record<string, unknown> = {},
    header: Record<string, unknown> = { alg: 'HS256', typ: 'JWT' },
  ) => {
    const encode = (value: unknown) =>
      Buffer.from(JSON.stringify(value)).toString('base64url');
    const head = encode(header);
    const payload = encode({
      sub: 'user-1',
      tenantId: 'tenant-1',
      iss: 'https://issuer.example.test',
      aud: 'ulms-api',
      exp: Math.floor(Date.now() / 1000) + 60,
      ...claims,
    });
    const signature = createHmac('sha256', secret)
      .update(`${head}.${payload}`)
      .digest('base64url');
    return `${head}.${payload}.${signature}`;
  };

  const makeContext = (authorization?: string) => {
    const request: { headers: { authorization?: string }; user?: unknown } = {
      headers: authorization ? { authorization } : {},
    };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext;
    return { context, request };
  };

  it('attaches claims only after verifying the signed token', () => {
    const { context, request } = makeContext(`Bearer ${makeToken()}`);
    expect(guard.canActivate(context)).toBe(true);
    expect(request.user).toMatchObject({ sub: 'user-1', tenantId: 'tenant-1' });
  });

  it('rejects missing and malformed bearer credentials', () => {
    for (const header of [undefined, 'Basic abc', 'Bearer not-a-jwt']) {
      const { context } = makeContext(header);
      expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
    }
  });

  it.each([
    { exp: Math.floor(Date.now() / 1000) - 1 },
    { iss: 'https://other.example.test' },
    { aud: 'another-api' },
    { sub: '' },
    { tenantId: '' },
    { nbf: Math.floor(Date.now() / 1000) + 120 },
  ])('rejects invalid claims: %p', (claims) => {
    const { context } = makeContext(`Bearer ${makeToken(claims)}`);
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('rejects tokens with an unsupported algorithm', () => {
    const { context } = makeContext(
      `Bearer ${makeToken({}, { alg: 'none', typ: 'JWT' })}`,
    );
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('rejects a modified signature', () => {
    const token = makeToken();
    const { context } = makeContext(`Bearer ${token.slice(0, -1)}x`);
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('fails closed when required verification settings are absent', () => {
    delete process.env.AUTH_JWT_SECRET;
    const { context } = makeContext(`Bearer ${makeToken()}`);
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });
});
