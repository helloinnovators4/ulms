import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Filter } from "mongodb";
import { MongoDatabaseService } from "../database/mongo-database.service";
import { AdmissionsOutboxWriter } from "./admissions-outbox-writer";
import { AuthorizationService } from "../security/authorization.service";
import { TenantRequestContext } from "../security/tenant-request-context";
import { TenantScopedCollection, TenantDocument } from "../database/tenant-scoped-collection";
import { AuditEventService } from "../security/audit-event.service";
import {
  AdmissionApplicationDocument, AdmissionApplicationLifecycleInput, AdmissionApplicationWithdrawalInput, AdmissionDecisionInput,
  AdmissionsIntakeDocument, CreateAdmissionsIntakeInput, IntakeLifecycleInput,
  SubmitAdmissionApplicationInput
} from "./admissions.types";
import {
  validateAdmissionDecision, validateApplicationLifecycle, validateApplicationWithdrawal, validateCreateAdmissionsIntake,
  validateIntakeLifecycle, validateSubmitAdmissionApplication
} from "./admissions.validation";

interface ProgramResource extends TenantDocument {
  resourceType: 'program';
  resourceId: string;
  status: 'ACTIVE' | 'ARCHIVED';
  attributes: { code?: string; displayName?: string; revision?: number };
}

interface StudentRegistryResource extends TenantDocument {
  resourceType: 'student';
  resourceId: string;
  status: 'ACTIVE' | 'ARCHIVED';
  attributes: { displayName: string; parentResourceId: string; revision: number };
}

interface TenantStudentIdentityLink extends TenantDocument {
  actorId: string;
  membershipId: string;
  studentResourceId: string;
  status: "ACTIVE" | "REVOKED";
  linkedAt: Date;
  linkedBy: string;
}

interface TenantStudentMembership extends TenantDocument {
  actorId: string;
  membershipId: string;
  status: "ACTIVE" | "SUSPENDED" | "REVOKED";
  roleIds: string[];
  updatedAt?: Date;
}

@Injectable()
export class AdmissionsService {
  constructor(
    private readonly mongo: MongoDatabaseService,
    private readonly tenantContext: TenantRequestContext,
    private readonly authorization: AuthorizationService,
    private readonly outbox: AdmissionsOutboxWriter,
    private readonly audit: AuditEventService,
  ) {}

  private get intakes(): TenantScopedCollection<AdmissionsIntakeDocument> {
    return this.mongo.tenantCollection<AdmissionsIntakeDocument>("admissions_intakes", this.tenantContext);
  }
  private get applications(): TenantScopedCollection<AdmissionApplicationDocument> {
    return this.mongo.tenantCollection<AdmissionApplicationDocument>("admission_applications", this.tenantContext);
  }
  private get programs(): TenantScopedCollection<ProgramResource> {
    return this.mongo.tenantCollection<ProgramResource>("tenant_resource_registry", this.tenantContext);
  }

  private get studentResources(): TenantScopedCollection<StudentRegistryResource> {
    return this.mongo.tenantCollection<StudentRegistryResource>("tenant_resource_registry", this.tenantContext);
  }

  private get studentIdentityLinks(): TenantScopedCollection<TenantStudentIdentityLink> {
    return this.mongo.tenantCollection<TenantStudentIdentityLink>("tenant_student_identity_links", this.tenantContext);
  }

  private get tenantMemberships(): TenantScopedCollection<TenantStudentMembership> {
    return this.mongo.tenantCollection<TenantStudentMembership>("tenant_memberships", this.tenantContext);
  }

