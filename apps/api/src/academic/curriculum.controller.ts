import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { AcademicCurriculumService } from "./curriculum.service";
import { CreateCurriculumInput, CurriculumLifecycleInput, RetireCurriculumInput, UpdateCurriculumInput } from "./curriculum.types";

@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
@Controller("academic/programs/:programId/curricula")
export class AcademicCurriculumController {
  constructor(private readonly curricula: AcademicCurriculumService) {}

  @Get()
  list(@Param("programId") programId: string) {
    return this.curricula.list(programId);
  }

  @Post()
  create(@Param("programId") programId: string, @Body() input: CreateCurriculumInput) {
    return this.curricula.create(programId, input);
  }

  @Patch(":curriculumId")
  update(@Param("programId") programId: string, @Param("curriculumId") curriculumId: string, @Body() input: UpdateCurriculumInput) {
    return this.curricula.update(programId, curriculumId, input);
  }

  @Post(":curriculumId/publish")
  publish(@Param("programId") programId: string, @Param("curriculumId") curriculumId: string, @Body() input: CurriculumLifecycleInput) {
    return this.curricula.publish(programId, curriculumId, input);
  }

  @Post(":curriculumId/retire")
  retire(@Param("programId") programId: string, @Param("curriculumId") curriculumId: string, @Body() input: RetireCurriculumInput) {
    return this.curricula.retire(programId, curriculumId, input);
  }
}
