import { OidcAuthenticationGuard } from "../../security/oidc-authentication.guard";
import { TenantContextGuard } from "../../security/tenant-context.guard";
import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AcademicCalendarPolicyService } from "./academic-calendar-policy.service";

@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
@Controller("academic/calendar-policies")
export class AcademicCalendarPolicyController {
  constructor(private readonly policies: AcademicCalendarPolicyService) {}

  @Post()
  createDraft(@Body() input: unknown) {
    return this.policies.createDraft(input);
  }

  @Patch(":policyId")
  updateDraft(
    @Param("policyId") policyId: string,
    @Body("policy") policy: unknown,
    @Body("expectedUpdatedAt") expectedUpdatedAt: string
  ) {
    return this.policies.updateDraft(policyId, policy, expectedUpdatedAt);
  }

  @Post(":policyId/publish")
  publish(@Param("policyId") policyId: string) {
    return this.policies.publish(policyId);
  }

  @Post(":policyId/retire")
  retire(
    @Param("policyId") policyId: string,
    @Body() input: unknown
  ) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new BadRequestException("A retirement reason and expectedUpdatedAt token are required.");
    }
    const body = input as Record<string, unknown>;
    return this.policies.retire(
      policyId,
      body.reason as string,
      body.expectedUpdatedAt as string
    );
  }

  @Get()
  list(@Query("policyCode") policyCode?: string, @Query("status") status?: "draft" | "published" | "retired", @Query("limit") limit?: string) {
    return this.policies.list(policyCode, status, limit === undefined ? 25 : Number(limit));
  }

  @Get(":policyId/audit")
  listAuditHistory(
    @Param("policyId") policyId: string,
    @Query("limit") limit?: string,
    @Query("before") before?: string,
    @Query("beforeId") beforeId?: string
  ) {
    return this.policies.listAuditHistory(
      policyId,
      limit === undefined ? 25 : Number(limit),
      before,
      beforeId
    );
  }

  @Get(":policyId")
  getById(@Param("policyId") policyId: string) {
    return this.policies.getById(policyId);
  }
}
