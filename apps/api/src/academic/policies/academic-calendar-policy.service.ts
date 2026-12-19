import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { AuthorizationService } from "../../authorization/authorization.service";
import { MongoService } from "../../database/mongo.service";
import { OutboxWriter } from "../../events/outbox-writer";
import { TenantContextService } from "../../tenancy/tenant-context.service";
import { TenantMongoCollection, TenantOwnedDocument } from "../../tenancy/tenant-mongo-collection";
import { TenantMongoCollectionFactory } from "../../tenancy/tenant-mongo-collection.factory";
import { AcademicCalendarPolicyDocument } from "./calendar-policy.types";
import { validateCreateAcademicCalendarPolicy } from "./calendar-policy.input";

export interface AcademicCalendarPolicyAuditDocument extends TenantOwnedDocument {
  _id: string;
  policyId: string;
  policyCode: string;
  version: number;
  action: "draft-created" | "draft-updated" | "published" | "retired";
  reason?: string;
  actorId: string;
  occurredAt: Date;
  previousUpdatedAt?: Date;
  resultingUpdatedAt?: Date;
}

@Injectable()
export class AcademicCalendarPolicyService {
  constructor(
    private readonly mongo: MongoService,
    private readonly tenantContext: TenantContextService,
    private readonly authorization: AuthorizationService,
    private readonly outbox: OutboxWriter,
    private readonly collections: TenantMongoCollectionFactory
  ) {}

  private get policyAudit(): TenantMongoCollection<AcademicCalendarPolicyAuditDocument> {
    return this.collections.forCollection<AcademicCalendarPolicyAuditDocument>("academic_calendar_policy_audit");
  }

  private get policies(): TenantMongoCollection<AcademicCalendarPolicyDocument> {
    return this.collections.forCollection<AcademicCalendarPolicyDocument>("academic_calendar_policies");
  }

  private async appendAudit(
    policy: Pick<AcademicCalendarPolicyDocument, "_id" | "policyCode" | "version">,
    action: AcademicCalendarPolicyAuditDocument["action"],
    actorId: string,
    session: import("mongodb").ClientSession,
    timestamps: { previousUpdatedAt?: Date; resultingUpdatedAt?: Date; reason?: string } = {}
  ): Promise<void> {
    await this.policyAudit.insertOne({
      _id: randomUUID(),
      tenantId: this.tenantContext.tenantId,
      policyId: policy._id,
      policyCode: policy.policyCode,
      version: policy.version,
      action,
      actorId,
      occurredAt: new Date(),
      ...timestamps
    }, session);
  }

  async createDraft(input: unknown): Promise<AcademicCalendarPolicyDocument> {
    const normalized = validateCreateAcademicCalendarPolicy(input);
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-policy", tenantId: context.tenantId },
      "academic.calendar.policy.create",
      { requiredPermissions: ["academic.calendar.policy.create"] }
    );
    try {
      return await this.mongo.withTransaction(async (session) => {
        await this.authorization.assertCurrentAllowed(
          { type: "academic-calendar-policy", tenantId: context.tenantId },
          "academic.calendar.policy.create",
          { requiredPermissions: ["academic.calendar.policy.create"] }
        );
        // The unique tenant/code/version index is the final concurrency guard.
        // A competing creator that chooses the same next version is rejected,
        // never silently assigned a duplicate version.
        const latest = await this.policies.find({ policyCode: normalized.policyCode }, session)
          .sort({ version: -1 }).limit(1).toArray();
        const version = (latest[0]?.version ?? 0) + 1;
        const now = new Date();
        const guardId = context.tenantId + ":" + normalized.policyCode;
        const guards = this.collections.forCollection<{
          _id: string; tenantId: string; policyCode: string; revision: number; updatedAt: Date;
        } & import("../../tenancy/tenant-mongo-collection").TenantOwnedDocument>("academic_calendar_policy_guards");
        const guard = await guards.findOne({ _id: guardId }, session);
        if (!guard) {
          await guards.insertOne({
            _id: guardId, tenantId: context.tenantId, policyCode: normalized.policyCode,
            revision: 0, updatedAt: now
          }, session);
        }
        const policy: AcademicCalendarPolicyDocument = {
          _id: randomUUID(),
          tenantId: context.tenantId,
          ...normalized,
          version,
          status: "draft",
          createdBy: context.subjectId,
          createdAt: now,
          updatedAt: now
        };
        await this.policies.insertOne(policy, session);
        await this.appendAudit(policy, "draft-created", context.subjectId, session);
        await this.outbox.append({
          eventType: "academic.calendar.policy.draft-created",
          schemaVersion: 1,
          aggregateType: "academic-calendar-policy",
          aggregateId: policy._id,
          payload: { policyId: policy._id, policyCode: policy.policyCode, version: policy.version }
        }, session);
        return policy;
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) throw new ConflictException("The policy version changed concurrently; reload and create a new draft.");
      throw error;
    }
  }

