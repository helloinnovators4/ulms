import { describe, expect, it } from 'vitest';
import { buildCalendarDraftPayload, buildCalendarMetadataPayload, buildCalendarTermsPayload } from './calendar-input.mjs';

const validCalendar = {
  academicYearCode: '2027-2028', name: 'Academic Year 2027/28', timezone: 'Europe/Amsterdam',
  startDate: '2027-08-01', endDate: '2028-07-31',
  terms: [{ code: 'term-1', name: 'Autumn term', startDate: '2027-08-01', endDate: '2027-12-20' }]
};

describe('academic calendar input contracts', () => {
  it('normalizes calendar and term codes and preserves a valid timezone', () => {
    const payload = buildCalendarDraftPayload(validCalendar);
    expect(payload.academicYearCode).toBe('2027-2028');
    expect(payload.terms[0].code).toBe('TERM-1');
    expect(payload.timezone).toBe('Europe/Amsterdam');
  });

  it('rejects overlapping or out-of-calendar terms and invalid timezones', () => {
    expect(() => buildCalendarDraftPayload({
      ...validCalendar,
      terms: [
        { code: 'TERM-1', name: 'Autumn', startDate: '2027-08-01', endDate: '2027-12-20' },
        { code: 'TERM-2', name: 'Winter', startDate: '2027-12-20', endDate: '2028-03-01' }
      ]
    })).toThrow(/CALENDAR_TERM_OVERLAP/);
    expect(() => buildCalendarDraftPayload({
      ...validCalendar, timezone: 'Not/A_Timezone'
    })).toThrow(/CALENDAR_TIMEZONE_INVALID/);
  });

  it('builds optimistic-concurrency metadata and term payloads', () => {
    const metadata = buildCalendarMetadataPayload(validCalendar, validCalendar.terms);
    expect(metadata.academicYearCode).toBe('2027-2028');
    const terms = buildCalendarTermsPayload(validCalendar.terms, validCalendar);
    expect(terms).toHaveLength(1);
    expect(terms[0].code).toBe('TERM-1');
  });
});
