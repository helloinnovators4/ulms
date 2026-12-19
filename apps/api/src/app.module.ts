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
import { GradebookController } from './academic/gradebook.controller';
import { GradebookService } from './academic/gradebook.service';
import { AdmissionsController } from './admissions/admissions.controller';
import { AdmissionsService } from './admissions/admissions.service';
import { AdmissionsOutboxWriter } from './admissions/admissions-outbox-writer';
import { MongoService } from './database/mongo.service';
import { TenantContextService } from './tenancy/tenant-context.service';
import { TenantMongoCollectionFactory } from './tenancy/tenant-mongo-collection.factory';
import { OutboxWriter } from './events/outbox-writer';
import { AuthorizationService as AcademicAuthorizationService } from './authorization/authorization.service';
import { AcademicCalendarController } from './academic/academic-calendar.controller';
import { AcademicCalendarService } from './academic/academic-calendar.service';
import { AcademicOrganizationController } from './academic/academic-organization.controller';
import { AcademicOrganizationService } from './academic/academic-organization.service';
import { AcademicTermDependencyService } from './academic/academic-term-dependency.service';
import { CurriculumController } from './academic/curriculum.controller';
import { AcademicCurriculumService } from './academic/curriculum.service';
import { CourseOfferingController } from './academic/course-offering.controller';
import { CourseOfferingService } from './academic/course-offering.service';
import { InstitutionalResourceController } from './academic/institutional-resource.controller';
import { InstitutionalResourceService } from './academic/institutional-resource.service';
import { StudentEnrollmentController } from './academic/student-enrollment.controller';
import { AcademicCalendarPolicyController } from './academic/policies/academic-calendar-policy.controller';
import { AcademicCalendarPolicyService } from './academic/policies/academic-calendar-policy.service';

@Controller('health')
export class HealthController {
  constructor(private readonly database: MongoDatabaseService) {}

  @Get()
  check() {
    return { status: 'ok', service: 'ulms-api' };
  }

  @Get('ready')
  async readiness() {
    if (!(await this.database.checkReady())) {
      throw new ServiceUnavailableException('ULMS database is not ready');
    }
    return { status: 'ready', service: 'ulms-api', dependencies: { mongodb: 'ready' } };
  }
}

@Module({
  controllers: [HealthController, MacDemoDataController, MacAuthorizationPolicyController, TenantDemoFixtureController, MasterAdminDashboardController, PlatformAuditReadController, MacPlatformGrantInventoryController, GradebookController, AdmissionsController, AcademicCalendarController, AcademicOrganizationController, CurriculumController, CourseOfferingController, InstitutionalResourceController, StudentEnrollmentController, AcademicCalendarPolicyController],
  providers: [
    MongoDatabaseService,
    OidcJwtVerificationService,
    OidcAuthenticationGuard,
    TenantMembershipService,
    TenantContextGuard,
    TenantRequestContext,
    AuditEventService,
    PlatformAuditEventService,
    PlatformAdminAuthorizationService,
    PlatformAdminAuthorizationGuard,
    PlatformAdminApprovalService,
    PlatformAdminGrantService,
    PlatformAdminGrantInventoryService,
    PlatformDemoDataService,
    TenantDemoFixtureService,
    TenantAuthorizationTargetLoader,
    MasterAdminDashboardService,
    PlatformAuthorizationPolicyService,
    PlatformAuditReadService,
    GradebookService,
    AdmissionsService,
    AdmissionsOutboxWriter,
    MongoService,
    TenantContextService,
    TenantMongoCollectionFactory,
    OutboxWriter,
    AcademicAuthorizationService,
    AcademicCalendarService,
    AcademicOrganizationService,
    AcademicTermDependencyService,
    AcademicCurriculumService,
    CourseOfferingService,
    InstitutionalResourceService,
    AcademicCalendarPolicyService,
    AuthorizationPolicySource,
    AuthorizationService,
    AuthorizationGuard,
  ],
  exports: [
    MongoDatabaseService,
    OidcAuthenticationGuard,
    OidcJwtVerificationService,
    TenantMembershipService,
    TenantContextGuard,
    TenantRequestContext,
    AuditEventService,
    PlatformAuditEventService,
    PlatformAdminAuthorizationService,
    PlatformAdminAuthorizationGuard,
    PlatformAdminApprovalService,
    PlatformAdminGrantInventoryService,
    PlatformDemoDataService,
    TenantDemoFixtureService,
    TenantAuthorizationTargetLoader,
    MasterAdminDashboardService,
    PlatformAuthorizationPolicyService,
    PlatformAuditReadService,
    AuthorizationPolicySource,
    AuthorizationService,
    AuthorizationGuard,
  ],
})
export class AppModule {}
