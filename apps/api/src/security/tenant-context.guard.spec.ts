import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { TenantContextGuard } from './tenant-context.guard';

describe('TenantContextGuard', () => {
  const guard = new TenantContextGuard();
  const makeContext = (request: unknown) => ({
    switchToHttp: () => ({ getRequest: () => request }),
  }) as ExecutionContext;

  it('copies tenant scope from verified user claims', () => {
    const request: { user: { tenantId: string }; tenantId?: string } = {
      user: { tenantId: 'tenant-123' },
    };
    expect(guard.canActivate(makeContext(request))).toBe(true);
    expect(request.tenantId).toBe('tenant-123');
  });

  it('trims whitespace around authenticated tenant identity', () => {
    const request: { user: { tenantId: string }; tenantId?: string } = {
      user: { tenantId: ' tenant-123 ' },
    };
    expect(guard.canActivate(makeContext(request))).toBe(true);
    expect(request.tenantId).toBe('tenant-123');
  });

  it('rejects missing tenant identity even if a client supplied a tenant field', () => {
    const request = { tenantId: 'client-controlled' };
    expect(() => guard.canActivate(makeContext(request))).toThrow(
      UnauthorizedException,
    );
  });

  it('rejects blank tenant claims', () => {
    const request = { user: { tenantId: '  ' } };
    expect(() => guard.canActivate(makeContext(request))).toThrow(
      UnauthorizedException,
    );
  });
});
