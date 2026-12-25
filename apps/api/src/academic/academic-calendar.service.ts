import { BadRequestException, ConflictException, ForbiddenException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TenantDocument } from '../database/tenant-scoped-collection';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { AuthorizationService } from '../security/authorization.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';

type TermStatus = 'scheduled' | 'active' | 'completed' | 'cancelled';
interface CalendarTerm {
  code: string; name: string; startDate: Date; endDate: Date; status: TermStatus;
  registrationStartDate?: Date; registrationEndDate?: Date;
  examinationStartDate?: Date; examinationEndDate?: Date;
}
interface AcademicCalendar extends TenantDocument {
  _id: string; academicYearCode: string; name: string; timezone: string;
  startDate: Date; endDate: Date; status: 'draft' | 'published' | 'archived';
  terms: CalendarTerm[]; createdBy: string; createdAt: Date; updatedBy: string; updatedAt: Date;
}
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const TEXT = (value: unknown, min: number, max: number): value is string =>
  typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;
function snapshotRecord(input: unknown, label: string, allowed: readonly string[]): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new BadRequestException(label + ' must be an object');
  const prototype = Object.getPrototypeOf(input);
  if (prototype !== Object.prototype && prototype !== null) throw new BadRequestException(label + ' must be a plain object');
  const result: Record<string, unknown> = Object.create(null);
  for (const key of Reflect.ownKeys(input)) {
    if (typeof key !== 'string' || !allowed.includes(key)) throw new BadRequestException(label + ' contains unsupported fields');
    const descriptor = Object.getOwnPropertyDescriptor(input, key);
    if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
      throw new BadRequestException(label + ' must contain data properties only');
    }
    result[key] = descriptor.value;
  }
  return result;
}
function dateOnly(value: unknown, label: string): Date {
  if (typeof value !== 'string' || !DATE_ONLY.test(value)) throw new BadRequestException(label + ' must be an ISO date');
  const date = new Date(value + 'T00:00:00.000Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new BadRequestException(label + ' is not a valid calendar date');
  }
  return date;
}
function iso(value: Date): string { return value.toISOString(); }
function isMongoDuplicateKeyError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const code = Object.getOwnPropertyDescriptor(error, 'code')?.value;
  return typeof code === 'number' && code === 11000;
}

export function normalizeAcademicCalendarDraft(input: unknown): Pick<AcademicCalendar, 'academicYearCode' | 'name' | 'timezone' | 'startDate' | 'endDate' | 'status' | 'terms'> {
  const raw = snapshotRecord(input, 'Academic calendar', [
    'academicYearCode', 'name', 'timezone', 'startDate', 'endDate', 'terms', 'policyId',
  ]);
  const academicYearCode = typeof raw.academicYearCode === 'string' ? raw.academicYearCode.trim().toUpperCase() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const timezone = typeof raw.timezone === 'string' ? raw.timezone.trim() : '';
  if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(academicYearCode)) throw new BadRequestException('Academic year code is invalid');
  if (!TEXT(name, 2, 120)) throw new BadRequestException('Calendar name must be 2–120 characters');
  try { new Intl.DateTimeFormat('en', { timeZone: timezone }); } catch { throw new BadRequestException('A valid IANA timezone is required'); }
  if (raw.policyId !== undefined && raw.policyId !== null && raw.policyId !== '') {
    throw new BadRequestException('Calendar policy references are not available in this API increment');
  }
  const startDate = dateOnly(raw.startDate, 'Calendar start date');
  const endDate = dateOnly(raw.endDate, 'Calendar end date');
  if (startDate > endDate) throw new BadRequestException('Calendar date range is invalid');
  const rawTerms = raw.terms;
  if (!Array.isArray(rawTerms) || Object.getPrototypeOf(rawTerms) !== Array.prototype || rawTerms.length < 1 || rawTerms.length > 50) {
    throw new BadRequestException('One to fifty calendar terms are required');
  }
  const termKeys = Reflect.ownKeys(rawTerms);
  if (termKeys.length !== rawTerms.length + 1 || termKeys.some(key => typeof key !== 'string' ||
    (key !== 'length' && (!/^(0|[1-9]\d*)$/.test(key) || Number(key) >= rawTerms.length)))) {
    throw new BadRequestException('Calendar terms must be a dense array without extra properties');
  }
  const denseTerms: unknown[] = [];
  for (let index = 0; index < rawTerms.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(rawTerms, String(index));
    if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
      throw new BadRequestException('Calendar terms must contain data elements only');
    }
    denseTerms.push(descriptor.value);
  }
  const terms: CalendarTerm[] = denseTerms.map((value, index) => {
    const term = snapshotRecord(value, 'Calendar term', [
      'code', 'name', 'startDate', 'endDate', 'registrationStartDate', 'registrationEndDate',
      'examinationStartDate', 'examinationEndDate',
    ]);
    const code = typeof term.code === 'string' ? term.code.trim().toUpperCase() : '';
    const termName = typeof term.name === 'string' ? term.name.trim() : '';
    if (!/^[A-Z0-9][A-Z0-9_-]{1,31}$/.test(code) || !TEXT(termName, 2, 120)) {
      throw new BadRequestException('Calendar term ' + (index + 1) + ' has an invalid code or name');
    }
    const termStart = dateOnly(term.startDate, 'Term start date');
    const termEnd = dateOnly(term.endDate, 'Term end date');
    if (termStart > termEnd || termStart < startDate || termEnd > endDate) {
      throw new BadRequestException('Calendar term dates must fall inside the calendar range');
    }
    const item: CalendarTerm = { code, name: termName, startDate: termStart, endDate: termEnd, status: 'scheduled' };
    for (const [fromKey, toKey, label] of [
      ['registrationStartDate', 'registrationEndDate', 'registration'],
      ['examinationStartDate', 'examinationEndDate', 'examination'],
    ] as const) {
      const from = term[fromKey], to = term[toKey];
      if ((from === undefined || from === null || from === '') !== (to === undefined || to === null || to === '')) {
        throw new BadRequestException('Both ' + label + ' window dates are required together');
      }
      if (from !== undefined && from !== null && from !== '') {
        const fromDate = dateOnly(from, label + ' start date');
        const toDate = dateOnly(to, label + ' end date');
        if (fromDate > toDate) throw new BadRequestException(label + ' window is invalid');
        item[fromKey] = fromDate; item[toKey] = toDate;
      }
    }
    return item;
  });
  const codes = new Set<string>();
  const ordered = [...terms].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  for (const term of terms) {
    if (codes.has(term.code)) throw new BadRequestException('Calendar term codes must be unique');
    codes.add(term.code);
  }
  for (let i = 1; i < ordered.length; i += 1) {
    if (ordered[i].startDate <= ordered[i - 1].endDate) throw new BadRequestException('Calendar terms must not overlap');
  }
  return { academicYearCode, name, timezone, startDate, endDate, status: 'draft', terms };
}

