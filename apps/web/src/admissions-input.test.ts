import { describe, expect, it } from 'vitest';
import { isAdmissionApplication, isAdmissionsIntake } from './admissions-contract.mjs';
import { normalizeAdmissionsApplicationInput, normalizeAdmissionsIntakeInput } from './admissions-input.mjs';

describe('admissions input contracts', () => {
  it('normalizes intake codes, qualification codes and UTC timestamps', () => {
    const result = normalizeAdmissionsIntakeInput({
      programId: 'program-123',
      code: ' 2027-intake-a ',
      name: ' September 2027 admissions ',
      opensAt: '2026-12-01T00:00:00.000Z',
      closesAt: '2027-01-01T00:00:00.000Z',
      minimumQualificationScore: '60',
      acceptedQualificationCodes: ' diploma, DEGREE, diploma '
    });
    expect(result.code).toBe('2027-INTAKE-A');
    expect(result.acceptedQualificationCodes).toEqual(['DIPLOMA', 'DEGREE']);
    expect(result.opensAt).toBe('2026-12-01T00:00:00.000Z');
  });

  it('rejects invalid intake windows and qualification scores', () => {
    expect(() => normalizeAdmissionsIntakeInput({
      programId: 'program-123', code: '2027-A', name: 'September intake',
      opensAt: '2027-01-01T00:00:00.000Z', closesAt: '2026-12-01T00:00:00.000Z',
      minimumQualificationScore: 60, acceptedQualificationCodes: 'DIPLOMA'
    })).toThrow(/application window/i);
    expect(() => normalizeAdmissionsIntakeInput({
      programId: 'program-123', code: '2027-A', name: 'September intake',
      opensAt: '2026-12-01T00:00:00.000Z', closesAt: '2027-01-01T00:00:00.000Z',
      minimumQualificationScore: 101, acceptedQualificationCodes: 'DIPLOMA'
    })).toThrow(/score/i);
  });

  it('normalizes applicant details and rejects malformed email addresses', () => {
    const result = normalizeAdmissionsApplicationInput({
      intakeId: 'intake-123', applicantName: ' Ada Applicant ', contactEmail: 'ada@example.edu',
      qualificationCode: ' diploma ', qualificationScore: '82'
    });
    expect(result).toEqual({
      intakeId: 'intake-123', applicantName: 'Ada Applicant', contactEmail: 'ada@example.edu',
      qualificationCode: 'DIPLOMA', qualificationScore: 82
    });
    expect(() => normalizeAdmissionsApplicationInput({
      intakeId: 'intake-123', applicantName: 'Ada Applicant', contactEmail: 'not-an-email',
      qualificationCode: 'DIPLOMA', qualificationScore: 82
    })).toThrow(/email/i);
  });

  it('rejects unexpected server fields in intake and application projections', () => {
    const now = '2026-12-19T00:00:00.000Z';
    const intake = {
      _id: 'intake-1', programId: 'program-1', code: '2027-A', name: 'September intake',
      opensAt: now, closesAt: '2027-01-01T00:00:00.000Z', minimumQualificationScore: 60,
      acceptedQualificationCodes: ['DIPLOMA'], status: 'open', createdAt: now, updatedAt: now
    };
    expect(isAdmissionsIntake(intake)).toBe(true);
    expect(isAdmissionsIntake({ ...intake, tenantId: 'leaked-tenant' })).toBe(false);
    const application = {
      _id: 'application-1', intakeId: 'intake-1', programId: 'program-1', applicantName: 'Ada Applicant',
      contactEmail: 'ada@example.edu', qualificationCode: 'DIPLOMA', qualificationScore: 82,
      eligibilityStatus: 'eligible', eligibilityReasons: [], status: 'submitted',
      submittedAt: now, updatedAt: now
    };
    expect(isAdmissionApplication(application)).toBe(true);
    expect(isAdmissionApplication({ ...application, studentProvisioned: true })).toBe(true);
    expect(isAdmissionApplication({ ...application, studentProvisioned: "yes" })).toBe(false);
    expect(isAdmissionApplication({ ...application, applicantSubjectId: 'private-subject' })).toBe(false);
  });
});
