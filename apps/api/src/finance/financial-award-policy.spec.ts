import { createFinancialAwardProposal, validateFinancialAwardApproval } from './financial-award-policy';

const validProposal = () => ({
  awardId: 'award-001', learnerId: 'learner-12', kind: 'scholarship',
  programReference: 'program-4', fundingSourceReference: 'fund-2026',
  eligibilityRuleReference: 'eligibility-merit-1', currency: 'EUR',
  valueType: 'fixed_minor', value: 125000, maximumValueMinor: 150000,
  effectiveFrom: '2026-09-01', effectiveTo: '2027-06-30',
  nonStackingGroup: 'tuition-support', reason: 'Merit award for academic year.',
});

const validApproval = () => ({
  awardId: 'award-001', requesterId: 'staff-1', approverId: 'staff-2',
  approvedAt: '2026-08-15', authorizationReference: 'grant-77', auditReference: 'audit-88',
});

describe('FIN financial award proposal and approval evidence policy', () => {
  it('creates an immutable draft proposal', () => {
    const proposal = createFinancialAwardProposal(validProposal());
    expect(proposal.schemaVersion).toBe(1);
    expect(proposal.status).toBe('draft');
    expect(Object.isFrozen(proposal)).toBe(true);
  });

  it('supports scholarship, sponsorship and waiver categories', () => {
    for (const kind of ['scholarship', 'sponsorship', 'waiver']) {
      expect(createFinancialAwardProposal({ ...validProposal(), kind }).kind).toBe(kind);
    }
    expect(() => createFinancialAwardProposal({ ...validProposal(), kind: 'discount' })).toThrow(TypeError);
  });

  it('validates fixed minor-unit values and percentage caps', () => {
    for (const value of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, 150001]) {
      expect(() => createFinancialAwardProposal({ ...validProposal(), value })).toThrow(TypeError);
    }
    expect(createFinancialAwardProposal({
      ...validProposal(), valueType: 'percentage', value: 100, maximumValueMinor: undefined,
    }).value).toBe(100);
    expect(() => createFinancialAwardProposal({
      ...validProposal(), valueType: 'percentage', value: 100.01, maximumValueMinor: undefined,
    })).toThrow(TypeError);
  });

  it('requires valid identifiers, funding and eligibility references', () => {
    for (const field of ['awardId', 'learnerId', 'programReference', 'fundingSourceReference', 'eligibilityRuleReference']) {
      expect(() => createFinancialAwardProposal({ ...validProposal(), [field]: '../other' })).toThrow(TypeError);
    }
  });

  it('validates currency, calendar dates and draft-only creation', () => {
    expect(() => createFinancialAwardProposal({ ...validProposal(), currency: 'eur' })).toThrow(TypeError);
    expect(() => createFinancialAwardProposal({ ...validProposal(), effectiveFrom: '2027-07-01' })).toThrow(TypeError);
    expect(() => createFinancialAwardProposal({ ...validProposal(), effectiveTo: '2026-02-30' })).toThrow(TypeError);
    expect(() => createFinancialAwardProposal({ ...validProposal(), status: 'approved' })).toThrow(TypeError);
  });

  it('rejects unknown and sensitive fields', () => {
    expect(() => createFinancialAwardProposal({ ...validProposal(), tenantId: 'tenant-1' })).toThrow(/unsupported/);
    expect(() => createFinancialAwardProposal({ ...validProposal(), bankAccount: 'secret' })).toThrow(/unsupported/);
    expect(() => createFinancialAwardProposal(null)).toThrow(TypeError);
  });

  it('requires independent approval evidence and valid references', () => {
    const approval = validateFinancialAwardApproval(validApproval());
    expect(approval.schemaVersion).toBe(1);
    expect(Object.isFrozen(approval)).toBe(true);
    expect(() => validateFinancialAwardApproval({ ...validApproval(), approverId: 'staff-1' })).toThrow(/different people/);
    expect(() => validateFinancialAwardApproval({ ...validApproval(), approvedAt: '2026-02-30' })).toThrow(TypeError);
  });

  it('rejects proxy-backed proposal and approval inputs without executing traps', () => {
    let invoked = 0;
    const proxy = new Proxy(validProposal(), {
      get() { invoked += 1; throw new Error('get trap executed'); },
      ownKeys() { invoked += 1; throw new Error('ownKeys trap executed'); },
      getPrototypeOf() { invoked += 1; throw new Error('prototype trap executed'); },
    });
    expect(() => createFinancialAwardProposal(proxy)).toThrow(/plain data object/);
    const approvalProxy = new Proxy(validApproval(), {
      get() { invoked += 1; throw new Error('approval get trap executed'); },
    });
    expect(() => validateFinancialAwardApproval(approvalProxy)).toThrow(/plain data object/);
    expect(invoked).toBe(0);
  });

  it('rejects revoked proposal and approval proxies without leaking reflection errors', () => {
    const revokedProposal = Proxy.revocable(validProposal(), {});
    revokedProposal.revoke();
    expect(() => createFinancialAwardProposal(revokedProposal.proxy)).toThrow(/plain data object/);
    const revokedApproval = Proxy.revocable(validApproval(), {});
    revokedApproval.revoke();
    expect(() => validateFinancialAwardApproval(revokedApproval.proxy)).toThrow(/plain data object/);
  });

  it('rejects accessor-backed values without executing getters', () => {
    let invoked = 0;
    const proposal = validProposal();
    Object.defineProperty(proposal, 'reason', { enumerable: true, get() { invoked += 1; throw new Error('getter executed'); } });
    expect(() => createFinancialAwardProposal(proposal)).toThrow(/data properties/);
    const approval = validApproval();
    Object.defineProperty(approval, 'auditReference', { enumerable: true, get() { invoked += 1; throw new Error('getter executed'); } });
    expect(() => validateFinancialAwardApproval(approval)).toThrow(/data properties/);
    expect(invoked).toBe(0);
  });

  it('returns approval evidence detached from caller-owned input', () => {
    const input = validApproval();
    const approval = validateFinancialAwardApproval(input);
    input.auditReference = 'changed-after-validation';
    expect(approval.auditReference).toBe('audit-88');
  });
});