  async updateDraft(policyId: string, input: unknown, expectedUpdatedAt: string): Promise<AcademicCalendarPolicyDocument> {
    const normalized = validateCreateAcademicCalendarPolicy(input);
    if (typeof expectedUpdatedAt !== "string") {
      throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
    }
    const expected = new Date(expectedUpdatedAt);
    if (!Number.isFinite(expected.getTime()) || expected.toISOString() !== expectedUpdatedAt) {
      throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
    }
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-policy", id: policyId, tenantId: context.tenantId },
      "academic.calendar.policy.update",
      { requiredPermissions: ["academic.calendar.policy.update"] }
    );
    return this.mongo.withTransaction(async (session) => {
      await this.authorization.assertCurrentAllowed(
        { type: "academic-calendar-policy", id: policyId, tenantId: context.tenantId },
        "academic.calendar.policy.update",
        { requiredPermissions: ["academic.calendar.policy.update"] }
      );
      const current = await this.policies.findOne({ _id: policyId }, session);
      if (!current) throw new NotFoundException("Academic calendar policy was not found.");
      if (current.status !== "draft") {
        throw new ConflictException("Only a draft academic calendar policy can be edited.");
      }
      if (normalized.policyCode !== current.policyCode) {
        throw new BadRequestException("policyCode is immutable; create a new policy code instead.");
      }
      const currentUpdatedAt = current.updatedAt ?? current.createdAt;
      if (currentUpdatedAt.toISOString() !== expectedUpdatedAt) {
        throw new ConflictException("The policy draft changed; reload before editing.");
      }
      const now = new Date();
      const updatedAt = new Date(Math.max(now.getTime(), currentUpdatedAt.getTime() + 1));
      const versionFilter = current.updatedAt
        ? { updatedAt: expected }
        : { updatedAt: { $exists: false } };
      const result = await this.policies.updateOne(
        { _id: policyId, status: "draft", ...versionFilter },
        { $set: { ...normalized, updatedAt } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("The policy draft changed; reload before editing.");
      }
      await this.appendAudit(current, "draft-updated", context.subjectId, session, {
        previousUpdatedAt: currentUpdatedAt,
        resultingUpdatedAt: updatedAt
      });
      await this.outbox.append({
        eventType: "academic.calendar.policy.draft-updated",
        schemaVersion: 1,
        aggregateType: "academic-calendar-policy",
        aggregateId: policyId,
        payload: { policyId, policyCode: current.policyCode, version: current.version, updatedAt: updatedAt.toISOString() }
      }, session);
      return { ...current, ...normalized, updatedAt };
    });
  }

  async publish(policyId: string): Promise<AcademicCalendarPolicyDocument> {
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-policy", id: policyId, tenantId: context.tenantId },
      "academic.calendar.policy.publish",
      { requiredPermissions: ["academic.calendar.policy.publish"] }
    );

