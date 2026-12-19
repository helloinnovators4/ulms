import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { ClientSession } from "mongodb";
import { TenantContextService } from "../tenancy/tenant-context.service";
import { TenantMongoCollection, TenantOwnedDocument } from "../tenancy/tenant-mongo-collection";
import { TenantMongoCollectionFactory } from "../tenancy/tenant-mongo-collection.factory";
import { AcademicCalendarDocument } from "./calendar.types";

export type AcademicTermDependencyType =
  | "timetable" | "course-offering" | "enrolment" | "attendance" | "assessment" | "finance";

export interface AcademicTermDependencyDocument extends TenantOwnedDocument {
  _id: string;
  calendarId: string;
  termCode: string;
  dependencyType: AcademicTermDependencyType;
  dependencyId: string;
  status: "active" | "released";
  createdBy: string;
  createdAt: Date;
  releasedBy?: string;
  releasedAt?: Date;
}

/**
 * Internal cross-domain registry. Call register/release inside the same
 * MongoDB transaction as the dependent domain mutation. The calendar
 * cancellation workflow treats any active registry entry as a hard blocker.
 */
@Injectable()
export class AcademicTermDependencyService {
  constructor(
    private readonly tenantContext: TenantContextService,
    private readonly collections: TenantMongoCollectionFactory
  ) {}

  private get calendars(): TenantMongoCollection<AcademicCalendarDocument> {
    return this.collections.forCollection<AcademicCalendarDocument>("academic_calendars");
  }

  private get dependencyGuards(): TenantMongoCollection<{
    _id: string;
    tenantId: string;
    calendarId: string;
    termCode: string;
    revision: number;
    updatedAt: Date;
  } & TenantOwnedDocument> {
    return this.collections.forCollection("academic_term_dependency_guards");
  }

  /**
   * All dependency writers and calendar cancellation must update the same
   * tenant/calendar/term guard in their caller transaction. This is the
   * serialization point that prevents registration racing past cancellation.
   */
  private async advanceDependencyGuard(
    calendarId: string,
    termCode: string,
    session: ClientSession
  ): Promise<void> {
    const context = this.tenantContext.require();
    const guardId = context.tenantId + ":" + calendarId + ":" + termCode;
    const existing = await this.dependencyGuards.findOne({ _id: guardId }, session);
    if (!existing) {
      try {
        await this.dependencyGuards.insertOne({
          _id: guardId,
          tenantId: context.tenantId,
          calendarId,
          termCode,
          revision: 0,
          updatedAt: new Date()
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

  private get dependencies(): TenantMongoCollection<AcademicTermDependencyDocument> {
    return this.collections.forCollection<AcademicTermDependencyDocument>("academic_term_dependencies");
  }

  async register(
    input: { calendarId: string; termCode: string; dependencyType: AcademicTermDependencyType; dependencyId: string },
    session: ClientSession
  ): Promise<AcademicTermDependencyDocument> {
    const context = this.tenantContext.require();
    if (!input || typeof input !== "object" ||
        typeof input.calendarId !== "string" || input.calendarId.length < 1 || input.calendarId.length > 128 ||
        typeof input.termCode !== "string" || !/^[A-Z0-9_-]{1,24}$/.test(input.termCode) ||
        typeof input.dependencyId !== "string" || input.dependencyId.length < 1 || input.dependencyId.length > 128 ||
        !["timetable", "course-offering", "enrolment", "attendance", "assessment", "finance"].includes(input.dependencyType)) {
      throw new BadRequestException("Academic term dependency identity is invalid.");
    }
    const calendar = await this.calendars.findOne({ _id: input.calendarId }, session);
    if (!calendar) throw new NotFoundException("Academic calendar was not found.");
    if (calendar.status !== "published") {
      throw new ConflictException("Dependencies can be registered only against published academic calendars.");
    }
    const term = calendar.terms.find((candidate) => candidate.code === input.termCode);
    if (!term) throw new NotFoundException("Academic calendar term was not found.");
    if (term.status === "cancelled" || term.status === "completed") {
      throw new ConflictException("Dependencies cannot be registered against cancelled or completed terms.");
    }
    await this.advanceDependencyGuard(input.calendarId, input.termCode, session);
    const now = new Date();
    const dependency: AcademicTermDependencyDocument = {
      _id: randomUUID(),
      tenantId: context.tenantId,
      calendarId: input.calendarId,
      termCode: input.termCode,
      dependencyType: input.dependencyType,
      dependencyId: input.dependencyId,
      status: "active",
      createdBy: context.subjectId,
      createdAt: now
    };
    try {
      await this.dependencies.insertOne(dependency, session);
      return dependency;
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException("This academic term dependency is already registered.");
      }
      throw error;
    }
  }

  /**
   * Releases a dependency when present. This supports pre-registry legacy
   * enrolments while preserving transactional release for all newly registered
   * enrolments. The lookup and release share the caller's transaction.
   */
  async releaseIfRegistered(
    input: { calendarId: string; termCode: string; dependencyType: AcademicTermDependencyType; dependencyId: string },
    session: ClientSession
  ): Promise<boolean> {
    const existing = await this.dependencies.findOne({
      calendarId: input.calendarId,
      termCode: input.termCode,
      dependencyType: input.dependencyType,
      dependencyId: input.dependencyId
    }, session);
    if (!existing || existing.status === "released") return false;
    await this.release(input, session);
    return true;
  }

  async release(
    input: { calendarId: string; termCode: string; dependencyType: AcademicTermDependencyType; dependencyId: string },
    session: ClientSession
  ): Promise<void> {
    const context = this.tenantContext.require();
    const current = await this.dependencies.findOne({
      calendarId: input.calendarId,
      termCode: input.termCode,
      dependencyType: input.dependencyType,
      dependencyId: input.dependencyId
    }, session);
    if (!current) throw new NotFoundException("Academic term dependency was not found.");
    if (current.status === "released") return;
    await this.advanceDependencyGuard(input.calendarId, input.termCode, session);
    const releasedAt = new Date();
    const result = await this.dependencies.updateOne(
      { _id: current._id, status: "active" },
      { $set: { status: "released", releasedBy: context.subjectId, releasedAt } },
      session
    );
    if (result.modifiedCount !== 1) {
      throw new ConflictException("Academic term dependency changed before release; retry the operation.");
    }
  }
}
