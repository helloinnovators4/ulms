import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { OidcAuthenticationGuard } from '../security/oidc-authentication.guard';
import { TenantContextGuard } from '../security/tenant-context.guard';
import { AdmissionsService } from './admissions.service';
import {
  AdmissionApplicationLifecycleInput, AdmissionApplicationWithdrawalInput, AdmissionDecisionInput,
  CreateAdmissionsIntakeInput, IntakeLifecycleInput, SubmitAdmissionApplicationInput
} from './admissions.types';

@Controller('admissions')
@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
export class AdmissionsController {
  constructor(private readonly admissions: AdmissionsService) {}

  @Get('programs')
  listPrograms(@Query('limit') limit?: string) {
    return this.admissions.listPrograms(limit === undefined ? 100 : Number(limit));
  }

  @Get('intakes')
  listIntakes(@Query('programId') programId?: string, @Query('status') status?: string, @Query('limit') limit?: string) {
    return this.admissions.listIntakes({ programId, status, limit });
  }

  @Post('intakes')
  createIntake(@Body() input: CreateAdmissionsIntakeInput) {
    return this.admissions.createIntake(input);
  }

  @Post('intakes/:intakeId/open')
  openIntake(@Param('intakeId') intakeId: string, @Body() input: IntakeLifecycleInput) {
    return this.admissions.openIntake(intakeId, input);
  }

  @Post('intakes/:intakeId/close')
  closeIntake(@Param('intakeId') intakeId: string, @Body() input: IntakeLifecycleInput) {
    return this.admissions.closeIntake(intakeId, input);
  }

  @Post('applications')
  submitApplication(@Body() input: SubmitAdmissionApplicationInput) {
    return this.admissions.submitApplication(input);
  }

  @Get('applications')
  listApplications(@Query('intakeId') intakeId?: string, @Query('status') status?: string, @Query('limit') limit?: string) {
    return this.admissions.listApplications({ intakeId, status, limit });
  }

  @Get('me/applications')
  listMyApplications(@Query('limit') limit?: string) {
    return this.admissions.listMyApplications({ limit });
  }

  @Post('applications/:applicationId/review')
  startReview(@Param('applicationId') applicationId: string, @Body() input: AdmissionApplicationLifecycleInput) {
    return this.admissions.startReview(applicationId, input);
  }

  @Post('applications/:applicationId/decision')
  decideApplication(@Param('applicationId') applicationId: string, @Body() input: AdmissionDecisionInput) {
    return this.admissions.decideApplication(applicationId, input);
  }

  @Post('applications/:applicationId/provision-student')
  provisionAcceptedApplicationStudent(@Param('applicationId') applicationId: string, @Body() input: { expectedUpdatedAt: string }) {
    return this.admissions.provisionAcceptedApplicationStudent(applicationId, input);
  }

  @Post('applications/:applicationId/withdraw')
  withdrawApplication(@Param('applicationId') applicationId: string, @Body() input: AdmissionApplicationWithdrawalInput) {
    return this.admissions.withdrawApplication(applicationId, input);
  }
}
