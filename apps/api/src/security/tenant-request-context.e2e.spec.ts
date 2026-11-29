import 'reflect-metadata';
import {
  CanActivate, Controller, ExecutionContext, Get, Injectable, Req, UseGuards,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { randomUUID } from 'node:crypto';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { TenantContextGuard } from './tenant-context.guard';
import { TenantMembershipService } from './tenant-membership.service';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

@Injectable()
class TestVerifiedIdentityGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedApiRequest>();
    const actor = request.headers['x-test-actor'];
    if (typeof actor !== 'string' || !actor.trim()) return false;
    request.user = { sub: actor, exp: Math.floor(Date.now() / 1000) + 60 };
    return true;
  }
}

@Controller()
class TenantContextProbeController {
  constructor(private readonly tenantContext: TenantRequestContext) {}

  @Get('/tenant-context-probe')
  @UseGuards(TestVerifiedIdentityGuard, TenantContextGuard)
  read(@Req() request: AuthenticatedApiRequest) {
    return {
      actorId: this.tenantContext.actorId,
      tenantId: this.tenantContext.tenantId,
      membershipId: this.tenantContext.membershipId,
      roleIds: [...this.tenantContext.roleIds],
      requestTenantId: request.tenantId,
    };
  }
}

describe('TenantRequestContext Nest HTTP request-scope isolation', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    const membershipService = {
      findActiveMembershipResult: jest.fn(async (actorId: string, tenantId: string) => {
        // Deliberately interleave requests to expose accidental shared mutable context.
        await new Promise((resolve) => setTimeout(resolve, tenantId === 'tenant-a' ? 15 : 1));
        return { ok: true, membership: { membershipId: `${actorId}:${tenantId}`, roleIds: [`role:${tenantId}`] } };
      }),
    };
    const tenantAudit = { append: jest.fn().mockResolvedValue(undefined) };
    const platformAudit = { recordTenantMembershipSelectionFailure: jest.fn().mockResolvedValue(undefined) };

    const moduleRef = await Test.createTestingModule({
      controllers: [TenantContextProbeController],
      providers: [
        TenantRequestContext,
        TenantContextGuard,
        TestVerifiedIdentityGuard,
        { provide: TenantMembershipService, useValue: membershipService },
        { provide: AuditEventService, useValue: tenantAudit },
        { provide: PlatformAuditEventService, useValue: platformAudit },
      ],
    }).compile();

    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter({ requestIdHeader: false, genReqId: () => randomUUID() }),
    );
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('keeps actor, tenant, membership, and roles isolated across overlapping HTTP requests', async () => {
    const fastify = app.getHttpAdapter().getInstance();
    const [responseA, responseB] = await Promise.all([
      fastify.inject({
        method: 'GET',
        url: '/tenant-context-probe',
        headers: { 'x-test-actor': 'actor-a', 'x-tenant-id': 'tenant-a' },
      }),
      fastify.inject({
        method: 'GET',
        url: '/tenant-context-probe',
        headers: { 'x-test-actor': 'actor-b', 'x-tenant-id': 'tenant-b' },
      }),
    ]);

    expect(responseA.statusCode).toBe(200);
    expect(responseB.statusCode).toBe(200);
    expect(responseA.json()).toEqual({
      actorId: 'actor-a',
      tenantId: 'tenant-a',
      membershipId: 'actor-a:tenant-a',
      roleIds: ['role:tenant-a'],
      requestTenantId: 'tenant-a',
    });
    expect(responseB.json()).toEqual({
      actorId: 'actor-b',
      tenantId: 'tenant-b',
      membershipId: 'actor-b:tenant-b',
      roleIds: ['role:tenant-b'],
      requestTenantId: 'tenant-b',
    });
  });
});
