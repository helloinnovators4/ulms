import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { Filter } from "mongodb";
import { AuthorizationService } from "../authorization/authorization.service";
import { AccessAttributeValue } from "../authorization/access.types";
import { MongoService } from "../database/mongo.service";
import { OutboxWriter } from "../events/outbox-writer";
import { TenantContextService } from "../tenancy/tenant-context.service";
import { TenantMongoCollection, TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";
import { TenantMongoCollectionFactory } from "../tenancy/tenant-mongo-collection.factory";
import { AcademicCalendarDocument } from "./calendar.types";
import { AcademicOrganizationDocument } from "./organization.types";
import { AcademicCurriculumDocument } from "./curriculum.types";
import { AcademicTermDependencyService } from "./academic-term-dependency.service";
import {
  AcademicCourseDocument,
  AcademicCourseOfferingDocument,
  AcademicCourseOfferingStatus,
  AcademicCourseStatus,
  ArchiveAcademicCourseInput,
  CourseLifecycleInput,
  CourseOfferingLifecycleInput,
  CreateAcademicCourseInput,
  CreateCourseOfferingInput,
  UpdateAcademicCourseInput,
  UpdateCourseOfferingInput
} from "./course-offering.types";
import {
  validateArchiveAcademicCourse,
  validateCourseLifecycle,
  validateCourseOfferingLifecycle,
  validateCreateAcademicCourse,
  validateCreateCourseOffering,
  validateUpdateAcademicCourse,
  validateUpdateCourseOffering
} from "./course-offering.validation";

const COURSE_STATUSES: readonly AcademicCourseStatus[] = ["draft", "active", "archived"];
const OFFERING_STATUSES: readonly AcademicCourseOfferingStatus[] = ["draft", "active", "closed", "completed", "cancelled"];

@Injectable()
export class CourseOfferingService {
  constructor(
    private readonly mongo: MongoService,
    private readonly tenantContext: TenantContextService,
    private readonly authorization: AuthorizationService,
    private readonly outbox: OutboxWriter,
    private readonly collections: TenantMongoCollectionFactory,
    private readonly termDependencies: AcademicTermDependencyService
  ) {}

  private get courses(): TenantMongoCollection<AcademicCourseDocument> {
    return this.collections.forCollection<AcademicCourseDocument>("academic_courses");
  }

  private get curricula(): TenantMongoCollection<AcademicCurriculumDocument> {
    return this.collections.forCollection<AcademicCurriculumDocument>("academic_curricula");
  }

  private get offerings(): TenantMongoCollection<AcademicCourseOfferingDocument> {
    return this.collections.forCollection<AcademicCourseOfferingDocument>("academic_course_offerings");
  }

  private get calendars(): TenantMongoCollection<AcademicCalendarDocument> {
    return this.collections.forCollection<AcademicCalendarDocument>("academic_calendars");
  }

  private get organizations(): TenantMongoCollection<AcademicOrganizationDocument> {
    return this.collections.forCollection<AcademicOrganizationDocument>("academic_organizations");
  }

  private get institutionalResources(): TenantMongoCollection<{
    _id: string; tenantId: string; resourceType: string; resourceId: string;
    displayName: string; parentResourceType?: string; parentResourceId?: string;
    status: string; createdBy: string; createdAt: Date; updatedAt: Date;
  } & TenantOwnedDocument> {
    return this.collections.forCollection("tenant_resource_registry");
  }

  private async authorize(permission: string, resource?: { type: string; id?: string; attributes?: Readonly<Record<string, AccessAttributeValue>> }): Promise<void> {
    const context = this.tenantContext.require();
    const resourceType = permission.includes("course-offering") ? "course-offering" : "academic-course";
    await this.authorization.assertCurrentAllowed(
      resource
        ? { ...resource, tenantId: context.tenantId }
        : { type: resourceType, tenantId: context.tenantId },
      permission,
      { requiredPermissions: [permission] }
    );
  }

  private normalizeLimit(value: number): number {
    if (!Number.isInteger(value) || value < 1 || value > 100) {
      throw new BadRequestException("limit must be an integer between 1 and 100.");
    }
    return value;
  }

  private async activeDepartment(departmentId: string | undefined, session: import("mongodb").ClientSession): Promise<void> {
    if (!departmentId) return;
    const department = await this.organizations.findOne({ _id: departmentId, status: "active" }, session);
    if (!department || !["department", "school", "faculty"].includes(department.type)) {
      throw new NotFoundException("The selected active academic department or faculty was not found.");
    }
  }

  private async activeOrganization(organizationId: string, session: import("mongodb").ClientSession): Promise<AcademicOrganizationDocument> {
    const organization = await this.organizations.findOne({ _id: organizationId, status: "active" }, session);
    if (!organization) throw new NotFoundException("The selected active academic organization was not found.");
    return organization;
  }

  private async activeCourse(courseId: string, session: import("mongodb").ClientSession): Promise<AcademicCourseDocument> {
    const course = await this.courses.findOne({ _id: courseId, status: "active" }, session);
    if (!course) throw new NotFoundException("The selected active course was not found.");
    return course;
  }

  private async termReference(academicTermId: string, session: import("mongodb").ClientSession, allowCompleted = false): Promise<{
    calendar: AcademicCalendarDocument;
    termCode: string;
  }> {
    const separator = academicTermId.indexOf(":");
    if (separator < 1 || separator === academicTermId.length - 1) {
      throw new ConflictException("The course offering academic-term reference is invalid.");
    }
    const calendarId = academicTermId.slice(0, separator);
    const termCode = academicTermId.slice(separator + 1);
    const calendar = await this.calendars.findOne({ _id: calendarId, status: "published" }, session);
    if (!calendar) throw new ConflictException("The course offering's academic calendar is not published or no longer exists.");
    const term = calendar.terms.find(candidate => candidate.code === termCode);
    if (!term) throw new ConflictException("The course offering's academic term no longer exists.");
    if (term.status === "cancelled" || (!allowCompleted && term.status === "completed")) {
      throw new ConflictException("The course offering's academic term is cancelled or completed.");
    }
    return { calendar, termCode };
  }

  private async ensureOfferingResource(
    offering: AcademicCourseOfferingDocument,
    actorSubjectId: string,
    session: import("mongodb").ClientSession
  ): Promise<void> {
    const existing = await this.institutionalResources.findOne({
      resourceType: "course_offering", resourceId: offering._id
    }, session);
    const now = new Date();
    const displayName = offering.code + " · " + offering.title;
    if (existing) {
      const updated = await this.institutionalResources.updateOne(
        { _id: existing._id, updatedAt: existing.updatedAt },
        { $set: { status: "active", displayName, updatedAt: new Date(Math.max(now.getTime(), existing.updatedAt.getTime() + 1)) } },
        session
      );
      if (updated.modifiedCount !== 1) throw new ConflictException("The course offering resource registry changed concurrently.");
      return;
    }
    await this.institutionalResources.insertOne({
      _id: randomUUID(),
      tenantId: this.tenantContext.tenantId,
      resourceType: "course_offering",
      resourceId: offering._id,
      displayName,
      status: "active",
      createdBy: actorSubjectId,
      createdAt: now,
      updatedAt: now
    }, session);
  }

  private async updateOfferingState(
    offering: AcademicCourseOfferingDocument,
    nextStatus: AcademicCourseOfferingStatus,
    expectedUpdatedAt: string,
    session: import("mongodb").ClientSession
  ): Promise<AcademicCourseOfferingDocument> {
    if (offering.updatedAt.toISOString() !== expectedUpdatedAt) {
      throw new ConflictException("The course offering changed. Reload the latest record before continuing.");
    }
    const updatedAt = new Date(Math.max(Date.now(), offering.updatedAt.getTime() + 1));
    const result = await this.offerings.updateOne(
      { _id: offering._id, status: offering.status, updatedAt: offering.updatedAt },
      {
        $set: { status: nextStatus, updatedAt },
        $inc: { gradebookGuardRevision: 1 }
      },
      session
    );
    if (result.modifiedCount !== 1) throw new ConflictException("The course offering changed concurrently; reload and retry.");
    return { ...offering, status: nextStatus, updatedAt, gradebookGuardRevision: offering.gradebookGuardRevision + 1 };
  }

  async listCourses(status: string = "all", limit = 100): Promise<{ items: AcademicCourseDocument[]; limit: number }> {
    await this.authorize("academic.course.read");
    const safeLimit = this.normalizeLimit(limit);
    if (status !== "all" && !COURSE_STATUSES.includes(status as AcademicCourseStatus)) {
      throw new BadRequestException("Unsupported academic course status.");
    }
    const filter: Filter<AcademicCourseDocument> = status === "all" ? {} : { status: status as AcademicCourseStatus };
    const items = await this.courses.find(filter).sort({ title: 1, _id: 1 }).limit(safeLimit).toArray();
    return { items, limit: safeLimit };
  }

  async getCourse(courseId: string): Promise<AcademicCourseDocument> {
    await this.authorize("academic.course.read", { type: "academic-course", id: courseId });
    const course = await this.courses.findOne({ _id: courseId });
    if (!course) throw new NotFoundException("Academic course was not found.");
    return course;
  }

  async createCourse(input: CreateAcademicCourseInput): Promise<AcademicCourseDocument> {
    validateCreateAcademicCourse(input);
    await this.authorize("academic.course.create");
    const context = this.tenantContext.require();
    try {
      return await this.mongo.withTransaction(async session => {
        await this.activeDepartment(input.departmentId, session);
        const now = new Date();
        const course: AcademicCourseDocument = {
          _id: randomUUID(),
          tenantId: context.tenantId,
          code: input.code,
          title: input.title.trim(),
          ...(input.description !== undefined ? { description: input.description.trim() } : {}),
          credits: input.credits,
          ...(input.departmentId ? { departmentId: input.departmentId } : {}),
          status: "draft",
          version: 1,
          createdBy: context.subjectId,
          updatedBy: context.subjectId,
          createdAt: now,
          updatedAt: now
        };
        await this.courses.insertOne(course, session);
        await this.outbox.append({
          eventType: "academic.course.created",
          schemaVersion: 1,
          aggregateType: "academic-course",
          aggregateId: course._id,
          payload: { courseId: course._id, code: course.code, status: course.status, actorSubjectId: context.subjectId }
        }, session);
        return course;
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw new ConflictException("An academic course with this tenant code already exists.");
      throw error;
    }
  }

  async updateCourse(courseId: string, input: UpdateAcademicCourseInput): Promise<AcademicCourseDocument> {
    validateUpdateAcademicCourse(input);
    await this.authorize("academic.course.update", { type: "academic-course", id: courseId });
    const context = this.tenantContext.require();
    try {
      return await this.mongo.withTransaction(async session => {
        const current = await this.courses.findOne({ _id: courseId }, session);
        if (!current) throw new NotFoundException("Academic course was not found.");
        if (current.status !== "draft") throw new ConflictException("Only draft academic courses can be edited.");
        if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
          throw new ConflictException("The academic course changed. Reload the latest record before editing.");
        }
        await this.activeDepartment(input.departmentId, session);
        const updatedAt = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
        const result = await this.courses.updateOne(
          { _id: courseId, status: "draft", updatedAt: current.updatedAt },
          { $set: {
            code: input.code,
            title: input.title.trim(),
            ...(input.description !== undefined ? { description: input.description.trim() } : {}),
            ...(input.departmentId ? { departmentId: input.departmentId } : {}),
            updatedBy: context.subjectId,
            updatedAt
          }, $inc: { version: 1 } },
          session
        );
        if (result.modifiedCount !== 1) throw new ConflictException("The academic course changed concurrently; reload and retry.");
        await this.outbox.append({
          eventType: "academic.course.updated",
          schemaVersion: 1,
          aggregateType: "academic-course",
          aggregateId: courseId,
          payload: { courseId, version: current.version + 1, actorSubjectId: context.subjectId }
        }, session);
        return {
          ...current, code: input.code, title: input.title.trim(),
          ...(input.description !== undefined ? { description: input.description.trim() } : {}),
          ...(input.departmentId ? { departmentId: input.departmentId } : {}),
          version: current.version + 1, updatedBy: context.subjectId, updatedAt
        };
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw new ConflictException("An academic course with this tenant code already exists.");
      throw error;
    }
  }

  async activateCourse(courseId: string, input: CourseLifecycleInput): Promise<AcademicCourseDocument> {
    validateCourseLifecycle(input);
    await this.authorize("academic.course.activate", { type: "academic-course", id: courseId });
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const current = await this.courses.findOne({ _id: courseId }, session);
      if (!current) throw new NotFoundException("Academic course was not found.");
      if (current.status !== "draft") throw new ConflictException("Only draft academic courses can be activated.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The academic course changed. Reload and retry.");
      await this.activeDepartment(current.departmentId, session);
      const updatedAt = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.courses.updateOne(
        { _id: courseId, status: "draft", updatedAt: current.updatedAt },
        { $set: { status: "active", updatedBy: context.subjectId, updatedAt }, $inc: { version: 1 } },
        session
      );
      if (result.modifiedCount !== 1) throw new ConflictException("The academic course changed concurrently; reload and retry.");
      await this.outbox.append({
        eventType: "academic.course.activated",
        schemaVersion: 1,
        aggregateType: "academic-course",
        aggregateId: courseId,
        payload: { courseId, actorSubjectId: context.subjectId }
      }, session);
      return { ...current, status: "active", version: current.version + 1, updatedBy: context.subjectId, updatedAt };
    });
  }

  async archiveCourse(courseId: string, input: ArchiveAcademicCourseInput): Promise<AcademicCourseDocument> {
    validateArchiveAcademicCourse(input);
    await this.authorize("academic.course.archive", { type: "academic-course", id: courseId });
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const current = await this.courses.findOne({ _id: courseId }, session);
      if (!current) throw new NotFoundException("Academic course was not found.");
      if (current.status !== "active") throw new ConflictException("Only active academic courses can be archived.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The academic course changed. Reload and retry.");
      const dependent = await this.offerings.find({
        courseId, status: { $in: ["draft", "active", "closed"] }
      }, session).limit(1).toArray();
      if (dependent.length) throw new ConflictException("The course has draft, active or closed offerings and cannot be archived.");
      const curriculumDependent = await this.curricula.findOne({
        status: { $in: ["draft", "published"] },
        "requirements.courseId": courseId
      }, session);
      if (curriculumDependent) {
        throw new ConflictException("A course referenced by a draft or published curriculum cannot be archived.");
      }
      const updatedAt = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.courses.updateOne(
        { _id: courseId, status: "active", updatedAt: current.updatedAt },
        { $set: { status: "archived", updatedBy: context.subjectId, updatedAt }, $inc: { version: 1 } },
        session
      );
      if (result.modifiedCount !== 1) throw new ConflictException("The academic course changed concurrently; reload and retry.");
      await this.outbox.append({
        eventType: "academic.course.archived",
        schemaVersion: 1,
        aggregateType: "academic-course",
        aggregateId: courseId,
        payload: { courseId, reason: input.reason.trim(), actorSubjectId: context.subjectId }
      }, session);
      return { ...current, status: "archived", version: current.version + 1, updatedBy: context.subjectId, updatedAt };
    });
  }

  async listOfferings(status: string = "all", limit = 100): Promise<{ items: AcademicCourseOfferingDocument[]; limit: number }> {
    await this.authorize("academic.course-offering.read");
    const safeLimit = this.normalizeLimit(limit);
    if (status !== "all" && !OFFERING_STATUSES.includes(status as AcademicCourseOfferingStatus)) {
      throw new BadRequestException("Unsupported course offering status.");
    }
    const filter: Filter<AcademicCourseOfferingDocument> = status === "all" ? {} : { status: status as AcademicCourseOfferingStatus };
    const items = await this.offerings.find(filter).sort({ updatedAt: -1, _id: 1 }).limit(safeLimit).toArray();
    return { items, limit: safeLimit };
  }

  async getOffering(offeringId: string): Promise<AcademicCourseOfferingDocument> {
    await this.authorize("academic.course-offering.read", { type: "course-offering", id: offeringId });
    const offering = await this.offerings.findOne({ _id: offeringId });
    if (!offering) throw new NotFoundException("Course offering was not found.");
    return offering;
  }

  async createOffering(input: CreateCourseOfferingInput): Promise<AcademicCourseOfferingDocument> {
    validateCreateCourseOffering(input);
    await this.authorize("academic.course-offering.create");
    const context = this.tenantContext.require();
    try {
      return await this.mongo.withTransaction(async session => {
        const course = await this.activeCourse(input.courseId, session);
        await this.activeOrganization(input.organizationId, session);
        const calendar = await this.calendars.findOne({ _id: input.calendarId, status: "published" }, session);
        if (!calendar) throw new NotFoundException("A published academic calendar is required for a course offering.");
        const term = calendar.terms.find(candidate => candidate.code === input.termCode);
        if (!term) throw new NotFoundException("The selected academic term was not found in the published calendar.");
        if (term.status === "cancelled" || term.status === "completed") {
          throw new ConflictException("A course offering cannot be created for a cancelled or completed academic term.");
        }
        const academicTermId = input.calendarId + ":" + input.termCode;
        if (academicTermId.length > 128) throw new BadRequestException("The academic term reference exceeds the supported length.");
        const now = new Date();
        const offering: AcademicCourseOfferingDocument = {
          _id: randomUUID(),
          tenantId: context.tenantId,
          code: input.code,
          title: course.title,
          courseId: course._id,
          academicTermId,
          organizationId: input.organizationId,
          status: "draft",
          gradebookGuardRevision: 0,
          ...(input.maxEnrollment !== undefined ? { maxEnrollment: input.maxEnrollment } : {}),
          createdAt: now,
          updatedAt: now
        };
        await this.offerings.insertOne(offering, session);
        await this.termDependencies.register({
          calendarId: input.calendarId,
          termCode: input.termCode,
          dependencyType: "course-offering",
          dependencyId: offering._id
        }, session);
        await this.outbox.append({
          eventType: "academic.course-offering.created",
          schemaVersion: 1,
          aggregateType: "course-offering",
          aggregateId: offering._id,
          payload: {
            courseOfferingId: offering._id,
            code: offering.code,
            courseId: offering.courseId,
            academicTermId: offering.academicTermId,
            organizationId: offering.organizationId,
            ...(offering.maxEnrollment !== undefined ? { maxEnrollment: offering.maxEnrollment } : {}),
            actorSubjectId: context.subjectId
          }
        }, session);
        return offering;
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw new ConflictException("A course offering with this tenant code already exists or its academic-term dependency was concurrently registered.");
      throw error;
    }
  }

  async updateOffering(offeringId: string, input: UpdateCourseOfferingInput): Promise<AcademicCourseOfferingDocument> {
    validateUpdateCourseOffering(input);
    await this.authorize("academic.course-offering.update", { type: "course-offering", id: offeringId });
    const context = this.tenantContext.require();
    try {
      return await this.mongo.withTransaction(async session => {
        const current = await this.offerings.findOne({ _id: offeringId }, session);
        if (!current) throw new NotFoundException("Course offering was not found.");
        if (current.status !== "draft") throw new ConflictException("Only draft course offerings can be edited.");
        if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The course offering changed. Reload and retry.");
        await this.activeOrganization(input.organizationId, session);
        const updatedAt = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
        const result = await this.offerings.updateOne(
          { _id: offeringId, status: "draft", updatedAt: current.updatedAt },
          { $set: { code: input.code, organizationId: input.organizationId, updatedAt, ...(input.maxEnrollment !== undefined ? { maxEnrollment: input.maxEnrollment } : {}) }, $inc: { gradebookGuardRevision: 1 } },
          session
        );
        if (result.modifiedCount !== 1) throw new ConflictException("The course offering changed concurrently; reload and retry.");
        await this.outbox.append({
          eventType: "academic.course-offering.updated",
          schemaVersion: 1,
          aggregateType: "course-offering",
          aggregateId: offeringId,
          payload: { courseOfferingId: offeringId, code: input.code, organizationId: input.organizationId, ...(input.maxEnrollment !== undefined ? { maxEnrollment: input.maxEnrollment } : {}), actorSubjectId: context.subjectId }
        }, session);
        return { ...current, code: input.code, organizationId: input.organizationId, ...(input.maxEnrollment !== undefined ? { maxEnrollment: input.maxEnrollment } : {}), updatedAt, gradebookGuardRevision: current.gradebookGuardRevision + 1 };
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw new ConflictException("A course offering with this tenant code already exists.");
      throw error;
    }
  }

  async activateOffering(offeringId: string, input: CourseOfferingLifecycleInput): Promise<AcademicCourseOfferingDocument> {
    validateCourseOfferingLifecycle(input);
    await this.authorize("academic.course-offering.activate", { type: "course-offering", id: offeringId });
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const current = await this.offerings.findOne({ _id: offeringId }, session);
      if (!current) throw new NotFoundException("Course offering was not found.");
      if (current.status !== "draft") throw new ConflictException("Only draft course offerings can be activated.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The course offering changed. Reload and retry.");
      await this.activeCourse(current.courseId, session);
      await this.activeOrganization(current.organizationId, session);
      await this.termReference(current.academicTermId, session);
      const updated = await this.updateOfferingState(current, "active", input.expectedUpdatedAt, session);
      await this.ensureOfferingResource(updated, context.subjectId, session);
      await this.outbox.append({
        eventType: "academic.course-offering.activated",
        schemaVersion: 1,
        aggregateType: "course-offering",
        aggregateId: offeringId,
        payload: { courseOfferingId: offeringId, actorSubjectId: context.subjectId }
      }, session);
      return updated;
    });
  }

  async closeOffering(offeringId: string, input: CourseOfferingLifecycleInput): Promise<AcademicCourseOfferingDocument> {
    validateCourseOfferingLifecycle(input);
    await this.authorize("academic.course-offering.close", { type: "course-offering", id: offeringId });
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const current = await this.offerings.findOne({ _id: offeringId }, session);
      if (!current) throw new NotFoundException("Course offering was not found.");
      if (current.status !== "active") throw new ConflictException("Only active course offerings can be closed.");
      const reference = await this.termReference(current.academicTermId, session);
      const updated = await this.updateOfferingState(current, "closed", input.expectedUpdatedAt, session);
      await this.termDependencies.release({
        calendarId: reference.calendar._id,
        termCode: reference.termCode,
        dependencyType: "course-offering",
        dependencyId: offeringId
      }, session);
      await this.outbox.append({
        eventType: "academic.course-offering.closed",
        schemaVersion: 1,
        aggregateType: "course-offering",
        aggregateId: offeringId,
        payload: { courseOfferingId: offeringId, actorSubjectId: context.subjectId }
      }, session);
      return updated;
    });
  }

  async completeOffering(offeringId: string, input: CourseOfferingLifecycleInput): Promise<AcademicCourseOfferingDocument> {
    validateCourseOfferingLifecycle(input);
    await this.authorize("academic.course-offering.complete", { type: "course-offering", id: offeringId });
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const current = await this.offerings.findOne({ _id: offeringId }, session);
      if (!current) throw new NotFoundException("Course offering was not found.");
      if (current.status !== "closed") throw new ConflictException("Only closed course offerings can be completed.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The course offering changed. Reload and retry.");
      const reference = await this.termReference(current.academicTermId, session, true);
      const term = reference.calendar.terms.find(candidate => candidate.code === reference.termCode);
      if (!term || term.status !== "completed") throw new ConflictException("The academic term must be completed before the course offering can be completed.");
      const updated = await this.updateOfferingState(current, "completed", input.expectedUpdatedAt, session);
      await this.termDependencies.release({
        calendarId: reference.calendar._id,
        termCode: reference.termCode,
        dependencyType: "course-offering",
        dependencyId: offeringId
      }, session);
      await this.outbox.append({
        eventType: "academic.course-offering.completed",
        schemaVersion: 1,
        aggregateType: "course-offering",
        aggregateId: offeringId,
        payload: { courseOfferingId: offeringId, actorSubjectId: context.subjectId }
      }, session);
      return updated;
    });
  }

  async cancelOffering(offeringId: string, input: CourseOfferingLifecycleInput): Promise<AcademicCourseOfferingDocument> {
    validateCourseOfferingLifecycle(input, true);
    await this.authorize("academic.course-offering.cancel", { type: "course-offering", id: offeringId });
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const current = await this.offerings.findOne({ _id: offeringId }, session);
      if (!current) throw new NotFoundException("Course offering was not found.");
      if (current.status !== "draft") throw new ConflictException("Only draft course offerings can be cancelled; active offerings must be closed and completed.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The course offering changed. Reload and retry.");
      const enrollment = await this.institutionalResources.find({
        resourceType: "enrollment", parentResourceType: "course_offering", parentResourceId: offeringId, status: "active"
      }, session).limit(1).toArray();
      if (enrollment.length) throw new ConflictException("A course offering with active enrollments cannot be cancelled.");
      const reference = await this.termReference(current.academicTermId, session);
      const updated = await this.updateOfferingState(current, "cancelled", input.expectedUpdatedAt, session);
      await this.termDependencies.release({
        calendarId: reference.calendar._id,
        termCode: reference.termCode,
        dependencyType: "course-offering",
        dependencyId: offeringId
      }, session);
      await this.outbox.append({
        eventType: "academic.course-offering.cancelled",
        schemaVersion: 1,
        aggregateType: "course-offering",
        aggregateId: offeringId,
        payload: { courseOfferingId: offeringId, reason: input.reason?.trim(), actorSubjectId: context.subjectId }
      }, session);
      return updated;
    });
  }
}
