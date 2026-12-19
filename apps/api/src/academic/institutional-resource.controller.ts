import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { CreateInstitutionalResourceInput, InstitutionalResourceService } from "./institutional-resource.service";

@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
@Controller("academic/resources")
export class InstitutionalResourceController {
  constructor(private readonly resources: InstitutionalResourceService) {}

  @Get()
  list(
    @Query("resourceType") resourceType?: string,
    @Query("status") status?: string,
    @Query("parentResourceType") parentResourceType?: string,
    @Query("parentResourceId") parentResourceId?: string,
    @Query("limit") limit?: string
  ) {
    return this.resources.list({ resourceType, status, parentResourceType, parentResourceId, limit });
  }

  @Post()
  create(@Body() input: CreateInstitutionalResourceInput) {
    return this.resources.create(input);
  }

  @Post(":resourceType/:resourceId/archive")
  archive(
    @Param("resourceType") resourceType: string,
    @Param("resourceId") resourceId: string,
    @Body() input?: { reason?: string; expectedUpdatedAt?: string }
  ) {
    return this.resources.archive(resourceType, resourceId, input);
  }
}
