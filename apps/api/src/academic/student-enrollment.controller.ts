import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { CreateSelfEnrollmentInput, InstitutionalResourceService, WithdrawSelfEnrollmentInput } from "./institutional-resource.service";

@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
@Controller("academic/enrollments")
export class StudentEnrollmentController {
  constructor(private readonly enrollments: InstitutionalResourceService) {}

  @Get("me")
  listMyEnrollments() {
    return this.enrollments.listMyEnrollments();
  }

  @Get("me/available-offerings")
  listMyAvailableOfferings() {
    return this.enrollments.listMyAvailableOfferings();
  }

  @Post("me")
  createMyEnrollment(@Body() input: CreateSelfEnrollmentInput) {
    return this.enrollments.createMyEnrollment(input);
  }

  @Post("me/:enrollmentId/withdraw")
  withdrawMyEnrollment(@Param("enrollmentId") enrollmentId: string, @Body() input: WithdrawSelfEnrollmentInput) {
    return this.enrollments.withdrawMyEnrollment(enrollmentId, input);
  }
}