  private assertId(value: string, label: string): void {
    if (typeof value !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value)) {
      throw new BadRequestException(`A valid ${label} is required.`);
    }
  }

  private get context(): { tenantId: string; subjectId: string } {
    if (!this.tenantContext.isEstablished) throw new ForbiddenException('Verified tenant context is required');
    return { tenantId: this.tenantContext.tenantId, subjectId: this.tenantContext.actorId };
  }

  async listPrograms(limit = 100) {
    const context = this.context;
    await this.authorize('admissions-program-list', context.tenantId, 'admissions.intake.read');
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException('Programme limit must be from 1 to 100.');
    const rows = await this.programs.find({ resourceType: 'program', status: 'ACTIVE' })
      .sort({ resourceId: 1 }).limit(limit).toArray();
    return {
      items: rows.map(program => ({
        resourceType: 'academic_program',
        resourceId: program.resourceId,
        displayName: typeof program.attributes.displayName === 'string' && program.attributes.displayName.trim()
          ? program.attributes.displayName.trim()
          : typeof program.attributes.code === 'string' && program.attributes.code.trim()
            ? program.attributes.code.trim()
            : program.resourceId,
        status: 'active',
      })),
      limit,
    };
  }

  private async authorize(type: string, id: string, permission: string): Promise<void> {
    const context = this.context;
    const decision = await this.authorization.evaluate({
      action: permission,
      subject: {
        actorId: this.tenantContext.actorId,
        membershipId: this.tenantContext.membershipId,
        roleIds: [...this.tenantContext.roleIds],
      },
      context: { tenantId: context.tenantId },
      resource: { tenantId: context.tenantId, type, id, attributes: {} },
    });
    if (decision.outcome === 'FAILURE') {
      await this.audit.append({ action: 'admissions.authorization.failed', resourceType: type, resourceId: id, outcome: 'FAILURE' });
      throw new ServiceUnavailableException('Admissions authorization could not be completed');
    }
    if (!decision.allowed) {
      await this.audit.append({ action: 'admissions.authorization.denied', resourceType: type, resourceId: id, outcome: 'DENIED' });
      throw new ForbiddenException('The requested admissions action is not authorized');
    }
    await this.audit.append({ action: 'admissions.authorization.allowed', resourceType: type, resourceId: id, outcome: 'SUCCESS' });
  }

  async listIntakes(input: { programId?: string; status?: string; limit?: string | number } = {}) {
    const context = this.context;
    await this.authorize("admissions-intake-list", context.tenantId, "admissions.intake.read");
    const filter: Filter<AdmissionsIntakeDocument> = {};
    if (input.programId !== undefined) {
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(input.programId)) throw new BadRequestException("Invalid programme identifier.");
      filter.programId = input.programId;
    }
    if (input.status !== undefined) {
      if (!["draft", "open", "closed"].includes(input.status)) throw new BadRequestException("Invalid intake status.");
      filter.status = input.status as AdmissionsIntakeDocument["status"];
    }
    const limit = input.limit === undefined ? 50 : Number(input.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException("Limit must be from 1 to 100.");
    const items = await this.intakes.find(filter).sort({ opensAt: -1, _id: 1 }).limit(limit).toArray();
    return { items: items.map(item => this.intakeProjection(item)), limit };
  }

  async createIntake(input: CreateAdmissionsIntakeInput) {
    try { validateCreateAdmissionsIntake(input); } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid intake."); }
    const context = this.context;
    await this.authorize("admissions-intake", input.programId, "admissions.intake.create");
    return this.mongo.withTenantTransaction(async session => {
      const program = await this.programs.findOne({ resourceType: "program", resourceId: input.programId, status: "ACTIVE" }, { session });
      if (!program) throw new NotFoundException("An active academic programme was not found in this tenant.");
      const duplicate = await this.intakes.findOne({ programId: input.programId, code: input.code }, { session });
      if (duplicate) throw new ConflictException("This intake code already exists for the selected programme.");
      const now = new Date();
      const intake: AdmissionsIntakeDocument = {
        _id: randomUUID(), tenantId: context.tenantId, programId: input.programId,
        code: input.code, name: input.name.trim(), opensAt: new Date(input.opensAt), closesAt: new Date(input.closesAt),
        minimumQualificationScore: input.minimumQualificationScore,
        acceptedQualificationCodes: [...input.acceptedQualificationCodes],
        status: "draft", createdBy: context.subjectId, updatedBy: context.subjectId, createdAt: now, updatedAt: now
      };
      await this.intakes.insertOne(intake, { session });
      await this.outbox.append({
        eventType: "admissions.intake.created", schemaVersion: 1, aggregateType: "admissions-intake",
        aggregateId: intake._id, payload: { programId: intake.programId, code: intake.code, actorSubjectId: context.subjectId }
      }, session);
      return this.intakeProjection(intake);
    }).catch(error => {
      const code = error && typeof error === "object" && "code" in error
        ? (error as { code?: unknown }).code : undefined;
      if (code === 11000) throw new ConflictException("This intake code already exists for the selected programme.");
      throw error;
    });
  }

  async openIntake(intakeId: string, input: IntakeLifecycleInput) {
    this.assertId(intakeId, "intake identifier");
    try { validateIntakeLifecycle(input); } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid lifecycle input."); }
    await this.authorize("admissions-intake", intakeId, "admissions.intake.manage");
    const context = this.context;
    return this.mongo.withTenantTransaction(async session => {
      const current = await this.intakes.findOne({ _id: intakeId }, { session });
      if (!current) throw new NotFoundException("Admissions intake was not found.");
      if (current.status === "open") throw new ConflictException("The intake is already open.");
      if (current.status === "closed") throw new ConflictException("A closed intake cannot be reopened; create a new intake version.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The intake changed; reload before opening.");
      const now = new Date();
      if (now < current.opensAt || now >= current.closesAt) throw new ConflictException("The intake can open only within its configured application window.");
      const updatedAt = new Date(Math.max(now.getTime(), current.updatedAt.getTime() + 1));
      const result = await this.intakes.updateOne({ _id: intakeId, status: "draft", updatedAt: current.updatedAt },
        { $set: { status: "open", openedAt: now, openedBy: context.subjectId, updatedAt, updatedBy: context.subjectId } }, { session });
      if (result.modifiedCount !== 1) throw new ConflictException("The intake changed concurrently.");
      await this.outbox.append({ eventType: "admissions.intake.opened", schemaVersion: 1, aggregateType: "admissions-intake", aggregateId: intakeId,
        payload: { programId: current.programId, actorSubjectId: context.subjectId } }, session);
      return this.intakeProjection({ ...current, status: "open", openedAt: now, openedBy: context.subjectId, updatedAt, updatedBy: context.subjectId });
    });
  }

  async closeIntake(intakeId: string, input: IntakeLifecycleInput) {
    this.assertId(intakeId, "intake identifier");
    try { validateIntakeLifecycle(input); } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid lifecycle input."); }
    await this.authorize("admissions-intake", intakeId, "admissions.intake.manage");
    const context = this.context;
    return this.mongo.withTenantTransaction(async session => {
      const current = await this.intakes.findOne({ _id: intakeId }, { session });
      if (!current) throw new NotFoundException("Admissions intake was not found.");
      if (current.status !== "open") throw new ConflictException("Only an open intake can be closed.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The intake changed; reload before closing.");
      const now = new Date();
      const updatedAt = new Date(Math.max(now.getTime(), current.updatedAt.getTime() + 1));
      const result = await this.intakes.updateOne({ _id: intakeId, status: "open", updatedAt: current.updatedAt },
        { $set: { status: "closed", closedAt: now, closedBy: context.subjectId, updatedAt, updatedBy: context.subjectId } }, { session });
      if (result.modifiedCount !== 1) throw new ConflictException("The intake changed concurrently.");
      await this.outbox.append({ eventType: "admissions.intake.closed", schemaVersion: 1, aggregateType: "admissions-intake", aggregateId: intakeId,
        payload: { programId: current.programId, actorSubjectId: context.subjectId } }, session);
      return this.intakeProjection({ ...current, status: "closed", closedAt: now, closedBy: context.subjectId, updatedAt, updatedBy: context.subjectId });
    });
  }

  async submitApplication(input: SubmitAdmissionApplicationInput) {
    try { validateSubmitAdmissionApplication(input); } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid application."); }
    const context = this.context;
    await this.authorize("admission-application", input.intakeId, "admissions.application.submit");
    return this.mongo.withTenantTransaction(async session => {
      const intake = await this.intakes.findOne({ _id: input.intakeId, status: "open" }, { session });
      if (!intake) throw new ConflictException("Applications can be submitted only to an open intake.");
      const now = new Date();
      if (now < intake.opensAt || now >= intake.closesAt) throw new ConflictException("The configured application window is not currently open.");
      const program = await this.programs.findOne({ resourceType: "program", resourceId: intake.programId, status: "ACTIVE" }, { session });
      if (!program) throw new ConflictException("The academic programme is no longer active.");
      const existing = await this.applications.findOne({ intakeId: intake._id, applicantSubjectId: context.subjectId }, { session });
      if (existing) throw new ConflictException("An application already exists for this account and intake.");
      const eligibilityReasons: string[] = [];
      if (!intake.acceptedQualificationCodes.includes(input.qualificationCode)) eligibilityReasons.push("The prior qualification is not accepted for this intake.");
      if (input.qualificationScore < intake.minimumQualificationScore) eligibilityReasons.push("The qualification score is below the intake minimum.");
      const application: AdmissionApplicationDocument = {
        _id: randomUUID(), tenantId: context.tenantId, intakeId: intake._id, programId: intake.programId,
        applicantSubjectId: context.subjectId, applicantName: input.applicantName.trim(),
        contactEmail: input.contactEmail.trim().toLowerCase(), qualificationCode: input.qualificationCode,
        qualificationScore: input.qualificationScore,
        eligibilityStatus: eligibilityReasons.length === 0 ? "eligible" : "ineligible",
        eligibilityReasons, status: "submitted", submittedAt: now, createdAt: now, updatedAt: now
      };
      await this.applications.insertOne(application, { session });
      await this.outbox.append({ eventType: "admissions.application.submitted", schemaVersion: 1, aggregateType: "admission-application",
        aggregateId: application._id, payload: { intakeId: intake._id, programId: intake.programId, eligibilityStatus: application.eligibilityStatus, actorSubjectId: context.subjectId } }, session);
      return this.applicationProjection(application);
    }).catch(error => {
      const code = error && typeof error === "object" && "code" in error
        ? (error as { code?: unknown }).code : undefined;
      if (code === 11000) throw new ConflictException("An application already exists for this account and intake.");
      throw error;
    });
  }

  async listApplications(input: { intakeId?: string; status?: string; limit?: string | number } = {}) {
    const context = this.context;
    await this.authorize("admission-application-list", context.tenantId, "admissions.application.read");
    const filter: Filter<AdmissionApplicationDocument> = {};
    if (input.intakeId !== undefined) {
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(input.intakeId)) throw new BadRequestException("Invalid intake identifier.");
      filter.intakeId = input.intakeId;
    }
    if (input.status !== undefined) {
      if (!["submitted", "under_review", "accepted", "rejected", "withdrawn"].includes(input.status)) throw new BadRequestException("Invalid application status.");
      filter.status = input.status as AdmissionApplicationDocument["status"];
    }
    const limit = input.limit === undefined ? 50 : Number(input.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException("Limit must be from 1 to 100.");
    const items = await this.applications.find(filter).sort({ submittedAt: 1, _id: 1 }).limit(limit).toArray();
    return { items: items.map(item => this.applicationProjection(item)), limit };
  }

  async listMyApplications(input: { limit?: string | number } = {}) {
    const context = this.context;
    await this.authorize("admission-application-self-list", context.subjectId, "admissions.application.self.read");
    const limit = input.limit === undefined ? 50 : Number(input.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException("Limit must be from 1 to 100.");
    const items = await this.applications.find({ applicantSubjectId: context.subjectId }).sort({ submittedAt: -1, _id: 1 }).limit(limit).toArray();
    return { items: items.map(item => this.applicationProjection(item)), limit };
  }

  async startReview(applicationId: string, input: AdmissionApplicationLifecycleInput) {
    this.assertId(applicationId, "application identifier");
    try { validateApplicationLifecycle(input); } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid review input."); }
    await this.authorize("admission-application", applicationId, "admissions.application.review");
    const context = this.context;
    return this.mongo.withTenantTransaction(async session => {
      const current = await this.applications.findOne({ _id: applicationId }, { session });
      if (!current) throw new NotFoundException("Admission application was not found.");
      if (current.applicantSubjectId === context.subjectId) throw new ForbiddenException("Applicants cannot review their own applications.");
      if (current.status !== "submitted") throw new ConflictException("Only a submitted application can enter review.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The application changed; reload before review.");
      const now = new Date();
      const updatedAt = new Date(Math.max(now.getTime(), current.updatedAt.getTime() + 1));
      const result = await this.applications.updateOne({ _id: applicationId, status: "submitted", updatedAt: current.updatedAt },
        { $set: { status: "under_review", reviewStartedAt: now, reviewStartedBy: context.subjectId, updatedAt } }, { session });
      if (result.modifiedCount !== 1) throw new ConflictException("The application changed concurrently.");
      await this.outbox.append({ eventType: "admissions.application.review.started", schemaVersion: 1, aggregateType: "admission-application",
        aggregateId: applicationId, payload: { intakeId: current.intakeId, actorSubjectId: context.subjectId } }, session);
      return this.applicationProjection({ ...current, status: "under_review", reviewStartedAt: now, reviewStartedBy: context.subjectId, updatedAt });
    });
  }

  async decideApplication(applicationId: string, input: AdmissionDecisionInput) {
    this.assertId(applicationId, "application identifier");
    try { validateAdmissionDecision(input); } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid decision."); }
    await this.authorize("admission-application", applicationId, "admissions.application.decide");
    const context = this.context;
    return this.mongo.withTenantTransaction(async session => {
      const current = await this.applications.findOne({ _id: applicationId }, { session });
      if (!current) throw new NotFoundException("Admission application was not found.");
      if (current.applicantSubjectId === context.subjectId) throw new ForbiddenException("Applicants cannot decide their own applications.");
      if (current.status !== "under_review") throw new ConflictException("Only an application under review can receive a decision.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The application changed; reload before deciding.");
      if (input.decision === "accepted" && current.eligibilityStatus !== "eligible") throw new ConflictException("An ineligible application cannot be accepted.");
      const now = new Date();
      const updatedAt = new Date(Math.max(now.getTime(), current.updatedAt.getTime() + 1));
      const result = await this.applications.updateOne({ _id: applicationId, status: "under_review", updatedAt: current.updatedAt },
        { $set: { status: input.decision, decidedAt: now, decidedBy: context.subjectId, decisionReason: input.reason.trim(), updatedAt } }, { session });
      if (result.modifiedCount !== 1) throw new ConflictException("The application changed concurrently.");
      await this.outbox.append({ eventType: "admissions.application.decision.recorded", schemaVersion: 1, aggregateType: "admission-application",
        aggregateId: applicationId, payload: { intakeId: current.intakeId, decision: input.decision, actorSubjectId: context.subjectId, reason: input.reason.trim() } }, session);
      return this.applicationProjection({ ...current, status: input.decision, decidedAt: now, decidedBy: context.subjectId, decisionReason: input.reason.trim(), updatedAt });
    });
  }

  async withdrawApplication(applicationId: string, input: AdmissionApplicationWithdrawalInput) {
    this.assertId(applicationId, "application identifier");
    try { validateApplicationWithdrawal(input); } catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid withdrawal."); }
    const context = this.context;
    await this.authorize("admission-application-self", applicationId, "admissions.application.withdraw");
    return this.mongo.withTenantTransaction(async session => {
      const current = await this.applications.findOne({ _id: applicationId, applicantSubjectId: context.subjectId }, { session });
      if (!current) throw new NotFoundException("Your admission application was not found.");
      if (!["submitted", "under_review"].includes(current.status)) throw new ConflictException("Only a pending application can be withdrawn.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("The application changed; reload before withdrawing.");
      const now = new Date();
      const updatedAt = new Date(Math.max(now.getTime(), current.updatedAt.getTime() + 1));
      const result = await this.applications.updateOne({ _id: applicationId, applicantSubjectId: context.subjectId, status: current.status, updatedAt: current.updatedAt },
        { $set: { status: "withdrawn", withdrawnAt: now, withdrawalReason: input.reason.trim(), updatedAt } }, { session });
      if (result.modifiedCount !== 1) throw new ConflictException("The application changed concurrently.");
      await this.outbox.append({ eventType: "admissions.application.withdrawn", schemaVersion: 1, aggregateType: "admission-application",
        aggregateId: applicationId, payload: { intakeId: current.intakeId, actorSubjectId: context.subjectId, reason: input.reason.trim() } }, session);
      return this.applicationProjection({ ...current, status: "withdrawn", withdrawnAt: now, withdrawalReason: input.reason.trim(), updatedAt });
    });
  }


  /**
   * Complete the admissions-to-student registry hand-off for an applicant who
   * already has an authenticated, active student tenant membership. Identity
   * provider account creation and tenant-role grants remain governed by their
   * own identity workflows; this method never fabricates either.
   */
  async provisionAcceptedApplicationStudent(applicationId: string, input: { expectedUpdatedAt: string }) {
    this.assertId(applicationId, "application identifier");
    if (!input || typeof input !== "object" || Array.isArray(input) ||
        Object.keys(input).some(key => key !== "expectedUpdatedAt") ||
        typeof input.expectedUpdatedAt !== "string" ||
        !Number.isFinite(Date.parse(input.expectedUpdatedAt)) ||
        new Date(input.expectedUpdatedAt).toISOString() !== input.expectedUpdatedAt) {
      throw new BadRequestException("A canonical expectedUpdatedAt value is required to provision an accepted application.");
    }
    await this.authorize("admission-application", applicationId, "admissions.application.provision");
    const context = this.context;

    return this.mongo.withTenantTransaction(async session => {
      const application = await this.applications.findOne({ _id: applicationId }, { session });
      if (!application) throw new NotFoundException("Admission application was not found.");
      if (application.status !== "accepted") throw new ConflictException("Only an accepted admission application can be provisioned as a student.");
      // Replayed provisioning requests may carry the version used for the
      // original acceptance action. Permit that version only after a durable
      // hand-off marker exists; the identity-link reconciliation below still
      // verifies the active link and student record before returning success.
      if (application.updatedAt.toISOString() !== input.expectedUpdatedAt &&
          !application.provisionedStudentResourceId) {
        throw new ConflictException("The accepted application changed; refresh before provisioning.");
      }

      const memberships = await this.tenantMemberships.find({
        actorId: application.applicantSubjectId, status: "ACTIVE"
      }, { session }).limit(2).toArray();
      if (memberships.length !== 1 || memberships[0].tenantId !== context.tenantId ||
          memberships[0].actorId !== application.applicantSubjectId ||
          !memberships[0].membershipId || !Array.isArray(memberships[0].roleIds) ||
          !memberships[0].roleIds.includes("student")) {
        throw new ForbiddenException("An active student role membership in this tenant must be provisioned through the identity and access workflow before creating the student link.");
      }
      const membership = memberships[0];

      const program = await this.programs.findOne({
        resourceType: "program", resourceId: application.programId, status: "ACTIVE"
      }, { session });
      if (!program) throw new ConflictException("The accepted application's academic programme is no longer active.");

      if (application.provisionedStudentResourceId !== undefined &&
          (typeof application.provisionedStudentResourceId !== "string" || !application.provisionedStudentResourceId.trim() ||
           !(application.studentProvisionedAt instanceof Date) || !Number.isFinite(application.studentProvisionedAt.getTime()))) {
        throw new ServiceUnavailableException("The persisted student hand-off marker failed integrity validation.");
      }
      const existingLinks = await this.studentIdentityLinks.find({
        actorId: application.applicantSubjectId, status: "ACTIVE"
      }, { session }).limit(2).toArray();
      if (application.provisionedStudentResourceId && existingLinks.length === 0) {
        throw new ServiceUnavailableException("The application records a student hand-off but no active identity link exists; manual reconciliation is required.");
      }
      if (existingLinks.length > 1) throw new ServiceUnavailableException("The applicant has multiple active student identity links; manual identity reconciliation is required.");
      if (existingLinks.length === 1) {
        const link = existingLinks[0];
        if (link.tenantId !== context.tenantId || link.actorId !== application.applicantSubjectId ||
            link.membershipId !== membership.membershipId || typeof link.studentResourceId !== "string" ||
            !link.studentResourceId || !(link.linkedAt instanceof Date) ||
            !Number.isFinite(link.linkedAt.getTime()) || typeof link.linkedBy !== "string" || !link.linkedBy) {
          throw new ServiceUnavailableException("The existing student identity link failed integrity validation.");
        }
        const student = await this.studentResources.findOne({
          resourceType: "student", resourceId: link.studentResourceId, status: "ACTIVE"
        }, { session });
        if (!student) throw new ServiceUnavailableException("The existing student identity link has no active student record.");
        if (student.attributes.parentResourceId !== application.programId) {
          throw new ConflictException("The applicant is already linked to a student record in a different academic programme; reconcile the record before provisioning.");
        }
        if (application.provisionedStudentResourceId && application.provisionedStudentResourceId !== student.resourceId) {
          throw new ServiceUnavailableException("The application hand-off marker conflicts with the active student identity link.");
        }
        if (!application.provisionedStudentResourceId) {
          const provisionedAt = new Date(Math.max(Date.now(), application.updatedAt.getTime() + 1));
          const recorded = await this.applications.updateOne(
            { _id: application._id, status: "accepted", updatedAt: application.updatedAt },
            { $set: { provisionedStudentResourceId: student.resourceId, studentProvisionedAt: provisionedAt, updatedAt: provisionedAt } },
            { session }
          );
          if (recorded.modifiedCount !== 1) throw new ConflictException("The accepted application changed while recording its student hand-off.");
        }
        return {
          applicationId: application._id, programId: application.programId,
          studentResourceId: student.resourceId, studentDisplayName: student.attributes.displayName,
          provisioned: true, alreadyProvisioned: true
        };
      }

      const now = new Date();
      const membershipUpdatedAt = new Date(Math.max(now.getTime(), membership.updatedAt instanceof Date ? membership.updatedAt.getTime() + 1 : now.getTime()));
      const membershipFilter: Filter<TenantStudentMembership> = {
        actorId: membership.actorId, membershipId: membership.membershipId, status: "ACTIVE",
        ...(membership.updatedAt instanceof Date ? { updatedAt: membership.updatedAt } : { updatedAt: { $exists: false } })
      };
      const membershipTouch = await this.tenantMemberships.updateOne(
        membershipFilter,
        { $set: { updatedAt: membershipUpdatedAt } },
        { session }
      );
      if (membershipTouch.modifiedCount !== 1) throw new ConflictException("The applicant's student membership changed; refresh and retry provisioning.");

      const programRevision = Number.isInteger(program.attributes.revision) ? program.attributes.revision as number : 0;
      const programTouch = await this.programs.updateOne({
        resourceType: "program", resourceId: application.programId, status: "ACTIVE",
        $or: [
          { "attributes.revision": programRevision },
          { "attributes.revision": { $exists: false } }
        ]
      }, { $set: { "attributes.revision": programRevision + 1 } }, { session });
      if (programTouch.modifiedCount !== 1) throw new ConflictException("The academic programme changed; refresh and retry provisioning.");

      const student: StudentRegistryResource = {
        tenantId: context.tenantId,
        resourceType: "student",
        resourceId: randomUUID(),
        status: "ACTIVE",
        attributes: { displayName: application.applicantName, parentResourceId: application.programId, revision: 0 }
      };
      await this.studentResources.insertOne(student, { session });
      await this.studentIdentityLinks.insertOne({
        tenantId: context.tenantId,
        actorId: application.applicantSubjectId,
        membershipId: membership.membershipId,
        studentResourceId: student.resourceId,
        status: "ACTIVE",
        linkedAt: now,
        linkedBy: context.subjectId
      }, { session });
      await this.outbox.append({
        eventType: "admissions.application.student.provisioned",
        schemaVersion: 1,
        aggregateType: "admission-application",
        aggregateId: application._id,
        payload: {
          programId: application.programId, studentResourceId: student.resourceId,
          actorSubjectId: context.subjectId, applicantSubjectId: application.applicantSubjectId
        }
      }, session);

      const provisionedAt = new Date(Math.max(Date.now(), application.updatedAt.getTime() + 1));
      const recorded = await this.applications.updateOne(
        { _id: application._id, status: "accepted", updatedAt: application.updatedAt },
        { $set: { provisionedStudentResourceId: student.resourceId, studentProvisionedAt: provisionedAt, updatedAt: provisionedAt } },
        { session }
      );
      if (recorded.modifiedCount !== 1) throw new ConflictException("The accepted application changed while recording its student hand-off.");

      return {
        applicationId: application._id, programId: application.programId,
        studentResourceId: student.resourceId, studentDisplayName: student.attributes.displayName,
        provisioned: true, alreadyProvisioned: false
      };
    }).catch(error => {
      const code = error && typeof error === "object" && "code" in error ? (error as { code?: unknown }).code : undefined;
      if (code === 11000) throw new ConflictException("The applicant's student identity link was created concurrently; refresh and retry to verify the existing link.");
      throw error;
    });
  }

  private intakeProjection(item: AdmissionsIntakeDocument) {
    return {
      _id: item._id, programId: item.programId, code: item.code, name: item.name,
      opensAt: item.opensAt.toISOString(), closesAt: item.closesAt.toISOString(),
      minimumQualificationScore: item.minimumQualificationScore,
      acceptedQualificationCodes: [...item.acceptedQualificationCodes], status: item.status,
      createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString()
    };
  }

  private applicationProjection(item: AdmissionApplicationDocument) {
    return {
      _id: item._id, intakeId: item.intakeId, programId: item.programId,
      applicantName: item.applicantName, contactEmail: item.contactEmail,
      qualificationCode: item.qualificationCode, qualificationScore: item.qualificationScore,
      eligibilityStatus: item.eligibilityStatus, eligibilityReasons: [...item.eligibilityReasons],
      status: item.status, submittedAt: item.submittedAt.toISOString(), updatedAt: item.updatedAt.toISOString(),
      ...(item.reviewStartedAt ? { reviewStartedAt: item.reviewStartedAt.toISOString() } : {}),
      ...(item.decidedAt ? { decidedAt: item.decidedAt.toISOString() } : {}),
      ...(item.decisionReason ? { decisionReason: item.decisionReason } : {}),
      ...(item.withdrawalReason ? { withdrawalReason: item.withdrawalReason } : {}),
      ...(item.provisionedStudentResourceId ? { studentProvisioned: true } : {})
    };
  }
}
