import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AcademicCalendarService } from "./academic-calendar.service";
import { AcademicCalendarTermLifecycleInput, ArchiveAcademicCalendarInput, CancelAcademicTermInput, CreateAcademicCalendarInput, ReopenAcademicCalendarInput, UpdateAcademicCalendarMetadataInput, UpdateAcademicCalendarTermsInput, RegisterAcademicTermDependencyInput, RestoreAcademicCalendarRevisionInput } from "./calendar.types";

@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
@Controller("academic/calendars")
export class AcademicCalendarController {
  constructor(private readonly calendars: AcademicCalendarService) {}

  @Post()
  create(@Body() input: CreateAcademicCalendarInput) {
    return this.calendars.create(input);
  }

  @Get()
  list(@Query("limit") limit?: string) {
    return this.calendars.list(limit === undefined ? 25 : Number(limit));
  }


  @Get(":calendarId/revisions")
  listRevisions(@Param("calendarId") calendarId: string, @Query("limit") limit?: string, @Query("before") before?: string) {
    return this.calendars.listRevisions(calendarId, limit === undefined ? 25 : Number(limit), before);
  }
  @Get(":calendarId")
  getById(@Param("calendarId") calendarId: string) {
    return this.calendars.getById(calendarId);
  }


  @Patch(":calendarId")
  updateMetadata(
    @Param("calendarId") calendarId: string,
    @Body() input: UpdateAcademicCalendarMetadataInput
  ) {
    return this.calendars.updateMetadata(calendarId, input);
  }

  @Post(":calendarId/revisions/restore")
  restoreRevision(
    @Param("calendarId") calendarId: string,
    @Body() input: RestoreAcademicCalendarRevisionInput
  ) {
    return this.calendars.restoreRevision(calendarId, input);
  }

  @Patch(":calendarId/terms")
  updateTerms(
    @Param("calendarId") calendarId: string,
    @Body() input: UpdateAcademicCalendarTermsInput
  ) {
    return this.calendars.updateTerms(calendarId, input);
  }



  @Patch(":calendarId/terms/:termCode/activate")
  activateTerm(
    @Param("calendarId") calendarId: string,
    @Param("termCode") termCode: string,
    @Body() input: AcademicCalendarTermLifecycleInput
  ) {
    return this.calendars.activateTerm(calendarId, termCode, input);
  }

  @Get(":calendarId/terms/:termCode/dependencies")
  listTermDependencies(
    @Param("calendarId") calendarId: string,
    @Param("termCode") termCode: string
  ) {
    return this.calendars.listTermDependencies(calendarId, termCode);
  }

  @Post(":calendarId/terms/:termCode/dependencies")
  registerTermDependency(
    @Param("calendarId") calendarId: string,
    @Param("termCode") termCode: string,
    @Body() input: RegisterAcademicTermDependencyInput
  ) {
    return this.calendars.registerTermDependency(calendarId, termCode, input);
  }

  @Patch(":calendarId/terms/:termCode/dependencies/:dependencyId/release")
  releaseTermDependency(
    @Param("calendarId") calendarId: string,
    @Param("termCode") termCode: string,
    @Param("dependencyId") dependencyId: string,
    @Body() input: { reason: string }
  ) {
    return this.calendars.releaseTermDependency(calendarId, termCode, dependencyId, input);
  }

  @Patch(":calendarId/terms/:termCode/cancel")
  cancelTerm(
    @Param("calendarId") calendarId: string,
    @Param("termCode") termCode: string,
    @Body() input: CancelAcademicTermInput
  ) {
    return this.calendars.cancelTerm(calendarId, termCode, input);
  }

  @Patch(":calendarId/terms/:termCode/complete")
  completeTerm(
    @Param("calendarId") calendarId: string,
    @Param("termCode") termCode: string,
    @Body() input: AcademicCalendarTermLifecycleInput
  ) {
    return this.calendars.completeTerm(calendarId, termCode, input);
  }

  @Patch(":calendarId/archive")
  archive(
    @Param("calendarId") calendarId: string,
    @Body() input: ArchiveAcademicCalendarInput
  ) {
    return this.calendars.archive(calendarId, input);
  }

  @Patch(":calendarId/reopen")
  reopen(
    @Param("calendarId") calendarId: string,
    @Body() input: ReopenAcademicCalendarInput
  ) {
    return this.calendars.reopen(calendarId, input);
  }

  @Post(":calendarId/publish")
  publish(@Param("calendarId") calendarId: string) {
    return this.calendars.publish(calendarId);
  }
}
