import { OidcAuthenticationGuard } from "../security/oidc-authentication.guard";
import { TenantContextGuard } from "../security/tenant-context.guard";
import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { CourseOfferingService } from "./course-offering.service";
import {
  ArchiveAcademicCourseInput,
  CourseLifecycleInput,
  CourseOfferingLifecycleInput,
  CreateAcademicCourseInput,
  CreateCourseOfferingInput,
  UpdateAcademicCourseInput,
  UpdateCourseOfferingInput
} from "./course-offering.types";

@UseGuards(OidcAuthenticationGuard, TenantContextGuard)
@Controller("academic/courses")
export class AcademicCourseController {
  constructor(private readonly courses: CourseOfferingService) {}

  @Get()
  list(@Query("status") status?: string, @Query("limit") limit?: string) {
    return this.courses.listCourses(status ?? "all", limit === undefined ? 100 : Number(limit));
  }

  @Post()
  create(@Body() input: CreateAcademicCourseInput) {
    return this.courses.createCourse(input);
  }

  @Get(":courseId")
  getById(@Param("courseId") courseId: string) {
    return this.courses.getCourse(courseId);
  }

  @Patch(":courseId")
  update(@Param("courseId") courseId: string, @Body() input: UpdateAcademicCourseInput) {
    return this.courses.updateCourse(courseId, input);
  }

  @Post(":courseId/activate")
  activate(@Param("courseId") courseId: string, @Body() input: CourseLifecycleInput) {
    return this.courses.activateCourse(courseId, input);
  }

  @Post(":courseId/archive")
  archive(@Param("courseId") courseId: string, @Body() input: ArchiveAcademicCourseInput) {
    return this.courses.archiveCourse(courseId, input);
  }
}

@Controller("academic/course-offerings")
export class AcademicCourseOfferingController {
  constructor(private readonly offerings: CourseOfferingService) {}

  @Get()
  list(@Query("status") status?: string, @Query("limit") limit?: string) {
    return this.offerings.listOfferings(status ?? "all", limit === undefined ? 100 : Number(limit));
  }

  @Post()
  create(@Body() input: CreateCourseOfferingInput) {
    return this.offerings.createOffering(input);
  }

  @Get(":offeringId")
  getById(@Param("offeringId") offeringId: string) {
    return this.offerings.getOffering(offeringId);
  }

  @Patch(":offeringId")
  update(@Param("offeringId") offeringId: string, @Body() input: UpdateCourseOfferingInput) {
    return this.offerings.updateOffering(offeringId, input);
  }

  @Post(":offeringId/activate")
  activate(@Param("offeringId") offeringId: string, @Body() input: CourseOfferingLifecycleInput) {
    return this.offerings.activateOffering(offeringId, input);
  }

  @Post(":offeringId/close")
  close(@Param("offeringId") offeringId: string, @Body() input: CourseOfferingLifecycleInput) {
    return this.offerings.closeOffering(offeringId, input);
  }

  @Post(":offeringId/complete")
  complete(@Param("offeringId") offeringId: string, @Body() input: CourseOfferingLifecycleInput) {
    return this.offerings.completeOffering(offeringId, input);
  }

  @Post(":offeringId/cancel")
  cancel(@Param("offeringId") offeringId: string, @Body() input: CourseOfferingLifecycleInput) {
    return this.offerings.cancelOffering(offeringId, input);
  }
}
