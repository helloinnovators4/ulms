import { createVerifiedPaymentReceipt } from './payment-receipt-policy';

const valid = () => ({
  receiptId: 'receipt-001',
  receiptNumber: 'ULMS/2026/0001',
  tenantId: 'tenant-a',
  invoiceId: 'invoice-001',
  paymentAttemptId: 'attempt-001',
  issuerReference: 'institution-01',
  amountMinor: 12500,
  currency: 'EUR',
  issuedAt: '2026-12-22T10:15:00.000Z',
  settlement: {
    status: 'succeeded',
    providerReference: 'provider-ref-001',
    providerEventId: '6ba7b811-9dad-41d1-80b4-00c04fd430c8',
    verificationReference: 'webhook-verification-001',
    settledAt: '2026-12-22T10:14:00.000Z'
  }
});

describe('FIN-004 immutable payment receipt policy', () => {
  it('creates a frozen receipt only from successful, provenance-bound settlement evidence', () => {
    const receipt = createVerifiedPaymentReceipt(valid());
    expect(receipt.schemaVersion).toBe(1);
    expect(receipt.status).toBe('issued');
    expect(receipt.amountMinor).toBe(12500);
    expect(receipt.currency).toBe('EUR');
    expect(receipt.settlement.status).toBe('succeeded');
    expect(Object.isFrozen(receipt)).toBe(true);
    expect(Object.isFrozen(receipt.settlement)).toBe(true);
  });

  it('rejects pending, failed, cancelled and expired payment evidence', () => {
    for (const status of ['created', 'pending', 'failed', 'cancelled', 'expired']) {
      expect(() => createVerifiedPaymentReceipt({
        ...valid(), settlement: { ...valid().settlement, status }
      })).toThrow(/succeeded payment/);
    }
  });

  it('requires safe identifiers, bounded receipt number and provider provenance', () => {
    expect(() => createVerifiedPaymentReceipt({ ...valid(), tenantId: '../other' })).toThrow(TypeError);
    expect(() => createVerifiedPaymentReceipt({ ...valid(), receiptNumber: '' })).toThrow(TypeError);
    expect(() => createVerifiedPaymentReceipt({
      ...valid(), settlement: { ...valid().settlement, providerEventId: 'not-a-uuid' }
    })).toThrow(TypeError);
    expect(() => createVerifiedPaymentReceipt({
      ...valid(), settlement: { ...valid().settlement, verificationReference: '' }
    })).toThrow(TypeError);
  });

  it('rejects unsafe monetary values and unsupported ISO currency codes', () => {
    for (const amountMinor of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => createVerifiedPaymentReceipt({ ...valid(), amountMinor })).toThrow(TypeError);
    }
    expect(() => createVerifiedPaymentReceipt({ ...valid(), currency: 'eur' })).toThrow(TypeError);
    expect(() => createVerifiedPaymentReceipt({ ...valid(), currency: 'ZZZ' })).toThrow(TypeError);
  });

  it('requires canonical UTC timestamps and issue time not before settlement', () => {
    expect(() => createVerifiedPaymentReceipt({
      ...valid(), issuedAt: '2026-12-22T10:13:00.000Z'
    })).toThrow(/before the verified settlement/);
    for (const issuedAt of ['2026-02-30T10:15:00.000Z', '2026-12-22T10:15:00Z', '2026-12-22T10:15:00.0Z']) {
      expect(() => createVerifiedPaymentReceipt({ ...valid(), issuedAt })).toThrow(TypeError);
    }
    expect(() => createVerifiedPaymentReceipt({
      ...valid(), settlement: { ...valid().settlement, settledAt: '2026-12-22' }
    })).toThrow(TypeError);
  });

  it('rejects unknown and sensitive fields', () => {
    expect(() => createVerifiedPaymentReceipt({ ...valid(), cardNumber: '4111111111111111' })).toThrow(/unsupported/);
    expect(() => createVerifiedPaymentReceipt({ ...valid(), accessToken: 'secret' })).toThrow(/unsupported/);
    expect(() => createVerifiedPaymentReceipt(null)).toThrow(TypeError);
  });

  it('rejects accessor-backed inputs without invoking getters', () => {
    const input = valid();
    Object.defineProperty(input, 'tenantId', {
      enumerable: true, get() { throw new Error('getter executed'); }
    });
    expect(() => createVerifiedPaymentReceipt(input)).toThrow(/accessor-backed/);
  });

  it('rejects revoked receipt and settlement proxies without throwing', () => {\n    const receipt = Proxy.revocable({ ...valid() }, {});\n    const settlement = Proxy.revocable({ ...valid().settlement }, {});\n    receipt.revoke();\n    settlement.revoke();\n    expect(() => createVerifiedPaymentReceipt(receipt.proxy)).toThrow(/plain object/);\n    expect(() => createVerifiedPaymentReceipt({ ...valid(), settlement: settlement.proxy })).toThrow(/settlement evidence is required/);\n  });\n\n  it('rejects proxy-backed receipt and settlement objects without invoking proxy traps', () => {
    const throwingProxy = (value: object) => new Proxy(value, {
      getPrototypeOf() { throw new Error('proxy trap executed'); },
      ownKeys() { throw new Error('proxy trap executed'); }
    });
    expect(() => createVerifiedPaymentReceipt(throwingProxy(valid()))).toThrow(/plain object/);
    expect(() => createVerifiedPaymentReceipt({
      ...valid(), settlement: throwingProxy(valid().settlement)
    })).toThrow(/settlement evidence is required/);
  });
});
