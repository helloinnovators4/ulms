import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { AuthorizationService } from "../authorization/authorization.service";
import { MongoService } from "../database/mongo.service";
import { OutboxWriter } from "../events/outbox-writer";
import { TenantContextService } from "../tenancy/tenant-context.service";
import { TenantMongoCollection, TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";
import { TenantMongoCollectionFactory } from "../tenancy/tenant-mongo-collection.factory";
import { AcademicCourseDocument } from "./course-offering.types";
import { AcademicCurriculumDocument, CreateCurriculumInput, RetireCurriculumInput, UpdateCurriculumInput } from "./curriculum.types";
import { validateCreateCurriculum, validateCurriculumLifecycle, validateUpdateCurriculum } from "./curriculum.validation";

interface ProgramResource extends TenantOwnedDocument {
  _id: string;
  resourceType: string;
  resourceId: string;
  displayName: string;
  status: string;
}

@Injectable()
export class AcademicCurriculumService {
  constructor(
    private readonly mongo: MongoService,
    private readonly tenantContext: TenantContextService,
    private readonly authorization: AuthorizationService,
    private readonly outbox: OutboxWriter,
    private readonly collections: TenantMongoCollectionFactory
  ) {}

  private get curricula(): TenantMongoCollection<AcademicCurriculumDocument> {
    return this.collections.forCollection<AcademicCurriculumDocument>("academic_curricula");
  }
  private get programs(): TenantMongoCollection<ProgramResource> {
    return this.collections.forCollection<ProgramResource>("tenant_resource_registry");
  }
  private get courses(): TenantMongoCollection<AcademicCourseDocument> {
    return this.collections.forCollection<AcademicCourseDocument>("academic_courses");
  }

  private async authorize(programId: string, permission: string): Promise<void> {
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-program-curriculum", id: programId, tenantId: context.tenantId },
      permission,
      { requiredPermissions: [permission] }
    );
  }

  private async activeProgram(programId: string, session?: import("mongodb").ClientSession): Promise<ProgramResource> {
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(programId)) {
      throw new BadRequestException("A valid academic programme identifier is required.");
    }
    const program = await this.programs.findOne({
      resourceType: "academic_program", resourceId: programId, status: "active"
    }, session);
    if (!program) throw new NotFoundException("The active academic programme was not found in this tenant.");
    return program;
  }

  async list(programId: string): Promise<{ programId: string; items: Array<Omit<AcademicCurriculumDocument, "tenantId" | "createdBy">> }> {
    await this.authorize(programId, "academic.curriculum.read");
    await this.activeProgram(programId);
    const items = await this.curricula.find({ programId }).sort({ version: -1, _id: 1 }).limit(100).toArray();
    return { programId, items };
  }

  private async validateCourseReferences(input: CreateCurriculumInput, session: import("mongodb").ClientSession): Promise<void> {
    const ids = input.requirements.map(item => item.courseId);
    const courses = await this.courses.find({ _id: { $in: ids }, status: "active" }, session).limit(501).toArray();
    if (courses.length !== ids.length || new Set(courses.map(course => course._id)).size !== ids.length) {
      throw new ConflictException("Every curriculum requirement must reference a unique active course in this tenant.");
    }
    const byId = new Map(courses.map(course => [course._id, course]));
    for (const requirement of input.requirements) {
      const course = byId.get(requirement.courseId);
      if (!course || course.credits !== requirement.credits) {
        throw new ConflictException("Curriculum course credits must match the current academic course catalogue. Update the course or correct the requirement.");
      }
    }
  }

  async create(programId: string, input: CreateCurriculumInput): Promise<Omit<AcademicCurriculumDocument, "tenantId" | "createdBy">> {
    validateCreateCurriculum(input);
    await this.authorize(programId, "academic.curriculum.create");
    const context = this.tenantContext.require();
    try {
      return await this.mongo.withTransaction(async session => {
        await this.activeProgram(programId, session);
        await this.validateCourseReferences(input, session);
        const latest = await this.curricula.find({ programId }, session).sort({ version: -1 }).limit(1).next();
        const now = new Date();
        const curriculum: AcademicCurriculumDocument = {
          _id: randomUUID(), tenantId: context.tenantId, programId,
          version: (latest?.version ?? 0) + 1,
          title: input.title.trim(),
          ...(input.description !== undefined ? { description: input.description.trim() } : {}),
          effectiveFrom: input.effectiveFrom,
          ...(input.effectiveTo !== undefined ? { effectiveTo: input.effectiveTo } : {}),
          requirements: input.requirements.map(item => ({ ...item })),
          status: "draft", createdBy: context.subjectId, updatedBy: context.subjectId,
          createdAt: now, updatedAt: now
        };
        await this.curricula.insertOne(curriculum, session);
        await this.outbox.append({
          eventType: "academic.curriculum.version.created", schemaVersion: 1,
          aggregateType: "academic-curriculum", aggregateId: curriculum._id,
          payload: { programId, curriculumId: curriculum._id, version: curriculum.version, requirementCount: curriculum.requirements.length }
        }, session);
        const { tenantId: _tenantId, createdBy: _createdBy, ...safe } = curriculum;
        return safe;
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw new ConflictException("A curriculum version was created concurrently. Reload and retry.");
      throw error;
    }
  }

  async update(programId: string, curriculumId: string, input: UpdateCurriculumInput): Promise<Omit<AcademicCurriculumDocument, "tenantId" | "createdBy">> {
    validateUpdateCurriculum(input);
    await this.authorize(programId, "academic.curriculum.update");
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      await this.activeProgram(programId, session);
      const current = await this.curricula.findOne({ _id: curriculumId, programId }, session);
      if (!current) throw new NotFoundException("Curriculum version was not found.");
      if (current.status !== "draft") throw new ConflictException("Published and retired curriculum versions are immutable.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("Curriculum version changed. Reload and retry.");
      await this.validateCourseReferences(input, session);
      const updatedAt = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.curricula.updateOne(
        { _id: curriculumId, programId, status: "draft", updatedAt: current.updatedAt },
        { $set: {
          title: input.title.trim(), description: input.description?.trim() ?? "",
          effectiveFrom: input.effectiveFrom, effectiveTo: input.effectiveTo ?? null,
          requirements: input.requirements.map(item => ({ ...item })),
          updatedAt, updatedBy: context.subjectId
        } },
        session
      );
      if (result.modifiedCount !== 1) throw new ConflictException("Curriculum version changed concurrently. Reload and retry.");
      const updated = await this.curricula.findOne({ _id: curriculumId, programId }, session);
      if (!updated) throw new ConflictException("Curriculum version disappeared after update.");
      await this.outbox.append({
        eventType: "academic.curriculum.version.updated", schemaVersion: 1,
        aggregateType: "academic-curriculum", aggregateId: curriculumId,
        payload: { programId, curriculumId, version: current.version }
      }, session);
      const { tenantId: _tenantId, createdBy: _createdBy, ...safe } = updated;
      return safe;
    });
  }

  async publish(programId: string, curriculumId: string, input: { expectedUpdatedAt: string }): Promise<Omit<AcademicCurriculumDocument, "tenantId" | "createdBy">> {
    validateCurriculumLifecycle(input);
    await this.authorize(programId, "academic.curriculum.publish");
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      await this.activeProgram(programId, session);
      const current = await this.curricula.findOne({ _id: curriculumId, programId }, session);
      if (!current) throw new NotFoundException("Curriculum version was not found.");
      if (current.status !== "draft") throw new ConflictException("Only a draft curriculum can be published.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("Curriculum version changed. Reload and retry.");
      const other = await this.curricula.findOne({ programId, status: "published" }, session);
      if (other) throw new ConflictException("Retire the currently published curriculum version before publishing its successor.");
      await this.validateCourseReferences(current, session);
      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.curricula.updateOne(
        { _id: curriculumId, programId, status: "draft", updatedAt: current.updatedAt },
        { $set: { status: "published", publishedAt: now, publishedBy: context.subjectId, updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) throw new ConflictException("Curriculum version changed concurrently. Reload and retry.");
      await this.outbox.append({
        eventType: "academic.curriculum.version.published", schemaVersion: 1,
        aggregateType: "academic-curriculum", aggregateId: curriculumId,
        payload: { programId, curriculumId, version: current.version, requirementCount: current.requirements.length }
      }, session);
      const { tenantId: _tenantId, createdBy: _createdBy, ...safe } = current;
      return { ...safe, status: "published", publishedAt: now, publishedBy: context.subjectId, updatedAt: now, updatedBy: context.subjectId };
    });
  }

  async retire(programId: string, curriculumId: string, input: RetireCurriculumInput): Promise<Omit<AcademicCurriculumDocument, "tenantId" | "createdBy">> {
    validateCurriculumLifecycle(input, true);
    await this.authorize(programId, "academic.curriculum.retire");
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async session => {
      await this.activeProgram(programId, session);
      const current = await this.curricula.findOne({ _id: curriculumId, programId }, session);
      if (!current) throw new NotFoundException("Curriculum version was not found.");
      if (current.status !== "published") throw new ConflictException("Only a published curriculum version can be retired.");
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) throw new ConflictException("Curriculum version changed. Reload and retry.");
      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.curricula.updateOne(
        { _id: curriculumId, programId, status: "published", updatedAt: current.updatedAt },
        { $set: { status: "retired", retiredAt: now, retiredBy: context.subjectId, retirementReason: input.reason.trim(), updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) throw new ConflictException("Curriculum version changed concurrently. Reload and retry.");
      await this.outbox.append({
        eventType: "academic.curriculum.version.retired", schemaVersion: 1,
        aggregateType: "academic-curriculum", aggregateId: curriculumId,
        payload: { programId, curriculumId, version: current.version, reason: input.reason.trim() }
      }, session);
      const { tenantId: _tenantId, createdBy: _createdBy, ...safe } = current;
      return { ...safe, status: "retired", retiredAt: now, retiredBy: context.subjectId, retirementReason: input.reason.trim(), updatedAt: now, updatedBy: context.subjectId };
    });
  }
}