    try {
      return await this.mongo.withTransaction(async (session) => {
        await this.authorization.assertCurrentAllowed(
          { type: "academic-calendar-policy", id: policyId, tenantId: context.tenantId },
          "academic.calendar.policy.publish",
          { requiredPermissions: ["academic.calendar.policy.publish"] }
        );
        const policy = await this.policies.findOne({ _id: policyId }, session);
        if (!policy) throw new NotFoundException("Academic calendar policy was not found.");
        if (policy.status !== "draft") {
          throw new ConflictException("Only a draft academic calendar policy can be published.");
        }

        // All publishers for one tenant/policy code write the same guard
        // inside their transaction, serializing overlap checks on MongoDB.
        const guardId = context.tenantId + ":" + policy.policyCode;
        const guards = this.collections.forCollection<{
          _id: string; tenantId: string; policyCode: string; revision: number; updatedAt: Date;
        } & import("../../tenancy/tenant-mongo-collection").TenantOwnedDocument>("academic_calendar_policy_guards");
        let guard = await guards.findOne({ _id: guardId }, session);
        if (!guard) {
          const now = new Date();
          await guards.insertOne({
            _id: guardId, tenantId: context.tenantId, policyCode: policy.policyCode,
            revision: 0, updatedAt: now
          }, session);
        }
        const guardedAt = new Date();
        const guardUpdate = await guards.updateOne(
          { _id: guardId },
          { $inc: { revision: 1 }, $set: { updatedAt: guardedAt } },
          session
        );
        if (guardUpdate.modifiedCount !== 1) {
          throw new ConflictException("Policy publication guard changed; retry publication.");
        }

        const overlaps = await this.policies.find({
          policyCode: policy.policyCode,
          status: "published",
          ...(policy.effectiveTo ? { effectiveFrom: { $lt: policy.effectiveTo } } : {}),
          $or: [
            { effectiveTo: null },
            { effectiveTo: { $gt: policy.effectiveFrom } }
          ]
        }, session).limit(1).toArray();
        if (overlaps.length > 0) {
          throw new ConflictException("The policy effective date range overlaps an already published version.");
        }

        const publishedAt = new Date();
        const result = await this.policies.updateOne(
          { _id: policyId, status: "draft" },
          { $set: { status: "published", publishedAt } },
          session
        );
        if (result.modifiedCount !== 1) {
          throw new ConflictException("The policy changed before publication; reload and retry.");
        }
        await this.appendAudit(policy, "published", context.subjectId, session);
        await this.outbox.append({
          eventType: "academic.calendar.policy.published",
          schemaVersion: 1,
          aggregateType: "academic-calendar-policy",
          aggregateId: policy._id,
          payload: { policyId: policy._id, policyCode: policy.policyCode, version: policy.version }
        }, session);
        return { ...policy, status: "published", publishedAt };
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("A policy publication or version assignment changed concurrently; reload and retry.");
      }
      throw error;
    }
  }

  async retire(
    policyId: string,
    reason: string,
    expectedUpdatedAt: string
  ): Promise<AcademicCalendarPolicyDocument> {
    if (typeof reason !== "string" || reason.trim().length < 10 ||
        reason.trim().length > 500 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(reason)) {
      throw new BadRequestException("A retirement reason between 10 and 500 characters is required.");
    }
    if (typeof expectedUpdatedAt !== "string") {
      throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
    }
    const expected = new Date(expectedUpdatedAt);
    if (!Number.isFinite(expected.getTime()) || expected.toISOString() !== expectedUpdatedAt) {
      throw new BadRequestException("expectedUpdatedAt must be a canonical ISO timestamp.");
    }

    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-policy", id: policyId, tenantId: context.tenantId },
      "academic.calendar.policy.retire",
      { requiredPermissions: ["academic.calendar.policy.retire"] }
    );

    try {
      return await this.mongo.withTransaction(async (session) => {
        await this.authorization.assertCurrentAllowed(
          { type: "academic-calendar-policy", id: policyId, tenantId: context.tenantId },
          "academic.calendar.policy.retire",
          { requiredPermissions: ["academic.calendar.policy.retire"] }
        );
        const current = await this.policies.findOne({ _id: policyId }, session);
        if (!current) throw new NotFoundException("Academic calendar policy was not found.");
        if (current.status !== "published") {
          throw new ConflictException("Only a published academic calendar policy can be retired.");
        }
        const currentUpdatedAt = current.updatedAt ?? current.createdAt;
        if (currentUpdatedAt.toISOString() !== expectedUpdatedAt) {
          throw new ConflictException("The policy changed; reload before retirement.");
        }

        // Retirement and new calendar pinning contend on the same tenant/code guard.
        const guardId = context.tenantId + ":" + current.policyCode;
        const guards = this.collections.forCollection<{
          _id: string; tenantId: string; policyCode: string; revision: number; updatedAt: Date;
        } & TenantOwnedDocument>("academic_calendar_policy_guards");
        const guard = await guards.findOne({ _id: guardId }, session);
        if (!guard) {
          await guards.insertOne({
            _id: guardId, tenantId: context.tenantId, policyCode: current.policyCode,
            revision: 0, updatedAt: new Date()
          }, session);
        }
        const guardedAt = new Date();
        const guardUpdate = await guards.updateOne(
          { _id: guardId },
          { $inc: { revision: 1 }, $set: { updatedAt: guardedAt } },
          session
        );
        if (guardUpdate.modifiedCount !== 1) {
          throw new ConflictException("Policy retirement guard changed; retry retirement.");
        }

        const retiredAt = new Date();
        const updatedAt = new Date(Math.max(retiredAt.getTime(), currentUpdatedAt.getTime() + 1));
        const versionFilter = current.updatedAt
          ? { updatedAt: expected }
          : { updatedAt: { $exists: false } };
        const result = await this.policies.updateOne(
          { _id: policyId, status: "published", ...versionFilter },
          { $set: { status: "retired", retiredAt, updatedAt } },
          session
        );
        if (result.modifiedCount !== 1) {
          throw new ConflictException("The policy changed before retirement; reload and retry.");
        }
        await this.appendAudit(current, "retired", context.subjectId, session, {
          previousUpdatedAt: currentUpdatedAt,
          resultingUpdatedAt: updatedAt,
          reason: reason.trim()
        });
        await this.outbox.append({
          eventType: "academic.calendar.policy.retired",
          schemaVersion: 1,
          aggregateType: "academic-calendar-policy",
          aggregateId: current._id,
          payload: {
            policyId: current._id,
            policyCode: current.policyCode,
            version: current.version,
            reason: reason.trim()
          }
        }, session);
        return { ...current, status: "retired", retiredAt, updatedAt };
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("Policy retirement changed concurrently; reload and retry.");
      }
      throw error;
    }
  }

