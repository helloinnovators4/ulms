import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, Optional, ServiceUnavailableException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { ClientSession, Filter } from "mongodb";
import { AuthorizationService } from "../authorization/authorization.service";
import { MongoService } from "../database/mongo.service";
import { OutboxWriter } from "../events/outbox-writer";
import { TenantContextService } from "../tenancy/tenant-context.service";
import { TenantMongoCollection, TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";
import { TenantMongoCollectionFactory } from "../tenancy/tenant-mongo-collection.factory";
import { AcademicCourseOfferingDocument } from "./course-offering.types";
import { AcademicCurriculumDocument } from "./curriculum.types";
import { AcademicCalendarDocument } from "./calendar.types";
import { AcademicTermDependencyService } from "./academic-term-dependency.service";

export const INSTITUTIONAL_RESOURCE_TYPES = [
  "student", "enrollment", "staff", "course_offering",
  "academic_program", "organization", "department", "faculty"
] as const;
export type InstitutionalResourceType = typeof INSTITUTIONAL_RESOURCE_TYPES[number];
export type InstitutionalResourceStatus = "active" | "archived";

export interface InstitutionalResourceDocument extends TenantOwnedDocument {
  _id: string;
  tenantId: string;
  resourceType: InstitutionalResourceType;
  resourceId: string;
  displayName: string;
  parentResourceType?: InstitutionalResourceType;
  parentResourceId?: string;
  studentResourceId?: string;
  status: InstitutionalResourceStatus;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateInstitutionalResourceInput {
  resourceType: InstitutionalResourceType;
  resourceId: string;
  displayName: string;
  parentResourceType?: InstitutionalResourceType;
  parentResourceId?: string;
  studentResourceId?: string;
}

interface TenantStudentIdentityLink extends TenantOwnedDocument {
  actorId: string;
  membershipId: string;
  studentResourceId: string;
  status: "ACTIVE" | "REVOKED";
  linkedAt: Date;
  linkedBy: string;
}

interface TenantStudentMembership extends TenantOwnedDocument {
  actorId: string;
  membershipId: string;
  status: "ACTIVE" | "SUSPENDED" | "REVOKED";
  roleIds: string[];
}

export interface CreateSelfEnrollmentInput {
  courseOfferingId: string;
}

export interface WithdrawSelfEnrollmentInput {
  expectedUpdatedAt: string;
  reason: string;
}

const IDENTIFIER = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PARENT_TYPES: Readonly<Record<InstitutionalResourceType, readonly InstitutionalResourceType[]>> = {
  student: ["academic_program", "organization", "faculty"],
  enrollment: ["course_offering"],
  staff: ["faculty", "department", "organization"],
  course_offering: ["academic_program", "department"],
  academic_program: ["faculty", "organization"],
  organization: ["organization"],
  department: ["organization", "faculty"],
  faculty: ["organization"]
};

@Injectable()
export class InstitutionalResourceService {
  constructor(
    private readonly mongo: MongoService,
    private readonly tenantContext: TenantContextService,
    private readonly authorization: AuthorizationService,
    private readonly outbox: OutboxWriter,
    private readonly collections: TenantMongoCollectionFactory,
    @Optional() private readonly termDependencies?: AcademicTermDependencyService
  ) {}

  private get resources(): TenantMongoCollection<InstitutionalResourceDocument> {
    return this.collections.forCollection<InstitutionalResourceDocument>("tenant_resource_registry");
  }

  private get offerings(): TenantMongoCollection<AcademicCourseOfferingDocument> {
    return this.collections.forCollection<AcademicCourseOfferingDocument>("academic_course_offerings");
  }

  private get curricula(): TenantMongoCollection<AcademicCurriculumDocument> {
    return this.collections.forCollection<AcademicCurriculumDocument>("academic_curricula");
  }

  private get calendars(): TenantMongoCollection<AcademicCalendarDocument> {
    return this.collections.forCollection<AcademicCalendarDocument>("academic_calendars");
  }

  private termDependencyReference(academicTermId: string): { calendarId: string; termCode: string } {
    const separator = academicTermId.indexOf(":");
    if (separator < 1 || separator === academicTermId.length - 1) {
      throw new ConflictException("The course offering academic-term reference is invalid.");
    }
    return { calendarId: academicTermId.slice(0, separator), termCode: academicTermId.slice(separator + 1) };
  }

  private async releaseEnrollmentTermDependency(
    enrollment: InstitutionalResourceDocument,
    session: ClientSession
  ): Promise<void> {
    if (!enrollment.parentResourceId) {
      throw new ConflictException("The enrolment is missing its course offering reference.");
    }
    const offering = await this.offerings.findOne({ _id: enrollment.parentResourceId }, session);
    if (!offering) throw new ConflictException("The enrolment's course offering could not be found.");
    const reference = this.termDependencyReference(offering.academicTermId);
    if (!this.termDependencies) throw new ServiceUnavailableException("Academic term dependency integration is unavailable.");
    await this.termDependencies.releaseIfRegistered({
      ...reference,
      dependencyType: "enrolment",
      dependencyId: enrollment._id
    }, session);
  }

  private get studentIdentityLinks(): TenantMongoCollection<TenantStudentIdentityLink> {
    return this.collections.forCollection<TenantStudentIdentityLink>("tenant_student_identity_links");
  }

  private get tenantMemberships(): TenantMongoCollection<TenantStudentMembership> {
    return this.collections.forCollection<TenantStudentMembership>("tenant_memberships");
  }

  private assertIdentifier(value: unknown, label: string): asserts value is string {
    if (typeof value !== "string" || !IDENTIFIER.test(value)) {
      throw new BadRequestException(`A valid ${label} is required.`);
    }
  }

  private assertType(value: unknown): asserts value is InstitutionalResourceType {
    if (typeof value !== "string" || !INSTITUTIONAL_RESOURCE_TYPES.includes(value as InstitutionalResourceType)) {
      throw new BadRequestException("A supported institutional resource type is required.");
    }
  }

  async list(input: {
    resourceType?: string;
    status?: string;
    parentResourceType?: string;
    parentResourceId?: string;
    limit?: string | number;
  } = {}): Promise<{ items: Array<Omit<InstitutionalResourceDocument, "createdBy" | "studentResourceId">>; limit: number }> {
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "institutional-resource-registry", tenantId: context.tenantId },
      "academic.resource.read",
      { requiredPermissions: ["academic.resource.read"] }
    );
    const filter: Filter<InstitutionalResourceDocument> = {};
    if (input.resourceType !== undefined) {
      this.assertType(input.resourceType);
      filter.resourceType = input.resourceType;
    }
    const status = input.status ?? "active";
    if (status !== "active" && status !== "archived" && status !== "all") {
      throw new BadRequestException("Resource status must be active, archived or all.");
    }
    if (status !== "all") filter.status = status;
    if ((input.parentResourceType === undefined) !== (input.parentResourceId === undefined)) {
      throw new BadRequestException("Parent resource type and identifier must be supplied together.");
    }
    if (input.parentResourceType !== undefined) {
      this.assertType(input.parentResourceType);
      this.assertIdentifier(input.parentResourceId, "parent resource identifier");
      filter.parentResourceType = input.parentResourceType;
      filter.parentResourceId = input.parentResourceId;
    }
    const limit = input.limit === undefined ? 50 : Number(input.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException("Resource list limit must be an integer from 1 to 100.");
    }
    const items = await this.resources.find(filter).sort({ displayName: 1, _id: 1 }).limit(limit)
      .project({ createdBy: 0, studentResourceId: 0 }).toArray();
    return { items, limit };
  }

  async create(input: CreateInstitutionalResourceInput): Promise<Omit<InstitutionalResourceDocument, "createdBy" | "studentResourceId">> {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new BadRequestException("A resource registration object is required.");
    }
    this.assertType(input.resourceType);
    this.assertIdentifier(input.resourceId, "resource identifier");
    const displayName = typeof input.displayName === "string" ? input.displayName.trim() : "";
    if (!displayName || displayName.length > 200) {
      throw new BadRequestException("Resource display name must contain 1 to 200 characters.");
    }
    const hasStudentLink = input.studentResourceId !== undefined;
    if (input.resourceType === "enrollment" && !hasStudentLink) {
      throw new BadRequestException("Every enrollment must link to an explicit student resource in the active tenant.");
    }
    if (hasStudentLink) {
      this.assertIdentifier(input.studentResourceId, "student resource identifier");
      if (input.resourceType !== "enrollment") {
        throw new ConflictException("Only an enrollment can carry a student identity link.");
      }
    }
    const hasParentType = input.parentResourceType !== undefined;
    const hasParentId = input.parentResourceId !== undefined;
    if (input.resourceType === "enrollment" && (!hasParentType || input.parentResourceType !== "course_offering")) {
      throw new BadRequestException("An enrollment must be registered under its course offering.");
    }
    if (hasParentType !== hasParentId) {
      throw new BadRequestException("Parent resource type and identifier must be supplied together.");
    }
    if (hasParentType) {
      this.assertType(input.parentResourceType);
      this.assertIdentifier(input.parentResourceId, "parent resource identifier");
      if (!PARENT_TYPES[input.resourceType].includes(input.parentResourceType)) {
        throw new ConflictException("The selected parent resource type is not valid for this resource type.");
      }
    }

    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "institutional-resource-registry", tenantId: context.tenantId },
      "academic.resource.create",
      { requiredPermissions: ["academic.resource.create"] }
    );

    const created = await this.mongo.withTransaction(async (session) => {
      if (input.resourceType === "enrollment") {
        const offering = await this.offerings.findOne({
          _id: input.parentResourceId!, status: "active"
        }, session);
        if (!offering) throw new ConflictException("New enrolments can be registered only against an active course offering.");
        const duplicate = await this.resources.findOne({
          resourceType: "enrollment",
          parentResourceType: "course_offering",
          parentResourceId: input.parentResourceId!,
          studentResourceId: input.studentResourceId!,
          status: "active"
        }, session);
        if (duplicate) throw new ConflictException("This student is already actively enrolled in the selected course offering.");
      }
      if (hasParentType) {
        const parent = await this.resources.findOne({
          resourceType: input.parentResourceType!,
          resourceId: input.parentResourceId!,
          status: "active"
        }, session);
        if (!parent) throw new NotFoundException("An active parent resource was not found in this tenant.");
        // Serialize child registration with parent archival to prevent an orphaned child.
        const touched = await this.resources.updateOne(
          { _id: parent._id, status: "active", updatedAt: parent.updatedAt },
          { $set: { updatedAt: new Date(Math.max(Date.now(), parent.updatedAt.getTime() + 1)) } },
          session
        );
        if (touched.modifiedCount !== 1) {
          throw new ConflictException("The parent resource changed; reload and retry.");
        }
      }
      if (hasStudentLink) {
        const student = await this.resources.findOne({
          resourceType: "student",
          resourceId: input.studentResourceId!,
          status: "active"
        }, session);
        if (!student) throw new NotFoundException("An active student resource was not found in this tenant.");
        const touched = await this.resources.updateOne(
          { _id: student._id, status: "active", updatedAt: student.updatedAt },
          { $set: { updatedAt: new Date(Math.max(Date.now(), student.updatedAt.getTime() + 1)) } },
          session
        );
        if (touched.modifiedCount !== 1) {
          throw new ConflictException("The student resource changed; reload and retry.");
        }
      }
      const now = new Date();
      const resource: InstitutionalResourceDocument = {
        _id: randomUUID(),
        tenantId: context.tenantId,
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        displayName,
        ...(hasParentType ? {
          parentResourceType: input.parentResourceType!,
          parentResourceId: input.parentResourceId!
        } : {}),
        ...(hasStudentLink ? { studentResourceId: input.studentResourceId! } : {}),
        status: "active",
        createdBy: context.subjectId,
        createdAt: now,
        updatedAt: now
      };
      try {
        await this.resources.insertOne(resource, session);
      } catch (error) {
        if ((error as { code?: number }).code === 11000) {
          throw new ConflictException("This resource is already registered in the active tenant.");
        }
        throw error;
      }
      await this.outbox.append({
        eventType: "academic.resource.registered",
        schemaVersion: 1,
        aggregateType: "institutional-resource",
        aggregateId: resource._id,
        payload: {
          resourceType: resource.resourceType,
          resourceId: resource.resourceId,
          actorSubjectId: context.subjectId,
          parentResourceType: resource.parentResourceType ?? null,
          parentResourceId: resource.parentResourceId ?? null,
          studentResourceId: resource.studentResourceId ?? null
        }
      }, session);
      const { createdBy: _createdBy, studentResourceId: _studentResourceId, ...safeResource } = resource;
      return safeResource;
    });
    return created;
  }

  private async resolveAuthenticatedStudent(session: ClientSession): Promise<InstitutionalResourceDocument> {
    const context = this.tenantContext.require();
    const membership = await this.tenantMemberships.findOne({
      actorId: context.actorId, membershipId: context.membershipId, status: "ACTIVE"
    }, session);
    if (!membership || membership.tenantId !== context.tenantId ||
        !Array.isArray(membership.roleIds) || !membership.roleIds.includes("student")) {
      throw new ForbiddenException("An active student tenant membership is required for self-service enrolment.");
    }
    const links = await this.studentIdentityLinks.find({
      actorId: context.actorId, membershipId: context.membershipId, status: "ACTIVE"
    }, session).limit(2).toArray();
    if (links.length === 0) throw new NotFoundException("No active student record is linked to this tenant account.");
    if (links.length !== 1 || links[0].tenantId !== context.tenantId ||
        links[0].actorId !== context.actorId || links[0].membershipId !== context.membershipId || !IDENTIFIER.test(links[0].studentResourceId) ||
        !(links[0].linkedAt instanceof Date) || !Number.isFinite(links[0].linkedAt.getTime()) ||
        !IDENTIFIER.test(links[0].linkedBy)) {
      throw new ServiceUnavailableException("The active student identity link is ambiguous or invalid.");
    }
    const student = await this.resources.findOne({
      resourceType: "student", resourceId: links[0].studentResourceId, status: "active"
    }, session);
    if (!student) throw new NotFoundException("The linked active student record was not found in this tenant.");
    return student;
  }

  private async eligibleCourseIdsForStudent(student: InstitutionalResourceDocument, session: ClientSession): Promise<Set<string>> {
    if (student.parentResourceType !== "academic_program" || !student.parentResourceId) {
      throw new ForbiddenException("The student record must be assigned to an active academic programme before self-service registration.");
    }
    const program = await this.resources.findOne({
      resourceType: "academic_program", resourceId: student.parentResourceId, status: "active"
    }, session);
    if (!program) throw new ConflictException("The student's academic programme is not active in this tenant.");
    const versions = await this.curricula.find({
      programId: student.parentResourceId, status: "published"
    }, session).sort({ version: -1 }).limit(2).toArray();
    const today = new Date().toISOString().slice(0, 10);
    const effective = versions.filter(version =>
      version.effectiveFrom <= today && (!version.effectiveTo || version.effectiveTo >= today)
    );
    if (effective.length !== 1) {
      throw new ConflictException("Exactly one published curriculum version must be effective for the student's academic programme.");
    }
    return new Set(effective[0].requirements.map(requirement => requirement.courseId));
  }

  private async assertRegistrationWindowOpen(offering: AcademicCourseOfferingDocument, session: ClientSession): Promise<void> {
    const separator = offering.academicTermId.lastIndexOf(":");
    if (separator < 1 || separator === offering.academicTermId.length - 1) {
      throw new ConflictException("The course offering does not reference a valid academic calendar term.");
    }
    const calendarId = offering.academicTermId.slice(0, separator);
    const termCode = offering.academicTermId.slice(separator + 1);
    const calendar = await this.calendars.findOne({ _id: calendarId, status: "published" }, session);
    if (!calendar) throw new ConflictException("The published academic calendar for this course offering is unavailable.");
    const term = calendar.terms.find(candidate => candidate.code === termCode);
    if (!term || term.status === "completed" || term.status === "cancelled") {
      throw new ConflictException("The academic term for this course offering is not open for registration.");
    }
    const hasStart = term.registrationStartDate !== undefined;
    const hasEnd = term.registrationEndDate !== undefined;
    if (hasStart !== hasEnd ||
        (hasStart && !(term.registrationStartDate instanceof Date)) ||
        (hasEnd && !(term.registrationEndDate instanceof Date))) {
      throw new ServiceUnavailableException("The academic term registration window is incomplete or invalid; contact the academic administrator.");
    }
    if (!hasStart) return;
    if (!Number.isFinite(term.registrationStartDate!.getTime()) || !Number.isFinite(term.registrationEndDate!.getTime()) ||
        term.registrationStartDate!.getTime() > term.registrationEndDate!.getTime()) {
      throw new ServiceUnavailableException("The academic term registration window is invalid; contact the academic administrator.");
    }
    let localToday: string;
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: calendar.timezone, year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(new Date());
      const part = (type: string) => parts.find(item => item.type === type)?.value;
      const year = part("year"), month = part("month"), day = part("day");
      if (!year || !month || !day) throw new Error("Missing calendar date parts.");
      localToday = year + "-" + month + "-" + day;
    } catch {
      throw new ServiceUnavailableException("The academic calendar timezone is invalid; contact the academic administrator.");
    }
    const start = term.registrationStartDate!.toISOString().slice(0, 10);
    const end = term.registrationEndDate!.toISOString().slice(0, 10);
    if (localToday < start) throw new ConflictException("Registration for this academic term has not opened yet.");
    if (localToday > end) throw new ConflictException("The registration window for this academic term has closed.");
  }

  async listMyAvailableOfferings() {
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const student = await this.resolveAuthenticatedStudent(session);
      await this.authorization.assertCurrentAllowed(
        { type: "student", id: student.resourceId, tenantId: context.tenantId, attributes: { status: student.status } },
        "academic.enrollment.self.read",
        { requiredPermissions: ["academic.enrollment.self.read"], conditions: [{ path: "resource.attributes.status", operator: "equals", value: "active" }] }
      );
      const eligibleCourseIds = await this.eligibleCourseIdsForStudent(student, session);
      const offerings = await this.offerings.find({
        status: "active",
        courseId: { $in: [...eligibleCourseIds] }
      }, session).sort({ code: 1, _id: 1 }).limit(100).toArray();
      const items: AcademicCourseOfferingDocument[] = [];
      for (const offering of offerings) {
        try {
          await this.assertRegistrationWindowOpen(offering, session);
          if (typeof offering.maxEnrollment === "number") {
            const activeEnrollments = await this.resources.find({
              resourceType: "enrollment",
              parentResourceType: "course_offering",
              parentResourceId: offering._id,
              status: "active"
            }, session).limit(offering.maxEnrollment).toArray();
            if (activeEnrollments.length >= offering.maxEnrollment) continue;
          }
          items.push(offering);
        } catch (error) {
          if (!(error instanceof ConflictException)) throw error;
        }
      }
      await this.outbox.append({
        eventType: "academic.enrollment.self.offerings.listed",
        schemaVersion: 1,
        aggregateType: "student-record",
        aggregateId: student.resourceId,
        payload: { offeringCount: items.length, actorSubjectId: context.subjectId }
      }, session);
      return {
        items: items.map(offering => ({
          _id: offering._id, tenantId: offering.tenantId, code: offering.code, title: offering.title,
          courseId: offering.courseId, academicTermId: offering.academicTermId,
          organizationId: offering.organizationId, status: offering.status,
          gradebookGuardRevision: offering.gradebookGuardRevision,
          createdAt: offering.createdAt.toISOString(), updatedAt: offering.updatedAt.toISOString()
        })),
        limit: 100
      };
    });
  }

  private studentEnrollmentProjection(item: InstitutionalResourceDocument) {
    return {
      resourceId: item.resourceId,
      displayName: item.displayName,
      parentResourceType: item.parentResourceType,
      parentResourceId: item.parentResourceId,
      status: item.status,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString()
    };
  }

  async listMyEnrollments() {
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const student = await this.resolveAuthenticatedStudent(session);
      await this.authorization.assertCurrentAllowed(
        { type: "student", id: student.resourceId, tenantId: context.tenantId, attributes: { status: student.status } },
        "academic.enrollment.self.read",
        { requiredPermissions: ["academic.enrollment.self.read"], conditions: [{ path: "resource.attributes.status", operator: "equals", value: "active" }] }
      );
      const items = await this.resources.find({
        resourceType: "enrollment", studentResourceId: student.resourceId
      }, session).sort({ createdAt: -1, resourceId: 1 }).limit(100).toArray();
      await this.outbox.append({
        eventType: "academic.enrollment.self.listed",
        schemaVersion: 1,
        aggregateType: "student-record",
        aggregateId: student.resourceId,
        payload: { resultCount: items.length, actorSubjectId: context.subjectId }
      }, session);
      return { items: items.map(item => this.studentEnrollmentProjection(item)), limit: 100 };
    });
  }

  async createMyEnrollment(input: CreateSelfEnrollmentInput) {
    if (!input || typeof input !== "object" || Array.isArray(input) ||
        Object.keys(input).some(key => key !== "courseOfferingId")) {
      throw new BadRequestException("A course offering identifier is required for self-service enrolment.");
    }
    this.assertIdentifier(input.courseOfferingId, "course offering identifier");
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const student = await this.resolveAuthenticatedStudent(session);
      await this.authorization.assertCurrentAllowed(
        { type: "student", id: student.resourceId, tenantId: context.tenantId, attributes: { status: student.status } },
        "academic.enrollment.self.register",
        { requiredPermissions: ["academic.enrollment.self.register"], conditions: [{ path: "resource.attributes.status", operator: "equals", value: "active" }] }
      );
      const eligibleCourseIds = await this.eligibleCourseIdsForStudent(student, session);
      const offering = await this.offerings.findOne({ _id: input.courseOfferingId, status: "active" }, session);
      if (!offering) throw new ConflictException("Self-service enrolment is available only for an active course offering.");
      if (!eligibleCourseIds.has(offering.courseId)) {
        throw new ForbiddenException("The selected course is not part of the student's currently effective published programme curriculum.");
      }
      await this.assertRegistrationWindowOpen(offering, session);
      const parent = await this.resources.findOne({
        resourceType: "course_offering", resourceId: offering._id, status: "active"
      }, session);
      if (!parent) throw new ConflictException("The active course offering is not registered in the institutional resource registry.");
      const duplicate = await this.resources.findOne({
        resourceType: "enrollment",
        parentResourceType: "course_offering",
        parentResourceId: offering._id,
        studentResourceId: student.resourceId,
        status: "active"
      }, session);
      if (duplicate) throw new ConflictException("You are already actively enrolled in this course offering.");
      const parentTouch = await this.resources.updateOne(
        { _id: parent._id, status: "active", updatedAt: parent.updatedAt },
        { $set: { updatedAt: new Date(Math.max(Date.now(), parent.updatedAt.getTime() + 1)) } },
        session
      );
      if (parentTouch.modifiedCount !== 1) throw new ConflictException("The course offering changed; reload and retry.");
      if (typeof offering.maxEnrollment === "number") {
        const activeEnrollments = await this.resources.find({
          resourceType: "enrollment", parentResourceType: "course_offering",
          parentResourceId: offering._id, status: "active"
        }, session).limit(offering.maxEnrollment).toArray();
        if (activeEnrollments.length >= offering.maxEnrollment) {
          throw new ConflictException("This course offering has reached its registration capacity.");
        }
      }
      const studentTouch = await this.resources.updateOne(
        { _id: student._id, status: "active", updatedAt: student.updatedAt },
        { $set: { updatedAt: new Date(Math.max(Date.now(), student.updatedAt.getTime() + 1)) } },
        session
      );
      if (studentTouch.modifiedCount !== 1) throw new ConflictException("The student record changed; reload and retry.");
      const now = new Date();
      const enrollment: InstitutionalResourceDocument = {
        _id: randomUUID(),
        tenantId: context.tenantId,
        resourceType: "enrollment",
        resourceId: randomUUID(),
        displayName: student.displayName + " — " + (offering.code || offering._id),
        parentResourceType: "course_offering",
        parentResourceId: offering._id,
        studentResourceId: student.resourceId,
        status: "active",
        createdBy: context.subjectId,
        createdAt: now,
        updatedAt: now
      };
      try {
        await this.resources.insertOne(enrollment, session);
      } catch (error) {
        if ((error as { code?: number }).code === 11000) {
          throw new ConflictException("You are already actively enrolled in this course offering.");
        }
        throw error;
      }
      const termReference = this.termDependencyReference(offering.academicTermId);
      if (!this.termDependencies) throw new ServiceUnavailableException("Academic term dependency integration is unavailable.");
      await this.termDependencies.register({
        ...termReference,
        dependencyType: "enrolment",
        dependencyId: enrollment._id
      }, session);
      await this.outbox.append({
        eventType: "academic.enrollment.self.registered",
        schemaVersion: 1,
        aggregateType: "student-enrollment",
        aggregateId: enrollment._id,
        payload: {
          courseOfferingId: offering._id,
          enrollmentId: enrollment.resourceId,
          actorSubjectId: context.subjectId
        }
      }, session);
      return this.studentEnrollmentProjection(enrollment);
    });
  }

  async withdrawMyEnrollment(enrollmentId: string, input: WithdrawSelfEnrollmentInput) {
    this.assertIdentifier(enrollmentId, "enrolment identifier");
    if (!input || typeof input !== "object" || Array.isArray(input) ||
        Object.keys(input).some(key => key !== "expectedUpdatedAt" && key !== "reason") ||
        typeof input.expectedUpdatedAt !== "string" ||
        !Number.isFinite(Date.parse(input.expectedUpdatedAt)) ||
        new Date(input.expectedUpdatedAt).toISOString() !== input.expectedUpdatedAt ||
        typeof input.reason !== "string" || input.reason.trim().length < 5 || input.reason.trim().length > 500) {
      throw new BadRequestException("Withdrawing an enrolment requires a 5–500 character reason and the current canonical updatedAt value.");
    }
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      const student = await this.resolveAuthenticatedStudent(session);
      await this.authorization.assertCurrentAllowed(
        { type: "student", id: student.resourceId, tenantId: context.tenantId, attributes: { status: student.status } },
        "academic.enrollment.self.withdraw",
        { requiredPermissions: ["academic.enrollment.self.withdraw"], conditions: [{ path: "resource.attributes.status", operator: "equals", value: "active" }] }
      );
      const current = await this.resources.findOne({
        resourceType: "enrollment",
        resourceId: enrollmentId,
        studentResourceId: student.resourceId,
        status: "active"
      }, session);
      if (!current) throw new NotFoundException("An active enrolment linked to your student record was not found.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
        throw new ConflictException("The enrolment changed; reload the current registration before withdrawing.");
      }
      const updatedAt = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const updated = await this.resources.updateOne(
        { _id: current._id, studentResourceId: student.resourceId, status: "active", updatedAt: current.updatedAt },
        { $set: { status: "archived", updatedAt } },
        session
      );
      if (updated.modifiedCount !== 1) throw new ConflictException("The enrolment changed concurrently; reload and retry.");
      await this.releaseEnrollmentTermDependency(current, session);
      await this.outbox.append({
        eventType: "academic.enrollment.self.withdrawn",
        schemaVersion: 1,
        aggregateType: "student-enrollment",
        aggregateId: current._id,
        payload: {
          courseOfferingId: current.parentResourceId,
          enrollmentId: current.resourceId,
          actorSubjectId: context.subjectId,
          reason: input.reason.trim()
        }
      }, session);
      return this.studentEnrollmentProjection({ ...current, status: "archived", updatedAt });
    });
  }

  async archive(resourceType: string, resourceId: string, input?: { reason?: string; expectedUpdatedAt?: string }): Promise<{ resourceType: InstitutionalResourceType; resourceId: string; status: "archived"; updatedAt: string }> {
    this.assertType(resourceType);
    this.assertIdentifier(resourceId, "resource identifier");
    if (resourceType === "enrollment") {
      if (!input || Object.keys(input).some(key => key !== "reason" && key !== "expectedUpdatedAt") ||
          typeof input.reason !== "string" || input.reason.trim().length < 5 || input.reason.trim().length > 500 ||
          typeof input.expectedUpdatedAt !== "string" || !Number.isFinite(Date.parse(input.expectedUpdatedAt)) ||
          new Date(input.expectedUpdatedAt).toISOString() !== input.expectedUpdatedAt) {
        throw new BadRequestException("Withdrawing an enrolment requires a 5–500 character reason and the current canonical updatedAt value.");
      }
    }
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "institutional-resource-registry", tenantId: context.tenantId },
      "academic.resource.archive",
      { requiredPermissions: ["academic.resource.archive"] }
    );
    return this.mongo.withTransaction(async (session) => {
      const current = await this.resources.findOne({ resourceType, resourceId }, session);
      if (!current) throw new NotFoundException("Institutional resource was not found.");
      if (current.status !== "active") throw new ConflictException("Only active resources can be archived.");
      if (input?.expectedUpdatedAt !== undefined && current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
        throw new ConflictException("The resource changed. Reload the latest record before archiving.");
      }
      if (resourceType === "student") {
        const linkedEnrollment = await this.resources.findOne({
          resourceType: "enrollment",
          studentResourceId: resourceId,
          status: "active"
        }, session);
        if (linkedEnrollment) {
          throw new ConflictException("A student with active linked enrollments cannot be archived.");
        }
      }
      const child = await this.resources.findOne({
        parentResourceType: resourceType,
        parentResourceId: resourceId,
        status: "active"
      }, session);
      if (child) throw new ConflictException("A resource with active child resources cannot be archived.");
      const updatedAt = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const updated = await this.resources.updateOne(
        { _id: current._id, status: "active", updatedAt: current.updatedAt },
        { $set: { status: "archived", updatedAt } },
        session
      );
      if (updated.modifiedCount !== 1) throw new ConflictException("Resource changed concurrently; reload and retry.");
      if (resourceType === "enrollment") await this.releaseEnrollmentTermDependency(current, session);
      await this.outbox.append({
        eventType: "academic.resource.archived",
        schemaVersion: 1,
        aggregateType: "institutional-resource",
        aggregateId: current._id,
        payload: { resourceType, resourceId, ...(input?.reason ? { reason: input.reason.trim() } : {}), actorSubjectId: context.subjectId }
      }, session);
      return { resourceType, resourceId, status: "archived" as const, updatedAt: updatedAt.toISOString() };
    });
  }
}
