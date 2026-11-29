import {
  Body, Controller, Delete, ForbiddenException, Get, Param, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from './oidc-authentication.guard';
import { PlatformDemoDataService, DemoDataDatasetInput, DemoDataOperation } from './platform-demo-data.service';
import { PlatformAdminApprovalService, VerifiedPlatformStepUpIdentity } from './platform-admin-approval.service';

interface MacDemoDataRequest extends AuthenticatedApiRequest {
  user?: AuthenticatedApiRequest['user'] & {
    acr?: string; amr?: string[]; auth_time?: number;
  };
}

@Controller('platform/mac/demo-data')
@UseGuards(OidcAuthenticationGuard)
export class MacDemoDataController {
  constructor(
    private readonly demoData: PlatformDemoDataService,
    private readonly approvals: PlatformAdminApprovalService,
  ) {}

  @Get()
  async list(@Req() request: MacDemoDataRequest) {
    return this.demoData.listDatasets(this.identity(request));
  }

  @Get('fixtures/standard')
  async standardFixtureTemplate(@Req() request: MacDemoDataRequest) {
    const dataset = await this.demoData.standardFixtureTemplate(this.identity(request));
    if (!dataset) throw new ForbiddenException('Demo fixture template access was not authorized or accepted');
    return dataset;
  }

  @Post('approvals')
  async requestApproval(
    @Req() request: MacDemoDataRequest,
    @Body() body: { action?: DemoDataOperation; datasetId?: string; dataset?: DemoDataDatasetInput },
  ) {
    const approvalId = await this.demoData.requestApproval({
      requester: this.identity(request),
      action: body?.action as DemoDataOperation,
      datasetId: body?.datasetId as string,
      ...(body?.dataset === undefined ? {} : { dataset: body.dataset }),
    });
    if (!approvalId) throw new ForbiddenException('Demo-data approval request was rejected');
    return { approvalId };
  }

  @Post('approvals/:approvalId/decision')
  async decideApproval(
    @Req() request: MacDemoDataRequest,
    @Param('approvalId') approvalId: string,
    @Body() body: { decision?: 'APPROVED' | 'REJECTED' },
  ) {
    const success = await this.approvals.decideDemoData({
      approver: this.identity(request),
      approvalId,
      decision: body?.decision as 'APPROVED' | 'REJECTED',
    });
    if (!success) throw new ForbiddenException('Demo-data approval decision was not authorized or accepted');
    return { decided: true };
  }

  @Post('datasets')
  async create(
    @Req() request: MacDemoDataRequest,
    @Body() body: { dataset?: DemoDataDatasetInput; approvalId?: string },
  ) {
    const success = await this.demoData.createDataset({
      administrator: this.identity(request),
      dataset: body?.dataset as DemoDataDatasetInput,
      approvalId: body?.approvalId as string,
    });
    if (!success) throw new ForbiddenException('Demo-data creation was not authorized or accepted');
    return { created: true };
  }

  @Patch('datasets/:datasetId/enabled')
  async setEnabled(
    @Req() request: MacDemoDataRequest,
    @Param('datasetId') datasetId: string,
    @Body() body: { enabled?: boolean; approvalId?: string },
  ) {
    const success = await this.demoData.setEnabled({
      administrator: this.identity(request), datasetId,
      enabled: body?.enabled as boolean, approvalId: body?.approvalId as string,
    });
    if (!success) throw new ForbiddenException('Demo-data enablement change was not authorized or accepted');
    return { updated: true };
  }

  @Patch('datasets/:datasetId/visibility')
  async setHidden(
    @Req() request: MacDemoDataRequest,
    @Param('datasetId') datasetId: string,
    @Body() body: { hidden?: boolean; approvalId?: string },
  ) {
    const success = await this.demoData.setHidden({
      administrator: this.identity(request), datasetId,
      hidden: body?.hidden as boolean, approvalId: body?.approvalId as string,
    });
    if (!success) throw new ForbiddenException('Demo-data visibility change was not authorized or accepted');
    return { updated: true };
  }

  @Delete('datasets/:datasetId')
  async remove(
    @Req() request: MacDemoDataRequest,
    @Param('datasetId') datasetId: string,
    @Body() body: { approvalId?: string },
  ) {
    const success = await this.demoData.removeDataset({
      administrator: this.identity(request), datasetId, approvalId: body?.approvalId as string,
    });
    if (!success) throw new ForbiddenException('Demo-data removal was not authorized or accepted');
    return { removed: true };
  }

  private identity(request: MacDemoDataRequest): VerifiedPlatformStepUpIdentity {
    const user = request.user;
    if (!user?.sub) throw new ForbiddenException('A verified platform administrator identity is required');
    return {
      actorId: user.sub,
      ...(typeof user.acr === 'string' ? { acr: user.acr } : {}),
      ...(Array.isArray(user.amr) ? { amr: user.amr } : {}),
      ...(typeof user.auth_time === 'number' ? { auth_time: user.auth_time } : {}),
    };
  }
}
