import {
  validateAdmissionDecision, validateApplicationLifecycle, validateApplicationWithdrawal,
  validateCreateAdmissionsIntake, validateIntakeLifecycle, validateSubmitAdmissionApplication
} from './admissions.validation';

const validIntake = {
  programId: 'program-1', code: '2027-INTAKE-A', name: 'September 2027 admissions',
  opensAt: '2026-12-01T00:00:00.000Z', closesAt: '2027-01-01T00:00:00.000Z',
  minimumQualificationScore: 60, acceptedQualificationCodes: ['DIPLOMA', 'DEGREE']
};
const validApplication = {
  intakeId: 'intake-1', applicantName: 'Ada Applicant', contactEmail: 'ada@example.edu',
  qualificationCode: 'DIPLOMA', qualificationScore: 80
};

describe('admissions validation', () => {
  it('validates intake programme, window and explicit eligibility rules', () => {
    expect(() => validateCreateAdmissionsIntake(validIntake)).not.toThrow();
    expect(() => validateCreateAdmissionsIntake({ ...validIntake, closesAt: validIntake.opensAt })).toThrow(/closing timestamp/i);
    expect(() => validateCreateAdmissionsIntake({ ...validIntake, minimumQualificationScore: 101 })).toThrow(/score/i);
    expect(() => validateCreateAdmissionsIntake({ ...validIntake, acceptedQualificationCodes: ['DIPLOMA', 'DIPLOMA'] })).toThrow(/unique/i);
  });

  it('validates applicant and qualification data', () => {
    expect(() => validateSubmitAdmissionApplication(validApplication)).not.toThrow();
    expect(() => validateSubmitAdmissionApplication({ ...validApplication, contactEmail: 'not-an-email' })).toThrow(/email/i);
    expect(() => validateSubmitAdmissionApplication({ ...validApplication, qualificationScore: Infinity })).toThrow(/score/i);
    expect(() => validateSubmitAdmissionApplication({ ...validApplication, qualificationCode: 'bad code' })).toThrow(/qualification code/i);
  });

  it('requires optimistic versions and reasoned decisions and withdrawals', () => {
    const expectedUpdatedAt = '2026-12-12T10:00:00.000Z';
    expect(() => validateIntakeLifecycle({ expectedUpdatedAt })).not.toThrow();
    expect(() => validateApplicationLifecycle({ expectedUpdatedAt, reason: 'Applicant request.' })).not.toThrow();
    expect(() => validateAdmissionDecision({ expectedUpdatedAt, decision: 'accepted', reason: 'Eligibility verified.' })).not.toThrow();
    expect(() => validateAdmissionDecision({ expectedUpdatedAt, decision: 'accepted', reason: 'ok' })).toThrow(/5–500/);
    expect(() => validateApplicationLifecycle({ expectedUpdatedAt: 'not-a-date' })).toThrow(/timestamp/i);
    expect(() => validateApplicationWithdrawal({ expectedUpdatedAt, reason: 'I accepted another university offer.' })).not.toThrow();
    expect(() => validateApplicationWithdrawal({ expectedUpdatedAt, reason: 'No.' })).toThrow(/5–500/);
  });
});