@Injectable()
export class AcademicCalendarService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly authorization: AuthorizationService,
    private readonly tenant: TenantRequestContext,
    private readonly audit: AuditEventService,
  ) {}

  async list(limitInput: unknown, requestId?: string) {
    await this.authorize('academic.calendar.read', requestId);
    const limit = limitInput === undefined ? 100 : typeof limitInput === 'string' && /^\d{1,3}$/.test(limitInput) ? Number(limitInput) : NaN;
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new BadRequestException('Calendar limit must be between 1 and 100');
    const rows = await this.database.tenantCollection<AcademicCalendar>('tenant_academic_calendars', this.tenant)
      .find({}, { projection: { tenantId: 0 } }).sort({ updatedAt: -1, _id: 1 }).limit(limit).toArray();
    await this.audit.append({ action: 'academic.calendar.list', resourceType: 'tenant', resourceId: this.tenant.tenantId, outcome: 'SUCCESS', requestId });
    return rows.map(row => this.present(row));
  }

  async create(input: unknown, requestId?: string) {
    await this.authorize('academic.calendar.create', requestId);
    const draft = normalizeAcademicCalendarDraft(input);
    const now = new Date();
    const calendar: AcademicCalendar = {
      ...draft, _id: randomUUID(), tenantId: this.tenant.tenantId,
      createdBy: this.tenant.actorId, createdAt: now, updatedBy: this.tenant.actorId, updatedAt: now,
    };
    const collection = this.database.tenantCollection<AcademicCalendar>('tenant_academic_calendars', this.tenant);
    try {
      await this.database.withTenantTransaction(async session => {
        await collection.insertOne(calendar, { session });
        await this.audit.append({
          action: 'academic.calendar.created', resourceType: 'academic_calendar',
          resourceId: calendar._id, outcome: 'SUCCESS', requestId,
        }, session);
      });
    } catch (error) {
      if (isMongoDuplicateKeyError(error)) {
        throw new ConflictException('An academic calendar already exists for this academic year code');
      }
      throw error;
    }
    return this.present(calendar);
  }

  private async authorize(action: string, requestId?: string): Promise<void> {
    if (!this.tenant.isEstablished) throw new ForbiddenException('Verified tenant context is required');
    const decision = await this.authorization.evaluate({
      action,
      subject: { actorId: this.tenant.actorId, membershipId: this.tenant.membershipId, roleIds: [...this.tenant.roleIds] },
      context: { tenantId: this.tenant.tenantId, requestId },
      resource: { tenantId: this.tenant.tenantId, type: 'tenant', id: this.tenant.tenantId, attributes: {} },
    });
    if (decision.outcome === 'FAILURE') throw new ServiceUnavailableException('Academic calendar authorization is unavailable');
    if (!decision.allowed) {
      await this.audit.append({ action: 'academic.calendar.authorization.denied', resourceType: 'tenant', resourceId: this.tenant.tenantId, outcome: 'DENIED', requestId });
      throw new ForbiddenException('The academic calendar operation is not authorized');
    }
  }

  private present(calendar: AcademicCalendar) {
    return {
      _id: calendar._id, academicYearCode: calendar.academicYearCode, name: calendar.name,
      timezone: calendar.timezone, startDate: iso(calendar.startDate), endDate: iso(calendar.endDate),
      status: calendar.status,
      terms: calendar.terms.map(term => ({
        code: term.code, name: term.name, startDate: iso(term.startDate), endDate: iso(term.endDate),
        status: term.status,
        ...(term.registrationStartDate ? { registrationStartDate: iso(term.registrationStartDate) } : {}),
        ...(term.registrationEndDate ? { registrationEndDate: iso(term.registrationEndDate) } : {}),
        ...(term.examinationStartDate ? { examinationStartDate: iso(term.examinationStartDate) } : {}),
        ...(term.examinationEndDate ? { examinationEndDate: iso(term.examinationEndDate) } : {}),
      })),
      createdAt: iso(calendar.createdAt), updatedAt: iso(calendar.updatedAt),
    };
  }
}