  async listAuditHistory(
    policyId: string,
    limit = 25,
    before?: string,
    beforeId?: string
  ): Promise<AcademicCalendarPolicyAuditDocument[]> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException("Policy audit list limit must be between 1 and 100.");
    }
    if ((before === undefined) !== (beforeId === undefined)) {
      throw new BadRequestException("Policy audit cursor requires both before and beforeId.");
    }
    let cursorDate: Date | undefined;
    if (before !== undefined) {
      cursorDate = new Date(before);
      if (!Number.isFinite(cursorDate.getTime()) || cursorDate.toISOString() !== before) {
        throw new BadRequestException("Policy audit cursor must be a canonical ISO timestamp.");
      }
      if (typeof beforeId !== "string" || beforeId.length < 1 || beforeId.length > 128 ||
          beforeId !== beforeId.trim()) {
        throw new BadRequestException("Policy audit cursor identifier is invalid.");
      }
    }

    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-policy-audit", id: policyId, tenantId: context.tenantId },
      "academic.calendar.policy.audit.read",
      { requiredPermissions: ["academic.calendar.policy.audit.read"] }
    );
    const policy = await this.policies.findOne({ _id: policyId });
    if (!policy) throw new NotFoundException("Academic calendar policy was not found.");

    const cursorFilter = cursorDate && beforeId
      ? {
          $or: [
            { occurredAt: { $lt: cursorDate } },
            { occurredAt: cursorDate, _id: { $lt: beforeId } }
          ]
        }
      : {};
    return this.policyAudit.find({ policyId, ...cursorFilter })
      .sort({ occurredAt: -1, _id: -1 })
      .limit(limit)
      .toArray();
  }

  async getById(policyId: string): Promise<AcademicCalendarPolicyDocument> {
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-policy", id: policyId, tenantId: context.tenantId },
      "academic.calendar.policy.read",
      { requiredPermissions: ["academic.calendar.policy.read"] }
    );
    const policy = await this.policies.findOne({ _id: policyId });
    if (!policy) throw new NotFoundException("Academic calendar policy was not found.");
    return policy;
  }

  async list(policyCode?: string, status?: "draft" | "published" | "retired", limit = 25): Promise<AcademicCalendarPolicyDocument[]> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException("Policy list limit must be between 1 and 100.");
    if (policyCode !== undefined && !/^[A-Z0-9_-]{2,32}$/.test(policyCode)) throw new BadRequestException("policyCode is invalid.");
    if (status !== undefined && !["draft", "published", "retired"].includes(status)) throw new BadRequestException("Policy status is invalid.");
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-policy", tenantId: context.tenantId },
      "academic.calendar.policy.list",
      { requiredPermissions: ["academic.calendar.policy.read"] }
    );
    return this.policies.find({ ...(policyCode ? { policyCode } : {}), ...(status ? { status } : {}) })
      .sort({ policyCode: 1, version: -1 }).limit(limit).toArray();
  }
}
