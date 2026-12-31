import {
  Controller,
  Get,
  Module,
  ServiceUnavailableException,
} from '@nestjs/common';
import { MongoDatabaseService } from './database/mongo-database.service';
import { AuthorizationGuard } from './security/authorization.guard';
import { AuthorizationPolicySource, AuthorizationService } from './security/authorization.service';
import { OidcAuthenticationGuard } from './security/oidc-authentication.guard';
import { OidcJwtVerificationService } from './security/oidc-jwt-verification.service';
import { TenantContextGuard } from './security/tenant-context.guard';
import { TenantMembershipService } from './security/tenant-membership.service';
import { TenantRequestContext } from './security/tenant-request-context';
import { AuditEventService } from './security/audit-event.service';
import { PlatformAuditEventService } from './security/platform-audit-event.service';
import { PlatformAdminAuthorizationService } from './security/platform-admin-authorization.service';
import { PlatformAdminAuthorizationGuard } from './security/platform-admin-authorization.guard';
import { PlatformAdminApprovalService } from './security/platform-admin-approval.service';
import { PlatformAdminGrantService } from './security/platform-admin-grant.service';
import { PlatformAdminGrantInventoryService } from './security/platform-admin-grant-inventory.service';
import { PlatformDemoDataService } from './security/platform-demo-data.service';
import { MacDemoDataController } from './security/mac-demo-data.controller';
import { TenantDemoFixtureController } from './security/tenant-demo-fixture.controller';
import { TenantDemoFixtureService } from './security/tenant-demo-fixture.service';
import { TenantAuthorizationTargetLoader } from './security/tenant-authorization-target-loader';
import { MasterAdminDashboardController } from './security/master-admin-dashboard.controller';
import { MasterAdminDashboardService } from './security/master-admin-dashboard.service';
import { PlatformAuthorizationPolicyService } from './security/platform-authorization-policy.service';
import { MacAuthorizationPolicyController } from './security/mac-authorization-policy.controller';
import { PlatformAuditReadController } from './security/platform-audit-read.controller';
import { MacPlatformGrantInventoryController } from './security/mac-platform-grant-inventory.controller';
import { PlatformAuditReadService } from './security/platform-audit-read.service';
import { AcademicCalendarController } from './academic/academic-calendar.controller';
import { AcademicCalendarService } from './academic/academic-calendar.service';
import { GradebookController } from './academic/gradebook.controller';
import { GradebookService } from './academic/gradebook.service';
import { AdmissionsController } from './admissions/admissions.controller';
import { AdmissionsService } from './admissions/admissions.service';
import { AdmissionsOutboxWriter } from './admissions/admissions-outbox-writer';
import { NotificationsController } from './communications/notifications.controller';
import { NotificationsService } from './communications/notifications.service';
import { NotificationsOutboxWriter } from './communications/notifications-outbox-writer';
import { CommunicationPreferencesController } from './communications/communication-preferences.controller';
import { CommunicationPreferencesService } from './communications/communication-preferences.service';
import { LibraryController } from './library/library.controller';
import { LibraryService } from './library/library.service';
import { LibraryOutboxWriter } from './library/library-outbox-writer';
import { AgentController } from './ai/agent.controller';
import { AgentService } from './ai/agent.service';
import { AgentProviderGateway } from './ai/agent-provider.gateway';

@Controller('health')
export class HealthController {
  constructor(private readonly database: MongoDatabaseService) {}

  @Get()
  check() { return { status: 'ok', service: 'ulms-api' }; }

  @Get('ready')
  async readiness() {
    if (!(await this.database.checkReady())) throw new ServiceUnavailableException('ULMS database is not ready');
    return { status: 'ready', service: 'ulms-api', dependencies: { mongodb: 'ready' } };
  }
}

@Module({
  controllers: [HealthController, MacDemoDataController, MacAuthorizationPolicyController, TenantDemoFixtureController, MasterAdminDashboardController, PlatformAuditReadController, MacPlatformGrantInventoryController, AcademicCalendarController, GradebookController, AdmissionsController, NotificationsController, CommunicationPreferencesController, LibraryController, AgentController],
  providers: [
    MongoDatabaseService, OidcJwtVerificationService, OidcAuthenticationGuard, TenantMembershipService, TenantContextGuard,
    TenantRequestContext, AuditEventService, PlatformAuditEventService, PlatformAdminAuthorizationService,
    PlatformAdminAuthorizationGuard, PlatformAdminApprovalService, PlatformAdminGrantService, PlatformAdminGrantInventoryService,
    PlatformDemoDataService, TenantDemoFixtureService, TenantAuthorizationTargetLoader, MasterAdminDashboardService,
    PlatformAuthorizationPolicyService, PlatformAuditReadService, AcademicCalendarService, GradebookService, AdmissionsService,
    AdmissionsOutboxWriter, NotificationsService, NotificationsOutboxWriter, CommunicationPreferencesService,
    LibraryService, LibraryOutboxWriter, AgentService, AgentProviderGateway, AuthorizationPolicySource, AuthorizationService, AuthorizationGuard,
  ],
  exports: [
    MongoDatabaseService, OidcAuthenticationGuard, OidcJwtVerificationService, TenantMembershipService, TenantContextGuard,
    TenantRequestContext, AuditEventService, PlatformAuditEventService, PlatformAdminAuthorizationService,
    PlatformAdminAuthorizationGuard, PlatformAdminApprovalService, PlatformAdminGrantInventoryService, PlatformDemoDataService,
    TenantDemoFixtureService, TenantAuthorizationTargetLoader, MasterAdminDashboardService, PlatformAuthorizationPolicyService,
    PlatformAuditReadService, AuthorizationPolicySource, AuthorizationService, AuthorizationGuard,
  ],
})
export class AppModule {}
