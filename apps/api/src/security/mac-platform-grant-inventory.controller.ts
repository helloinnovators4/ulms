import { Controller, ForbiddenException, Get, Header, Query, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from './oidc-authentication.guard';
import { PlatformAdminAuthorizationGuard, RequirePlatformAdminAction } from './platform-admin-authorization.guard';
import { PlatformAdminGrantInventoryService, PlatformGrantInventoryStatus } from './platform-admin-grant-inventory.service';
import { PlatformAdminPermission } from './platform-admin-authorization.types';
import { VerifiedPlatformStepUpIdentity } from './platform-admin-approval.service';

@ApiTags('platform-mac')
@Controller('platform/mac/grants')
@UseGuards(OidcAuthenticationGuard, PlatformAdminAuthorizationGuard)
export class MacPlatformGrantInventoryController {
  constructor(private readonly inventory: PlatformAdminGrantInventoryService) {}

  @Get()
  @Header('Cache-Control', 'no-store, private')
  @Header('Pragma', 'no-cache')
  @RequirePlatformAdminAction('platform.grant.read', 'identity', 'inventory')
  @ApiOperation({
    summary: 'Read a bounded platform administrator grant inventory',
    description: 'Requires verified OIDC identity, recent MFA step-up and an active platform grant-management permission. Every access decision is audited.',
  })
  async list(
    @Req() request: AuthenticatedApiRequest,
    @Query('actorId') actorId?: string,
    @Query('permission') permission?: string,
    @Query('status') status?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    const identity = request.user;
    if (!identity?.sub) throw new ForbiddenException('A verified platform administrator identity is required');
    const page = await this.inventory.list({
      administrator: {
        actorId: identity.sub,
        acr: typeof identity.acr === 'string' ? identity.acr : undefined,
        amr: Array.isArray(identity.amr) ? identity.amr.filter((value): value is string => typeof value === 'string') : undefined,
        auth_time: typeof identity.auth_time === 'number' ? identity.auth_time : undefined,
      } as VerifiedPlatformStepUpIdentity,
      filter: {
        ...(actorId === undefined ? {} : { actorId }),
        ...(permission === undefined ? {} : { permission: permission as PlatformAdminPermission }),
        ...(status === undefined ? {} : { status: status as PlatformGrantInventoryStatus }),
      },
      ...(cursor === undefined ? {} : { cursor }),
      ...(limit === undefined ? {} : { limit: Number(limit) }),
    });
    if (!page) throw new ForbiddenException('Platform grant inventory access is not authorized or the query is invalid');
    return page;
  }
}
