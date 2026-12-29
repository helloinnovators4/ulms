import { BadRequestException } from '@nestjs/common';
import { normalizeAcademicCalendarDraft } from './academic-calendar.service';

const valid = {
  academicYearCode: '2026-27', name: 'Academic Year 2026/27', timezone: 'Europe/Amsterdam',
  startDate: '2026-09-01', endDate: '2027-08-31',
  terms: [
    { code: 'AUTUMN', name: 'Autumn term', startDate: '2026-09-01', endDate: '2026-12-20' },
    { code: 'SPRING', name: 'Spring term', startDate: '2027-01-10', endDate: '2027-04-20' },
  ],
};

describe('academic calendar draft validation', () => {
  it('normalizes codes, dates and scheduled term status', () => {
    const result = normalizeAcademicCalendarDraft(valid);
    expect(result.academicYearCode).toBe('2026-27');
    expect(result.status).toBe('draft');
    expect(result.terms[0].status).toBe('scheduled');
    expect(result.startDate.toISOString()).toBe('2026-09-01T00:00:00.000Z');
  });

  it('rejects invalid timezone, invalid date and overlapping terms', () => {
    expect(() => normalizeAcademicCalendarDraft({ ...valid, timezone: 'Mars/Olympus' })).toThrow(BadRequestException);
    expect(() => normalizeAcademicCalendarDraft({ ...valid, startDate: '2026-02-30' })).toThrow(BadRequestException);
    expect(() => normalizeAcademicCalendarDraft({ ...valid, terms: [
      valid.terms[0], { ...valid.terms[1], startDate: '2026-12-20' },
    ] })).toThrow(BadRequestException);
  });

  it('keeps registration and examination windows inside the academic calendar range', () => {
    const withinCalendar = {
      ...valid,
      terms: [{
        ...valid.terms[0],
        registrationStartDate: '2026-09-01',
        registrationEndDate: '2026-09-15',
        examinationStartDate: '2026-12-21',
        examinationEndDate: '2027-01-05',
      }],
    };
    expect(normalizeAcademicCalendarDraft(withinCalendar).terms[0].registrationStartDate?.toISOString())
      .toBe('2026-09-01T00:00:00.000Z');
    expect(() => normalizeAcademicCalendarDraft({
      ...valid,
      terms: [{ ...valid.terms[0], registrationStartDate: '2026-09-01', registrationEndDate: '2027-09-01' }],
    })).toThrow(BadRequestException);
    expect(() => normalizeAcademicCalendarDraft({
      ...valid,
      terms: [{ ...valid.terms[0], examinationStartDate: '2026-09-01', examinationEndDate: '2027-09-01' }],
    })).toThrow(BadRequestException);
  });

  it('rejects sparse or extended term arrays', () => {
    const sparse = new Array(2);
    sparse[0] = valid.terms[0];
    sparse[1] = valid.terms[1];
    delete sparse[1];
    expect(() => normalizeAcademicCalendarDraft({ ...valid, terms: sparse })).toThrow(BadRequestException);
    const extended = [...valid.terms] as typeof valid.terms & { extra?: string };
    extended.extra = 'not-allowed';
    expect(() => normalizeAcademicCalendarDraft({ ...valid, terms: extended })).toThrow(BadRequestException);
  });

  it('rejects proxy-backed calendar records and term arrays before invoking proxy traps', () => {
    const recordTrap = jest.fn(() => {
      throw new Error('proxy record trap must not run');
    });
    const proxiedRecord = new Proxy({ ...valid }, { ownKeys: recordTrap });
    expect(() => normalizeAcademicCalendarDraft(proxiedRecord)).toThrow(BadRequestException);
    expect(recordTrap).not.toHaveBeenCalled();

    const arrayTrap = jest.fn(() => {
      throw new Error('proxy array trap must not run');
    });
    const proxiedTerms = new Proxy([...valid.terms], { getPrototypeOf: arrayTrap });
    expect(() => normalizeAcademicCalendarDraft({ ...valid, terms: proxiedTerms })).toThrow(BadRequestException);
    expect(arrayTrap).not.toHaveBeenCalled();

    const nestedTrap = jest.fn(() => {
      throw new Error('nested proxy trap must not run');
    });
    const proxiedTerm = new Proxy({ ...valid.terms[0] }, { ownKeys: nestedTrap });
    expect(() => normalizeAcademicCalendarDraft({ ...valid, terms: [proxiedTerm] })).toThrow(BadRequestException);
    expect(nestedTrap).not.toHaveBeenCalled();
  });

  it('rejects unknown fields, accessors and caller-supplied policy references', () => {
    expect(() => normalizeAcademicCalendarDraft({ ...valid, tenantId: 'other-tenant' })).toThrow(BadRequestException);
    const accessor = Object.defineProperty({ ...valid }, 'name', { enumerable: true, get: () => 'hostile' });
    expect(() => normalizeAcademicCalendarDraft(accessor)).toThrow(BadRequestException);
    expect(() => normalizeAcademicCalendarDraft({ ...valid, policyId: 'unverified-policy' })).toThrow(BadRequestException);
  });
});
