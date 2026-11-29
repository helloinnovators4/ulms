import { Controller, ForbiddenException, Get, Param, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from './oidc-authentication.guard';
import { TenantContextGuard } from './tenant-context.guard';
import { TenantDemoFixtureService } from './tenant-demo-fixture.service';

@Controller('tenant/demo-fixtures')
@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
export class TenantDemoFixtureController {
  constructor(private readonly fixtures: TenantDemoFixtureService) {}

  @Get(':datasetId')
  async consume(@Param('datasetId') datasetId: string, @Req() request: AuthenticatedApiRequest) {
    const dataset = await this.fixtures.consume(datasetId, request.id);
    if (!dataset) throw new ForbiddenException('The requested demo fixture is unavailable or not authorized');
    return dataset;
  }
}
