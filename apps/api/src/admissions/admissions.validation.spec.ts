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

  it('rejects inherited, symbol, accessor and non-enumerable command fields without invoking getters', () => {
    const inherited = Object.assign(Object.create({ extra: true }), validApplication);
    expect(() => validateSubmitAdmissionApplication(inherited)).toThrow(/plain record/i);
    const symbolField = { ...validApplication, [Symbol('extra')]: true };
    expect(() => validateSubmitAdmissionApplication(symbolField)).toThrow(/plain record/i);
    const hidden = { ...validApplication };
    Object.defineProperty(hidden, 'hidden', { value: true, enumerable: false });
    expect(() => validateSubmitAdmissionApplication(hidden)).toThrow(/plain record/i);
    let getterCalled = false;
    const accessor = { ...validApplication };
    Object.defineProperty(accessor, 'applicantName', { enumerable: true, get() { getterCalled = true; return 'Ada Applicant'; } });
    expect(() => validateSubmitAdmissionApplication(accessor)).toThrow(/plain record/i);
    expect(getterCalled).toBe(false);
  });

  it('fails closed on revoked and throwing proxies', () => {
    const revoked = Proxy.revocable({ ...validApplication }, {});
    revoked.revoke();
    expect(() => validateSubmitAdmissionApplication(revoked.proxy)).toThrow(/plain record/i);
    const hostile = new Proxy({ ...validApplication }, { ownKeys() { throw new Error('hostile reflection'); } });
    expect(() => validateSubmitAdmissionApplication(hostile)).toThrow(/plain record/i);
  });

  it('snapshots qualification arrays and rejects sparse, accessor and extended arrays', () => {
    const sparse = new Array(1);
    expect(() => validateCreateAdmissionsIntake({ ...validIntake, acceptedQualificationCodes: sparse })).toThrow(/dense array/i);
    const accessor: string[] = [];
    Object.defineProperty(accessor, '0', { enumerable: true, configurable: true, get() { throw new Error('must not run'); } });
    Object.defineProperty(accessor, 'length', { value: 1 });
    expect(() => validateCreateAdmissionsIntake({ ...validIntake, acceptedQualificationCodes: accessor })).toThrow(/dense array/i);
    const extended = ['DIPLOMA'];
    (extended as unknown as Record<string, unknown>).unexpected = true;
    expect(() => validateCreateAdmissionsIntake({ ...validIntake, acceptedQualificationCodes: extended })).toThrow(/dense array/i);
  });

  it('rejects unknown fields on lifecycle commands', () => {
    expect(() => validateIntakeLifecycle({ expectedUpdatedAt: '2026-12-12T10:00:00.000Z', unexpected: true } as never)).toThrow(/plain record/i);
    expect(() => validateAdmissionDecision({ expectedUpdatedAt: '2026-12-12T10:00:00.000Z', decision: 'accepted', reason: 'Eligibility verified.', unexpected: true } as never)).toThrow(/plain record/i);
  });
});
