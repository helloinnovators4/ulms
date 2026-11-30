import { Controller, ForbiddenException, Get, Header, Query, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from './oidc-authentication.guard';
import { PlatformAdminAuthorizationGuard, RequirePlatformAdminAction } from './platform-admin-authorization.guard';
import { PlatformAuditReadService } from './platform-audit-read.service';

@Controller('platform/mac/audit')
@UseGuards(OidcAuthenticationGuard, PlatformAdminAuthorizationGuard)
export class PlatformAuditReadController {
  constructor(private readonly audit: PlatformAuditReadService) {}

  @Get('events')
  @RequirePlatformAdminAction('audit.read', 'audit', 'platform-audit-events')
  async events(
    @Req() request: AuthenticatedApiRequest,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('afterEventId') afterEventId?: string,
    @Query('limit') limit?: string,
  ) {
    const actorId = request.user?.sub;
    if (!actorId) throw new ForbiddenException('A verified platform administrator identity is required');
    return this.audit.list({ actorId, requestId: request.id, from: from ?? '', to: to ?? '',
      ...(afterEventId === undefined ? {} : { afterEventId }),
      ...(limit === undefined ? {} : { limit }) });
  }
  @Get('events/export')
  @Header('Content-Type', 'application/json; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="ulms-platform-audit-export.json"')
  @RequirePlatformAdminAction('audit.export', 'audit', 'platform-audit-events')
  async exportEvents(
    @Req() request: AuthenticatedApiRequest,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('afterEventId') afterEventId?: string,
    @Query('limit') limit?: string,
  ) {
    const actorId = request.user?.sub;
    if (!actorId) throw new ForbiddenException('A verified platform administrator identity is required');
    return this.audit.export({ actorId, requestId: request.id, from: from ?? '', to: to ?? '',
      ...(afterEventId === undefined ? {} : { afterEventId }),
      ...(limit === undefined ? {} : { limit }) });
  }

}
