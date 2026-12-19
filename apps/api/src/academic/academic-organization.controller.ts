import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AcademicOrganizationService } from "./academic-organization.service";
import { ArchiveAcademicOrganizationInput, CreateAcademicOrganizationInput, ReparentAcademicOrganizationInput, RestoreAcademicOrganizationInput, UpdateAcademicOrganizationInput } from "./organization.types";

@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
@Controller("academic/organizations")
export class AcademicOrganizationController {
  constructor(private readonly organizations: AcademicOrganizationService) {}

  @Post()
  create(@Body() input: CreateAcademicOrganizationInput) {
    return this.organizations.create(input);
  }

  @Patch(":organizationId")
  update(
    @Param("organizationId") organizationId: string,
    @Body() input: UpdateAcademicOrganizationInput
  ) {
    return this.organizations.update(organizationId, input);
  }


  @Patch(":organizationId/reparent")
  reparent(
    @Param("organizationId") organizationId: string,
    @Body() input: ReparentAcademicOrganizationInput
  ) {
    return this.organizations.reparent(organizationId, input);
  }

  @Patch(":organizationId/archive")
  archive(
    @Param("organizationId") organizationId: string,
    @Body() input: ArchiveAcademicOrganizationInput
  ) {
    return this.organizations.archive(organizationId, input);
  }


  @Patch(":organizationId/restore")
  restore(
    @Param("organizationId") organizationId: string,
    @Body() input: RestoreAcademicOrganizationInput
  ) {
    return this.organizations.restore(organizationId, input);
  }

  @Get()
  listChildren(@Query("parentId") parentId?: string, @Query("status") status?: "active" | "archived") {
    return this.organizations.listChildren(parentId, status ?? "active");
  }

  @Get(":organizationId")
  getById(@Param("organizationId") organizationId: string) {
    return this.organizations.getById(organizationId);
  }
}
