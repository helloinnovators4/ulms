import { Controller, ForbiddenException, Get, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from './oidc-authentication.guard';
import { PlatformAdminAuthorizationGuard, RequirePlatformAdminAction } from './platform-admin-authorization.guard';
import { MasterAdminDashboardService } from './master-admin-dashboard.service';

@Controller('platform/mad')
@UseGuards(OidcAuthenticationGuard, PlatformAdminAuthorizationGuard)
export class MasterAdminDashboardController {
  constructor(private readonly dashboard: MasterAdminDashboardService) {}

  @Get('overview')
  @RequirePlatformAdminAction('audit.read', 'audit', 'master-admin-dashboard')
  async overview(@Req() request: AuthenticatedApiRequest) {
    const actorId = request.user?.sub;
    if (!actorId) throw new ForbiddenException('A verified platform administrator identity is required');
    return this.dashboard.getOverview(actorId);
  }
}
