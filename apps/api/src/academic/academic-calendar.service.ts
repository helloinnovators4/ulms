import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { MongoService } from "../database/mongo.service";
import { AuthorizationService } from "../authorization/authorization.service";
import { OutboxWriter } from "../events/outbox-writer";
import { TenantContextService } from "../tenancy/tenant-context.service";
import { TenantMongoCollection, TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";
import { TenantMongoCollectionFactory } from "../tenancy/tenant-mongo-collection.factory";
import {
  AcademicCalendarDocument,
  AcademicCalendarRevisionAction,
  AcademicCalendarRevisionDocument,
  CreateAcademicCalendarInput,
  AcademicCalendarTermLifecycleInput,
  ArchiveAcademicCalendarInput,
  ReopenAcademicCalendarInput,
  UpdateAcademicCalendarMetadataInput,
  UpdateAcademicCalendarTermsInput,
  CancelAcademicTermInput,
  RegisterAcademicTermDependencyInput,
  RestoreAcademicCalendarRevisionInput
} from "./calendar.types";
import { validateAcademicCalendarInput, validateAcademicCalendarLifecycleInput, validateUpdateAcademicCalendarMetadataInput, validateUpdateAcademicCalendarTermsInput, validateCancelAcademicTermInput, validateRegisterAcademicTermDependencyInput, validateReleaseAcademicTermDependencyInput, validateRestoreAcademicCalendarRevisionInput } from "./calendar.validation";
import { AcademicCalendarPolicyDocument } from "./policies/calendar-policy.types";

export interface AcademicTermDependencyDocument extends TenantOwnedDocument {
  _id: string;
  calendarId: string;
  termCode: string;
  dependencyType: "timetable" | "course-offering" | "enrolment" | "attendance" | "assessment" | "finance";
  dependencyId: string;
  status: "active" | "released";
  createdBy: string;
  createdAt: Date;
  releasedBy?: string;
  releasedAt?: Date;
}

@Injectable()
export class AcademicCalendarService {
  constructor(
    private readonly mongo: MongoService,
    private readonly tenantContext: TenantContextService,
    private readonly authorization: AuthorizationService,
    private readonly outbox: OutboxWriter,
    private readonly collections: TenantMongoCollectionFactory
  ) {}

  private get calendars(): TenantMongoCollection<AcademicCalendarDocument> {
    // MongoService connects during module initialization; resolve the collection lazily.
    return this.collections.forCollection<AcademicCalendarDocument>("academic_calendars");
  }


  private get policyGuards(): TenantMongoCollection<{
    _id: string; tenantId: string; policyCode: string; revision: number; updatedAt: Date;
  } & import("../tenancy/tenant-mongo-collection").TenantOwnedDocument> {
    return this.collections.forCollection("academic_calendar_policy_guards");
  }

  private async advancePolicyGuard(policyCode: string, session: import("mongodb").ClientSession): Promise<void> {
    const context = this.tenantContext.require();
    const guardId = context.tenantId + ":" + policyCode;
    const guard = await this.policyGuards.findOne({ _id: guardId }, session);
    if (!guard) {
      try {
        await this.policyGuards.insertOne({
          _id: guardId, tenantId: context.tenantId, policyCode, revision: 0, updatedAt: new Date()
        }, session);
      } catch (error) {
        if ((error as { code?: number }).code === 11000) {
          throw new ConflictException("Academic calendar policy pinning guard changed concurrently; retry calendar creation.");
        }
        throw error;
      }
    }
    const result = await this.policyGuards.updateOne(
      { _id: guardId },
      { $inc: { revision: 1 }, $set: { updatedAt: new Date() } },
      session
    );
    if (result.modifiedCount !== 1) {
      throw new ConflictException("Academic calendar policy guard changed; retry the operation.");
    }
  }

  private get dependencies(): TenantMongoCollection<AcademicTermDependencyDocument> {
    return this.collections.forCollection<AcademicTermDependencyDocument>("academic_term_dependencies");
  }

  private get dependencyGuards(): TenantMongoCollection<{
    _id: string; calendarId: string; termCode: string; revision: number; updatedAt: Date;
  } & TenantOwnedDocument> {
    return this.collections.forCollection("academic_term_dependency_guards");
  }

  private async advanceTermDependencyGuard(
    calendarId: string,
    termCode: string,
    session: import("mongodb").ClientSession
  ): Promise<void> {
    const context = this.tenantContext.require();
    const guardId = context.tenantId + ":" + calendarId + ":" + termCode;
    const guard = await this.dependencyGuards.findOne({ _id: guardId }, session);
    if (!guard) {
      try {
        await this.dependencyGuards.insertOne({
          _id: guardId, tenantId: context.tenantId, calendarId, termCode,
          revision: 0, updatedAt: new Date()
        }, session);
      } catch (error) {
        if ((error as { code?: number }).code === 11000) {
          throw new ConflictException("Academic term dependency guard changed concurrently; retry the operation.");
        }
        throw error;
      }
    }
    const result = await this.dependencyGuards.updateOne(
      { _id: guardId },
      { $inc: { revision: 1 }, $set: { updatedAt: new Date() } },
      session
    );
    if (result.modifiedCount !== 1) {
      throw new ConflictException("Academic term dependency guard changed; retry the operation.");
    }
  }

  private get policies(): TenantMongoCollection<AcademicCalendarPolicyDocument> {
    return this.collections.forCollection<AcademicCalendarPolicyDocument>("academic_calendar_policies");
  }

  private localDayOrdinal(value: Date, timezone: string): number {
    const parts = new Intl.DateTimeFormat("en", {
      timeZone: timezone, year: "numeric", month: "numeric", day: "numeric"
    }).formatToParts(value);
    const part = (type: "year" | "month" | "day") =>
      Number(parts.find((entry) => entry.type === type)?.value);
    return Date.UTC(part("year"), part("month") - 1, part("day")) / (24 * 60 * 60 * 1000);
  }

  private async validateAndPinPolicy(
    policyId: string,
    calendar: Pick<AcademicCalendarDocument, "timezone" | "startDate" | "endDate" | "terms">,
    session: import("mongodb").ClientSession,
    allowRetired = false,
    expectedPolicyRef?: { policyId: string; policyCode: string; version: number }
  ): Promise<{ policyId: string; policyCode: string; version: number }> {
    const policy = await this.policies.findOne({ _id: policyId }, session);
    if (!policy) throw new NotFoundException("Academic calendar policy was not found.");
    if (!allowRetired) await this.advancePolicyGuard(policy.policyCode, session);
    if (policy.status !== "published" && !(allowRetired && policy.status === "retired")) {
      throw new ConflictException("Only a published policy can be newly pinned; retired policies remain valid only for existing pins.");
    }
    if (expectedPolicyRef && (expectedPolicyRef.policyId !== policy._id ||
        expectedPolicyRef.policyCode !== policy.policyCode || expectedPolicyRef.version !== policy.version)) {
      throw new ConflictException("The calendar's immutable policy reference no longer matches the stored policy version.");
    }
    if (calendar.timezone !== policy.timezone) throw new BadRequestException("Calendar timezone must match the pinned policy timezone.");
    if (calendar.startDate < policy.effectiveFrom || (policy.effectiveTo && calendar.endDate >= policy.effectiveTo)) {
      throw new BadRequestException("Calendar dates must fall entirely within the policy effective period.");
    }
    const boundary = new Intl.DateTimeFormat("en", { timeZone: policy.timezone, month: "numeric", day: "numeric" })
      .formatToParts(calendar.startDate);
    const month = Number(boundary.find((part) => part.type === "month")?.value);
    const day = Number(boundary.find((part) => part.type === "day")?.value);
    if (month !== policy.academicYearBoundary.month || day !== policy.academicYearBoundary.day) {
      throw new BadRequestException("Calendar start date must match the pinned policy academic-year boundary.");
    }
    const isHolidayDay = (date: Date): boolean => {
      const day = this.localDayOrdinal(date, policy.timezone);
      return policy.holidays.some((holiday) =>
        day >= this.localDayOrdinal(holiday.startDate, policy.timezone) &&
        day <= this.localDayOrdinal(holiday.endDate, policy.timezone)
      );
    };
    const windowIntersectsHoliday = (start: Date, end: Date): boolean => {
      const startDay = this.localDayOrdinal(start, policy.timezone);
      const endDay = this.localDayOrdinal(end, policy.timezone);
      return policy.holidays.some((holiday) => {
        const holidayStart = this.localDayOrdinal(holiday.startDate, policy.timezone);
        const holidayEnd = this.localDayOrdinal(holiday.endDate, policy.timezone);
        return startDay <= holidayEnd && endDay >= holidayStart;
      });
    };
    if (isHolidayDay(calendar.startDate) || isHolidayDay(calendar.endDate)) {
      throw new BadRequestException("Academic calendar boundaries cannot fall on an institutional holiday.");
    }
    const rules = policy.termRules;
    if (calendar.terms.length < rules.minimumTerms || calendar.terms.length > rules.maximumTerms) {
      throw new BadRequestException("Calendar term count is outside the pinned policy limits.");
    }
    for (let index = 0; index < calendar.terms.length; index += 1) {
      const term = calendar.terms[index];
      const durationDays = this.localDayOrdinal(term.endDate, policy.timezone) - this.localDayOrdinal(term.startDate, policy.timezone) + 1;
      if (durationDays < rules.minimumDurationDays || durationDays > rules.maximumDurationDays) {
        throw new BadRequestException("Term " + term.code + " duration is outside the pinned policy limits.");
      }
      if (isHolidayDay(term.startDate) || isHolidayDay(term.endDate)) {
        throw new BadRequestException("Term " + term.code + " cannot start or end on an institutional holiday.");
      }
      if (term.registrationStartDate && term.registrationEndDate) {
        if (policy.registrationWindowDays === 0) {
          throw new BadRequestException("Registration windows are disabled by the pinned institutional policy.");
        }
        const registrationDays = this.localDayOrdinal(term.registrationEndDate, policy.timezone) -
          this.localDayOrdinal(term.registrationStartDate, policy.timezone) + 1;
        if (registrationDays > policy.registrationWindowDays) {
          throw new BadRequestException("Term " + term.code + " registration window exceeds the pinned policy limit.");
        }
        if (term.registrationStartDate < policy.effectiveFrom ||
            (policy.effectiveTo && term.registrationEndDate >= policy.effectiveTo)) {
          throw new BadRequestException("Term " + term.code + " registration window falls outside the policy effective period.");
        }
        if (windowIntersectsHoliday(term.registrationStartDate, term.registrationEndDate)) {
          throw new BadRequestException("Term " + term.code + " registration window overlaps an institutional holiday.");
        }
      }
      if (term.examinationStartDate && term.examinationEndDate) {
        if (policy.examinationWindowDays === 0) {
          throw new BadRequestException("Examination windows are disabled by the pinned institutional policy.");
        }
        const examinationDays = this.localDayOrdinal(term.examinationEndDate, policy.timezone) -
          this.localDayOrdinal(term.examinationStartDate, policy.timezone) + 1;
        if (examinationDays > policy.examinationWindowDays) {
          throw new BadRequestException("Term " + term.code + " examination window exceeds the pinned policy limit.");
        }
        if (term.examinationStartDate < policy.effectiveFrom ||
            (policy.effectiveTo && term.examinationEndDate >= policy.effectiveTo)) {
          throw new BadRequestException("Term " + term.code + " examination window falls outside the policy effective period.");
        }
        if (windowIntersectsHoliday(term.examinationStartDate, term.examinationEndDate)) {
          throw new BadRequestException("Term " + term.code + " examination window overlaps an institutional holiday.");
        }
      }
      if (index > 0) {
        const gapDays = Math.max(0, this.localDayOrdinal(term.startDate, policy.timezone) - this.localDayOrdinal(calendar.terms[index - 1].endDate, policy.timezone) - 1);
        if (gapDays < rules.minimumGapDays || gapDays > rules.maximumGapDays) {
          throw new BadRequestException("Gap before term " + term.code + " is outside the pinned policy limits.");
        }
      }
    }
    return { policyId: policy._id, policyCode: policy.policyCode, version: policy.version };
  }

  private get revisions(): TenantMongoCollection<AcademicCalendarRevisionDocument> {
    return this.collections.forCollection<AcademicCalendarRevisionDocument>("academic_calendar_revisions");
  }
  private appendRevision(calendar: AcademicCalendarDocument, action: AcademicCalendarRevisionAction, actorId: string, session: import("mongodb").ClientSession, reason?: string): Promise<unknown> {
    const snapshot: AcademicCalendarDocument = { ...calendar, terms: calendar.terms.map((term) => ({ ...term })) };
    return this.revisions.insertOne({ _id: randomUUID(), tenantId: calendar.tenantId, calendarId: calendar._id, calendarUpdatedAt: calendar.updatedAt, action, recordedAt: new Date(), recordedBy: actorId, snapshot, ...(reason ? { reason } : {}) }, session);
  }
  async listRevisions(calendarId: string, limit = 25, before?: string): Promise<AcademicCalendarRevisionDocument[]> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException("Calendar revision list limit must be between 1 and 100.");
    if (before !== undefined) { const parsed = new Date(before); if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== before) throw new BadRequestException("Calendar revision cursor must be a canonical ISO timestamp."); }
    const context = this.tenantContext.require();
    const calendar = await this.calendars.findOne({ _id: calendarId });
    if (!calendar) throw new NotFoundException("Academic calendar was not found.");
    await this.authorization.assertCurrentAllowed({ type: "academic-calendar", id: calendarId, tenantId: context.tenantId }, "academic.calendar.history", { requiredPermissions: ["academic.calendar.read"] });
    return this.revisions.find({ calendarId, ...(before ? { calendarUpdatedAt: { $lt: new Date(before) } } : {}) }).sort({ calendarUpdatedAt: -1 }).limit(limit).toArray();
  }

  async restoreRevision(
    calendarId: string,
    input: RestoreAcademicCalendarRevisionInput
  ): Promise<AcademicCalendarDocument> {
    validateRestoreAcademicCalendarRevisionInput(input);
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar", id: calendarId, tenantId: context.tenantId },
      "academic.calendar.revision.restore",
      { requiredPermissions: ["academic.calendar.revision.restore"] }
    );
    try {
      return await this.mongo.withTransaction(async (session) => {
        const current = await this.calendars.findOne({ _id: calendarId }, session);
        if (!current) throw new NotFoundException("Academic calendar was not found.");
        await this.authorization.assertCurrentAllowed(
          {
            type: "academic-calendar",
            id: current._id,
            tenantId: current.tenantId,
            attributes: { status: current.status, termCount: current.terms.length }
          },
          "academic.calendar.revision.restore",
          { requiredPermissions: ["academic.calendar.revision.restore"] }
        );
        if (current.status !== "draft") {
          throw new ConflictException("Historical revisions can only be restored while the calendar is a draft.");
        }
        if (current.terms.some((term) => term.status !== "scheduled")) {
          throw new ConflictException("A calendar with activated, completed or cancelled terms cannot be restored.");
        }
        if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
          throw new ConflictException("Academic calendar changed before revision restore; reload and retry.");
        }

        const source = await this.revisions.findOne({
          _id: input.sourceRevisionId,
          calendarId
        }, session);
        if (!source) throw new NotFoundException("The requested academic calendar revision was not found.");
        const snapshot = source.snapshot;
        if (snapshot._id !== calendarId || snapshot.tenantId !== context.tenantId ||
            snapshot.status !== "draft" || !Array.isArray(snapshot.terms) ||
            snapshot.terms.some((term) => term.status !== "scheduled")) {
          throw new ConflictException("The selected revision is not a restorable draft snapshot.");
        }

        const activeDependencies = await this.dependencies.find({
          calendarId,
          status: "active"
        }, session).limit(1).toArray();
        if (activeDependencies.length > 0) {
          throw new ConflictException("A calendar with active downstream dependencies cannot be restored.");
        }

        const normalized = validateAcademicCalendarInput({
          academicYearCode: snapshot.academicYearCode,
          name: snapshot.name,
          timezone: snapshot.timezone,
          startDate: snapshot.startDate.toISOString(),
          endDate: snapshot.endDate.toISOString(),
          terms: snapshot.terms.map((term) => ({
            code: term.code,
            name: term.name,
            startDate: term.startDate.toISOString(),
            endDate: term.endDate.toISOString(),
            ...(term.registrationStartDate ? { registrationStartDate: term.registrationStartDate.toISOString() } : {}),
            ...(term.registrationEndDate ? { registrationEndDate: term.registrationEndDate.toISOString() } : {}),
            ...(term.examinationStartDate ? { examinationStartDate: term.examinationStartDate.toISOString() } : {}),
            ...(term.examinationEndDate ? { examinationEndDate: term.examinationEndDate.toISOString() } : {})
          }))
        });
        if (snapshot.policyRef) {
          await this.validateAndPinPolicy(
            snapshot.policyRef.policyId,
            normalized,
            session,
            true,
            snapshot.policyRef
          );
        }

        const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
        const setFields = {
          academicYearCode: normalized.academicYearCode,
          name: normalized.name,
          timezone: normalized.timezone,
          startDate: normalized.startDate,
          endDate: normalized.endDate,
          terms: normalized.terms,
          updatedAt: now,
          updatedBy: context.subjectId,
          ...(snapshot.policyRef ? { policyRef: snapshot.policyRef } : {})
        };
        const update = snapshot.policyRef
          ? { $set: setFields }
          : { $set: setFields, $unset: { policyRef: "" } };
        const result = await this.calendars.updateOne(
          { _id: calendarId, status: "draft", updatedAt: current.updatedAt },
          update,
          session
        );
        if (result.modifiedCount !== 1) {
          throw new ConflictException("Academic calendar changed before revision restore; reload and retry.");
        }
        const updated: AcademicCalendarDocument = {
          ...current,
          ...setFields,
          ...(snapshot.policyRef ? { policyRef: snapshot.policyRef } : {})
        };
        if (!snapshot.policyRef) delete updated.policyRef;
        await this.outbox.append({
          eventType: "academic.calendar.revision.restored",
          schemaVersion: 1,
          aggregateType: "academic-calendar",
          aggregateId: calendarId,
          payload: {
            calendarId,
            sourceRevisionId: source._id,
            sourceCalendarUpdatedAt: source.calendarUpdatedAt,
            reason: input.reason.trim()
          }
        }, session);
        await this.appendRevision(updated, "revision-restored", context.subjectId, session, input.reason.trim());
        return updated;
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("Restoring this revision would conflict with another calendar identity or revision.");
      }
      throw error;
    }
  }

  async create(input: CreateAcademicCalendarInput): Promise<AcademicCalendarDocument> {
    const normalized = validateAcademicCalendarInput(input);
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar", tenantId: context.tenantId },
      "academic.calendar.create",
      { requiredPermissions: ["academic.calendar.create"] }
    );

    const now = new Date();
    const { policyId, ...calendarInput } = normalized;
    const calendar: AcademicCalendarDocument = {
      _id: randomUUID(),
      tenantId: context.tenantId,
      ...calendarInput,
      status: "draft",
      createdBy: context.subjectId,
      updatedBy: context.subjectId,
      createdAt: now,
      updatedAt: now
    };

    try {
      return await this.mongo.withTransaction(async (session) => {
        if (policyId) {
          calendar.policyRef = await this.validateAndPinPolicy(policyId, calendar, session);
        }
        await this.calendars.insertOne(calendar, session);
        await this.appendRevision(calendar, "created", context.subjectId, session);
        await this.outbox.append({
          eventType: "academic.calendar.created",
          schemaVersion: 1,
          aggregateType: "academic-calendar",
          aggregateId: calendar._id,
          payload: {
            calendarId: calendar._id,
            academicYearCode: calendar.academicYearCode
          }
        }, session);
        return calendar;
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("An academic calendar with this academicYearCode already exists for this tenant.");
      }
      throw error;
    }
  }

  async getById(calendarId: string): Promise<AcademicCalendarDocument> {
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar", id: calendarId, tenantId: context.tenantId },
      "academic.calendar.read",
      { requiredPermissions: ["academic.calendar.read"] }
    );
    const calendar = await this.calendars.findOne({ _id: calendarId });
    if (!calendar) throw new NotFoundException("Academic calendar was not found.");
    return calendar;
  }

  async list(limit = 25): Promise<AcademicCalendarDocument[]> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException("Calendar list limit must be between 1 and 100.");
    }
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar", tenantId: context.tenantId },
      "academic.calendar.list",
      { requiredPermissions: ["academic.calendar.read"] }
    );
    return this.calendars.find({}).sort({ startDate: -1 }).limit(limit).toArray();
  }


  async updateMetadata(
    calendarId: string,
    input: UpdateAcademicCalendarMetadataInput
  ): Promise<AcademicCalendarDocument> {
    validateUpdateAcademicCalendarMetadataInput(input);
    const context = this.tenantContext.require();
    try {
      return await this.mongo.withTransaction(async (session) => {
        const current = await this.calendars.findOne({ _id: calendarId }, session);
        if (!current) throw new NotFoundException("Academic calendar was not found.");

        await this.authorization.assertCurrentAllowed(
          {
            type: "academic-calendar",
            id: current._id,
            tenantId: current.tenantId,
            attributes: { status: current.status, termCount: current.terms.length }
          },
          "academic.calendar.update",
          {
            requiredPermissions: ["academic.calendar.update"],
            conditions: [{ path: "resource.attributes.status", operator: "equals", value: "draft" }]
          }
        );
        if (current.status !== "draft") {
          throw new ConflictException("Only draft academic calendars can have their metadata changed.");
        }
        if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
          throw new ConflictException("Academic calendar changed since metadata editing began; reload and retry.");
        }

        const normalized = validateAcademicCalendarInput({
          academicYearCode: input.academicYearCode,
          name: input.name,
          timezone: input.timezone,
          startDate: input.startDate,
          endDate: input.endDate,
          terms: current.terms.map((term) => ({
            code: term.code,
            name: term.name,
            startDate: term.startDate.toISOString(),
            endDate: term.endDate.toISOString()
          }))
        });
        if (current.policyRef) await this.validateAndPinPolicy(current.policyRef.policyId, normalized, session, true, current.policyRef);
        const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
        const result = await this.calendars.updateOne(
          { _id: calendarId, status: "draft", updatedAt: current.updatedAt },
          { $set: {
            academicYearCode: normalized.academicYearCode,
            name: normalized.name,
            timezone: normalized.timezone,
            startDate: normalized.startDate,
            endDate: normalized.endDate,
            updatedAt: now,
            updatedBy: context.subjectId
          } },
          session
        );
        if (result.modifiedCount !== 1) {
          throw new ConflictException("Academic calendar changed before metadata was updated; reload and retry.");
        }
        await this.outbox.append({
          eventType: "academic.calendar.updated",
          schemaVersion: 1,
          aggregateType: "academic-calendar",
          aggregateId: calendarId,
          payload: { calendarId, changedFields: ["academicYearCode", "name", "timezone", "startDate", "endDate"] }
        }, session);
        const updated: AcademicCalendarDocument = { ...current, academicYearCode: normalized.academicYearCode, name: normalized.name, timezone: normalized.timezone, startDate: normalized.startDate, endDate: normalized.endDate, updatedAt: now, updatedBy: context.subjectId };
        await this.appendRevision(updated, "metadata-updated", context.subjectId, session);
        return updated;
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("An academic calendar with this academicYearCode already exists for this tenant.");
      }
      throw error;
    }
  }

  async updateTerms(
    calendarId: string,
    input: UpdateAcademicCalendarTermsInput
  ): Promise<AcademicCalendarDocument> {
    validateUpdateAcademicCalendarTermsInput(input);
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async (session) => {
      const current = await this.calendars.findOne({ _id: calendarId }, session);
      if (!current) throw new NotFoundException("Academic calendar was not found.");

      await this.authorization.assertCurrentAllowed(
        {
          type: "academic-calendar",
          id: current._id,
          tenantId: current.tenantId,
          attributes: { status: current.status, termCount: current.terms.length }
        },
        "academic.calendar.update",
        {
          requiredPermissions: ["academic.calendar.update"],
          conditions: [{ path: "resource.attributes.status", operator: "equals", value: "draft" }]
        }
      );
      if (current.status !== "draft") {
        throw new ConflictException("Only draft academic calendars can have their terms changed.");
      }
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
        throw new ConflictException("Academic calendar changed since term editing began; reload and retry.");
      }

      const normalized = validateAcademicCalendarInput({
        academicYearCode: current.academicYearCode,
        name: current.name,
        timezone: current.timezone,
        startDate: current.startDate.toISOString(),
        endDate: current.endDate.toISOString(),
        terms: input.terms
      });
      if (current.policyRef) await this.validateAndPinPolicy(current.policyRef.policyId, normalized, session, true, current.policyRef);
      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.calendars.updateOne(
        { _id: calendarId, status: "draft", updatedAt: current.updatedAt },
        { $set: { terms: normalized.terms, updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("Academic calendar changed before its terms were updated; reload and retry.");
      }

      await this.outbox.append({
        eventType: "academic.calendar.terms.updated",
        schemaVersion: 1,
        aggregateType: "academic-calendar",
        aggregateId: calendarId,
        payload: { calendarId, termCount: normalized.terms.length }
      }, session);

      const updated: AcademicCalendarDocument = { ...current, terms: normalized.terms, updatedAt: now, updatedBy: context.subjectId };
      await this.appendRevision(updated, "terms-updated", context.subjectId, session);
      return updated;
    });
  }



  async activateTerm(
    calendarId: string,
    termCode: string,
    input: AcademicCalendarTermLifecycleInput
  ): Promise<AcademicCalendarDocument> {
    validateAcademicCalendarLifecycleInput(input);
    if (!/^[A-Z0-9_-]{1,24}$/.test(termCode)) {
      throw new BadRequestException("termCode must contain 1–24 uppercase letters, numbers, underscores or hyphens.");
    }
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async (session) => {
      const current = await this.calendars.findOne({ _id: calendarId }, session);
      if (!current) throw new NotFoundException("Academic calendar was not found.");
      await this.authorization.assertCurrentAllowed(
        {
          type: "academic-calendar",
          id: current._id,
          tenantId: current.tenantId,
          attributes: { status: current.status, activeTermCount: current.terms.filter((term) => term.status === "active").length }
        },
        "academic.calendar.term.activate",
        {
          requiredPermissions: ["academic.calendar.term.activate"],
          conditions: [{ path: "resource.attributes.status", operator: "equals", value: "published" }]
        }
      );
      if (current.status !== "published") {
        throw new ConflictException("Only terms in a published academic calendar can be activated.");
      }
      const target = current.terms.find((term) => term.code === termCode);
      if (!target) throw new NotFoundException("Academic calendar term was not found.");
      if (target.status !== "scheduled") {
        throw new ConflictException("Only scheduled academic terms can be activated.");
      }
      if (current.terms.some((term) => term.status === "active")) {
        throw new ConflictException("Another academic term is already active in this calendar.");
      }
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
        throw new ConflictException("Academic calendar changed before term activation; reload and retry.");
      }

      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const terms = current.terms.map((term) => term.code === termCode ? { ...term, status: "active" as const } : term);
      const result = await this.calendars.updateOne(
        { _id: calendarId, status: "published", updatedAt: current.updatedAt },
        { $set: { terms, updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("Academic calendar changed before term activation; reload and retry.");
      }
      await this.outbox.append({
        eventType: "academic.calendar.term.activated",
        schemaVersion: 1,
        aggregateType: "academic-calendar",
        aggregateId: calendarId,
        payload: { calendarId, termCode }
      }, session);
      const updated: AcademicCalendarDocument = { ...current, terms, updatedAt: now, updatedBy: context.subjectId };
      await this.appendRevision(updated, "term-activated", context.subjectId, session);
      return updated;
    });
  }

  async completeTerm(
    calendarId: string,
    termCode: string,
    input: AcademicCalendarTermLifecycleInput
  ): Promise<AcademicCalendarDocument> {
    validateAcademicCalendarLifecycleInput(input);
    if (!/^[A-Z0-9_-]{1,24}$/.test(termCode)) {
      throw new BadRequestException("termCode must contain 1–24 uppercase letters, numbers, underscores or hyphens.");
    }
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async (session) => {
      const current = await this.calendars.findOne({ _id: calendarId }, session);
      if (!current) throw new NotFoundException("Academic calendar was not found.");
      await this.authorization.assertCurrentAllowed(
        {
          type: "academic-calendar",
          id: current._id,
          tenantId: current.tenantId,
          attributes: { status: current.status }
        },
        "academic.calendar.term.complete",
        {
          requiredPermissions: ["academic.calendar.term.complete"],
          conditions: [{ path: "resource.attributes.status", operator: "equals", value: "published" }]
        }
      );
      if (current.status !== "published") {
        throw new ConflictException("Only terms in a published academic calendar can be completed.");
      }
      const target = current.terms.find((term) => term.code === termCode);
      if (!target) throw new NotFoundException("Academic calendar term was not found.");
      if (target.status !== "active") {
        throw new ConflictException("Only active academic terms can be completed.");
      }
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
        throw new ConflictException("Academic calendar changed before term completion; reload and retry.");
      }

      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const terms = current.terms.map((term) => term.code === termCode ? { ...term, status: "completed" as const } : term);
      const result = await this.calendars.updateOne(
        { _id: calendarId, status: "published", updatedAt: current.updatedAt },
        { $set: { terms, updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("Academic calendar changed before term completion; reload and retry.");
      }
      await this.outbox.append({
        eventType: "academic.calendar.term.completed",
        schemaVersion: 1,
        aggregateType: "academic-calendar",
        aggregateId: calendarId,
        payload: { calendarId, termCode }
      }, session);
      const updated: AcademicCalendarDocument = { ...current, terms, updatedAt: now, updatedBy: context.subjectId };
      await this.appendRevision(updated, "term-completed", context.subjectId, session);
      return updated;
    });
  }

  async listTermDependencies(calendarId: string, termCode: string): Promise<AcademicTermDependencyDocument[]> {
    if (!/^[A-Z0-9_-]{1,24}$/.test(termCode)) {
      throw new BadRequestException("termCode must contain 1–24 uppercase letters, numbers, underscores or hyphens.");
    }
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-term", id: calendarId + ":" + termCode, tenantId: context.tenantId },
      "academic.calendar.read",
      { requiredPermissions: ["academic.calendar.read"] }
    );
    const calendar = await this.calendars.findOne({ _id: calendarId });
    if (!calendar) throw new NotFoundException("Academic calendar was not found.");
    if (!calendar.terms.some((term) => term.code === termCode)) {
      throw new NotFoundException("Academic calendar term was not found.");
    }
    await this.authorization.assertCurrentAllowed(
      {
        type: "academic-calendar-term", id: calendarId + ":" + termCode,
        tenantId: calendar.tenantId,
        attributes: { calendarStatus: calendar.status }
      },
      "academic.calendar.read",
      { requiredPermissions: ["academic.calendar.read"] }
    );
    return this.dependencies.find({ calendarId, termCode })
      .sort({ createdAt: -1, _id: 1 })
      .limit(200)
      .toArray();
  }

  async registerTermDependency(
    calendarId: string,
    termCode: string,
    input: RegisterAcademicTermDependencyInput
  ): Promise<AcademicTermDependencyDocument> {
    validateRegisterAcademicTermDependencyInput(input);
    if (!/^[A-Z0-9_-]{1,24}$/.test(termCode)) {
      throw new BadRequestException("termCode must contain 1–24 uppercase letters, numbers, underscores or hyphens.");
    }
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-term", id: calendarId + ":" + termCode, tenantId: context.tenantId },
      "academic.calendar.term.dependency.manage",
      { requiredPermissions: ["academic.calendar.term.dependency.manage"] }
    );
    try {
      return await this.mongo.withTransaction(async (session) => {
        const calendar = await this.calendars.findOne({ _id: calendarId }, session);
        if (!calendar) throw new NotFoundException("Academic calendar was not found.");
        const term = calendar.terms.find((entry) => entry.code === termCode);
        if (!term) throw new NotFoundException("Academic calendar term was not found.");
        if (calendar.status !== "published" || !["scheduled", "active"].includes(term.status)) {
          throw new ConflictException("Dependencies can only be registered against scheduled or active terms in a published calendar.");
        }
        await this.authorization.assertCurrentAllowed(
          {
            type: "academic-calendar-term", id: calendarId + ":" + termCode,
            tenantId: calendar.tenantId,
            attributes: { calendarStatus: calendar.status, termStatus: term.status }
          },
          "academic.calendar.term.dependency.manage",
          { requiredPermissions: ["academic.calendar.term.dependency.manage"] }
        );
        await this.advanceTermDependencyGuard(calendarId, termCode, session);
        const dependency: AcademicTermDependencyDocument = {
          _id: randomUUID(),
          tenantId: context.tenantId,
          calendarId,
          termCode,
          dependencyType: input.dependencyType,
          dependencyId: input.dependencyId.trim(),
          status: "active",
          createdBy: context.subjectId,
          createdAt: new Date()
        };
        await this.dependencies.insertOne(dependency, session);
        await this.outbox.append({
          eventType: "academic.calendar.term.dependency.registered",
          schemaVersion: 1,
          aggregateType: "academic-calendar-term",
          aggregateId: calendarId + ":" + termCode,
          payload: { calendarId, termCode, dependencyType: dependency.dependencyType, dependencyId: dependency.dependencyId }
        }, session);
        return dependency;
      });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("This academic term dependency is already registered.");
      }
      throw error;
    }
  }

  async releaseTermDependency(
    calendarId: string,
    termCode: string,
    dependencyId: string,
    input: { reason: string }
  ): Promise<{ dependencyId: string; status: "released" }> {
    validateReleaseAcademicTermDependencyInput(input);
    const context = this.tenantContext.require();
    await this.authorization.assertCurrentAllowed(
      { type: "academic-calendar-term", id: calendarId + ":" + termCode, tenantId: context.tenantId },
      "academic.calendar.term.dependency.manage",
      { requiredPermissions: ["academic.calendar.term.dependency.manage"] }
    );
    return this.mongo.withTransaction(async (session) => {
      const dependency = await this.dependencies.findOne({
        _id: dependencyId, calendarId, termCode, status: "active"
      }, session);
      if (!dependency) throw new NotFoundException("Active academic term dependency was not found.");
      await this.authorization.assertCurrentAllowed(
        {
          type: "academic-calendar-term", id: calendarId + ":" + termCode,
          tenantId: context.tenantId,
          attributes: { dependencyType: dependency.dependencyType, dependencyStatus: dependency.status }
        },
        "academic.calendar.term.dependency.manage",
        { requiredPermissions: ["academic.calendar.term.dependency.manage"] }
      );
      await this.advanceTermDependencyGuard(calendarId, termCode, session);
      const releasedAt = new Date();
      const result = await this.dependencies.updateOne(
        { _id: dependencyId, calendarId, termCode, status: "active" },
        { $set: { status: "released", releasedBy: context.subjectId, releasedAt } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("Academic term dependency changed before release; reload and retry.");
      }
      await this.outbox.append({
        eventType: "academic.calendar.term.dependency.released",
        schemaVersion: 1,
        aggregateType: "academic-calendar-term",
        aggregateId: calendarId + ":" + termCode,
        payload: { calendarId, termCode, dependencyType: dependency.dependencyType, dependencyId, reason: input.reason.trim() }
      }, session);
      return { dependencyId, status: "released" };
    });
  }

  async cancelTerm(
    calendarId: string,
    termCode: string,
    input: CancelAcademicTermInput
  ): Promise<AcademicCalendarDocument> {
    validateCancelAcademicTermInput(input);
    if (!/^[A-Z0-9_-]{1,24}$/.test(termCode)) {
      throw new BadRequestException("termCode must contain 1–24 uppercase letters, numbers, underscores or hyphens.");
    }
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async (session) => {
      const current = await this.calendars.findOne({ _id: calendarId }, session);
      if (!current) throw new NotFoundException("Academic calendar was not found.");
      const target = current.terms.find((term) => term.code === termCode);
      if (!target) throw new NotFoundException("Academic calendar term was not found.");

      await this.authorization.assertCurrentAllowed(
        {
          type: "academic-calendar-term",
          id: calendarId + ":" + termCode,
          tenantId: current.tenantId,
          attributes: { calendarStatus: current.status, termStatus: target.status }
        },
        "academic.calendar.term.cancel",
        { requiredPermissions: ["academic.calendar.term.cancel"] }
      );
      if (current.status !== "published") {
        throw new ConflictException("Only scheduled terms in a published calendar can be cancelled.");
      }
      if (target.status !== "scheduled") {
        throw new ConflictException("Only scheduled academic terms can be cancelled.");
      }
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
        throw new ConflictException("Academic calendar changed before term cancellation; reload and retry.");
      }

      await this.advanceTermDependencyGuard(calendarId, termCode, session);

      const dependencies = await this.dependencies.find({
        calendarId,
        termCode,
        status: "active"
      }, session).limit(1).toArray();
      if (dependencies.length > 0) {
        throw new ConflictException("The academic term has active timetable, course, enrolment, attendance, assessment or finance dependencies and cannot be cancelled.");
      }

      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const terms = current.terms.map((term) =>
        term.code === termCode ? { ...term, status: "cancelled" as const } : term
      );
      const result = await this.calendars.updateOne(
        { _id: calendarId, status: "published", updatedAt: current.updatedAt },
        { $set: { terms, updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("Academic calendar changed before term cancellation; reload and retry.");
      }
      await this.outbox.append({
        eventType: "academic.calendar.term.cancelled",
        schemaVersion: 1,
        aggregateType: "academic-calendar",
        aggregateId: calendarId,
        payload: { calendarId, termCode, reason: input.reason.trim() }
      }, session);
      const updated: AcademicCalendarDocument = {
        ...current, terms, updatedAt: now, updatedBy: context.subjectId
      };
      await this.appendRevision(updated, "term-cancelled", context.subjectId, session, input.reason.trim());
      return updated;
    });
  }

  async archive(
    calendarId: string,
    input: ArchiveAcademicCalendarInput
  ): Promise<AcademicCalendarDocument> {
    validateAcademicCalendarLifecycleInput(input);
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async (session) => {
      const current = await this.calendars.findOne({ _id: calendarId }, session);
      if (!current) throw new NotFoundException("Academic calendar was not found.");

      await this.authorization.assertCurrentAllowed(
        {
          type: "academic-calendar",
          id: current._id,
          tenantId: current.tenantId,
          attributes: { status: current.status, activeTermCount: current.terms.filter((term) => term.status === "active").length }
        },
        "academic.calendar.archive",
        {
          requiredPermissions: ["academic.calendar.archive"],
          conditions: [{ path: "resource.attributes.status", operator: "equals", value: "published" }]
        }
      );
      if (current.status !== "published") {
        throw new ConflictException("Only published academic calendars can be archived.");
      }
      if (current.terms.some((term) => term.status === "active")) {
        throw new ConflictException("A calendar with an active academic term cannot be archived.");
      }
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
        throw new ConflictException("Academic calendar changed before archival; reload and retry.");
      }

      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.calendars.updateOne(
        { _id: calendarId, status: "published", updatedAt: current.updatedAt },
        { $set: { status: "archived", updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("Academic calendar changed before archival; reload and retry.");
      }
      await this.outbox.append({
        eventType: "academic.calendar.archived",
        schemaVersion: 1,
        aggregateType: "academic-calendar",
        aggregateId: calendarId,
        payload: { calendarId }
      }, session);
      const updated: AcademicCalendarDocument = { ...current, status: "archived", updatedAt: now, updatedBy: context.subjectId };
      await this.appendRevision(updated, "archived", context.subjectId, session);
      return updated;
    });
  }

  async reopen(
    calendarId: string,
    input: ReopenAcademicCalendarInput
  ): Promise<AcademicCalendarDocument> {
    validateAcademicCalendarLifecycleInput(input);
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async (session) => {
      const current = await this.calendars.findOne({ _id: calendarId }, session);
      if (!current) throw new NotFoundException("Academic calendar was not found.");

      await this.authorization.assertCurrentAllowed(
        {
          type: "academic-calendar",
          id: current._id,
          tenantId: current.tenantId,
          attributes: { status: current.status, hasPublishedAt: Boolean(current.publishedAt) }
        },
        "academic.calendar.reopen",
        {
          requiredPermissions: ["academic.calendar.reopen"],
          conditions: [{ path: "resource.attributes.status", operator: "equals", value: "archived" }]
        }
      );
      if (current.status !== "archived" || !current.publishedAt) {
        throw new ConflictException("Only previously published archived calendars can be reopened.");
      }
      if (current.updatedAt.toISOString() !== input.expectedUpdatedAt) {
        throw new ConflictException("Academic calendar changed before reopening; reload and retry.");
      }

      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.calendars.updateOne(
        { _id: calendarId, status: "archived", updatedAt: current.updatedAt },
        { $set: { status: "published", updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("Academic calendar changed before reopening; reload and retry.");
      }
      await this.outbox.append({
        eventType: "academic.calendar.reopened",
        schemaVersion: 1,
        aggregateType: "academic-calendar",
        aggregateId: calendarId,
        payload: { calendarId }
      }, session);
      const updated: AcademicCalendarDocument = { ...current, status: "published", updatedAt: now, updatedBy: context.subjectId };
      await this.appendRevision(updated, "reopened", context.subjectId, session);
      return updated;
    });
  }

  async publish(calendarId: string): Promise<AcademicCalendarDocument> {
    const context = this.tenantContext.require();
    return this.mongo.withTransaction(async (session) => {
      const current = await this.calendars.findOne({ _id: calendarId }, session);
      if (!current) throw new NotFoundException("Academic calendar was not found.");
      await this.authorization.assertCurrentAllowed(
        {
          type: "academic-calendar",
          id: current._id,
          tenantId: current.tenantId,
          attributes: { status: current.status, termCount: current.terms.length }
        },
        "academic.calendar.publish",
        {
          requiredPermissions: ["academic.calendar.publish"],
          conditions: [{ path: "resource.attributes.status", operator: "equals", value: "draft" }]
        }
      );
      if (current.status !== "draft" || current.terms.length === 0) {
        throw new ConflictException("Only a draft academic calendar with at least one term can be published.");
      }

      if (current.policyRef) await this.validateAndPinPolicy(current.policyRef.policyId, current, session, true, current.policyRef);
      const now = new Date(Math.max(Date.now(), current.updatedAt.getTime() + 1));
      const result = await this.calendars.updateOne(
        { _id: calendarId, status: "draft" },
        { $set: { status: "published", publishedAt: now, updatedAt: now, updatedBy: context.subjectId } },
        session
      );
      if (result.modifiedCount !== 1) {
        throw new ConflictException("Academic calendar changed before publication; reload and retry.");
      }
      await this.outbox.append({
        eventType: "academic.calendar.published",
        schemaVersion: 1,
        aggregateType: "academic-calendar",
        aggregateId: calendarId,
        payload: { calendarId }
      }, session);
      const updated: AcademicCalendarDocument = { ...current, status: "published", publishedAt: now, updatedAt: now, updatedBy: context.subjectId };
      await this.appendRevision(updated, "published", context.subjectId, session);
      return updated;
    });
  }
}
