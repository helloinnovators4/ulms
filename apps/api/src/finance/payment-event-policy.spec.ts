import { BadRequestException } from '@nestjs/common';
import {
  createPaymentIntent,
  bindProviderPaymentReference,
  applyVerifiedPaymentEvent,
} from './payment-event-policy';

const tenant = 'tenant-a';
const intentInput = (overrides = {}) => ({
  intentId: 'intent-001',
  studentAccountId: 'student-account-001',
  providerId: 'provider-x',
  providerAccountRef: 'merchant-account-a',
  amountMinor: 12500,
  currency: 'EUR',
  idempotencyKey: 'billing-intent-001',
  purposeRef: 'invoice-001',
  createdBy: 'student-001',
  createdAt: '2026-12-01T10:00:00.000Z',
  expiresAt: '2026-12-02T10:00:00.000Z',
  ...overrides,
});
const intent = () => bindProviderPaymentReference(
  createPaymentIntent(intentInput(), tenant), tenant, { providerPaymentRef: 'provider-payment-001' },
);
const event = (overrides = {}) => ({
  providerEventId: 'provider-event-001',
  providerPaymentRef: 'provider-payment-001',
  eventType: 'authorized',
  amountMinor: 12500,
  currency: 'EUR',
  occurredAt: '2026-12-01T10:05:00.000Z',
  receivedAt: '2026-12-01T10:05:01.000Z',
  ...overrides,
});
const proof = (overrides = {}) => ({
  outcome: 'verified',
  providerId: 'provider-x',
  providerAccountRef: 'merchant-account-a',
  providerEventId: 'provider-event-001',
  providerPaymentRef: 'provider-payment-001',
  verificationId: 'verification-001',
  method: 'webhook-signature',
  verifiedAt: '2026-12-01T10:05:00.500Z',
  ...overrides,
});

describe('FIN-003 tenant-bound payment intent and verified event policy', () => {
  it('creates a frozen tenant-bound pending intent without accepting client tenant scope', () => {
    const value = createPaymentIntent(intentInput(), tenant);
    expect(value.tenantId).toBe(tenant);
    expect(value.status).toBe('pending');
    expect(value.events).toEqual([]);
    expect(Object.isFrozen(value)).toBe(true);
    expect(Object.isFrozen(value.events)).toBe(true);
    expect(() => createPaymentIntent({ ...intentInput(), tenantId: 'tenant-b' }, tenant)).toThrow(BadRequestException);
  });

  it('rejects malformed intent identity, money, currency, idempotency and timestamps', () => {
    for (const change of [
      { intentId: '' }, { studentAccountId: '../other' }, { amountMinor: 0 },
      { amountMinor: 1.5 }, { currency: 'eur' }, { currency: 'ZZZ' },
      { idempotencyKey: 'short' }, { createdAt: 'tomorrow' },
      { expiresAt: '2026-11-30T00:00:00.000Z' }, { extra: true },
    ]) {
      expect(() => createPaymentIntent(intentInput(change), tenant)).toThrow(BadRequestException);
    }
  });

  it('binds a provider reference once and only within the trusted tenant', () => {
    const pending = createPaymentIntent(intentInput(), tenant);
    const bound = bindProviderPaymentReference(pending, tenant, { providerPaymentRef: 'provider-payment-001' });
    expect(bound.providerPaymentRef).toBe('provider-payment-001');
    expect(Object.isFrozen(bound)).toBe(true);
    expect(() => bindProviderPaymentReference(bound, tenant, { providerPaymentRef: 'other' })).toThrow(BadRequestException);
    expect(() => bindProviderPaymentReference(pending, 'tenant-b', { providerPaymentRef: 'provider-payment-001' })).toThrow(BadRequestException);
  });

  it('accepts verified authorization then capture and freezes event history', () => {
    const authorized = applyVerifiedPaymentEvent(intent(), event(), tenant, proof());
    const captured = applyVerifiedPaymentEvent(authorized, event({
      providerEventId: 'provider-event-002', eventType: 'captured',
      occurredAt: '2026-12-01T10:06:00.000Z', receivedAt: '2026-12-01T10:06:01.000Z',
    }), tenant, proof({
      providerEventId: 'provider-event-002', verificationId: 'verification-002',
      verifiedAt: '2026-12-01T10:06:00.500Z',
    }));
    expect(authorized.status).toBe('authorized');
    expect(captured.status).toBe('captured');
    expect(captured.events).toHaveLength(2);
    expect(Object.isFrozen(captured.events)).toBe(true);
    expect(Object.isFrozen(captured.events[1])).toBe(true);
  });

  it('accepts direct capture but never trusts a browser/client success flag', () => {
    expect(applyVerifiedPaymentEvent(intent(), event({ eventType: 'captured' }), tenant, proof()).status).toBe('captured');
    expect(() => applyVerifiedPaymentEvent(intent(), { ...event(), verified: true }, tenant, proof())).toThrow(BadRequestException);
  });

  it('rejects mismatched provider, event, payment reference, amount and currency', () => {
    const current = intent();
    for (const [incoming, verification] of [
      [event(), proof({ providerId: 'provider-y' })],
      [event(), proof({ providerAccountRef: 'merchant-b' })],
      [event(), proof({ providerEventId: 'other-event' })],
      [event(), proof({ providerPaymentRef: 'other-payment' })],
      [event({ providerPaymentRef: 'other-payment' }), proof()],
      [event({ amountMinor: 12501 }), proof()],
      [event({ currency: 'USD' }), proof()],
    ]) {
      expect(() => applyVerifiedPaymentEvent(current, incoming, tenant, verification)).toThrow(BadRequestException);
    }
  });

  it('requires trusted verified evidence and rejects duplicate provider events', () => {
    expect(() => applyVerifiedPaymentEvent(intent(), event(), tenant, proof({ outcome: 'unverified' }))).toThrow(BadRequestException);
    const first = applyVerifiedPaymentEvent(intent(), event(), tenant, proof());
    expect(() => applyVerifiedPaymentEvent(first, event(), tenant, proof())).toThrow(BadRequestException);
  });

  it('enforces monotonic event transitions and terminal states', () => {
    const failed = applyVerifiedPaymentEvent(intent(), event({ eventType: 'failed' }), tenant, proof());
    expect(failed.status).toBe('failed');
    expect(() => applyVerifiedPaymentEvent(failed, event({
      providerEventId: 'event-2', eventType: 'captured',
    }), tenant, proof({ providerEventId: 'event-2', verificationId: 'verification-2' }))).toThrow(BadRequestException);
    const authorized = applyVerifiedPaymentEvent(intent(), event(), tenant, proof());
    expect(() => applyVerifiedPaymentEvent(authorized, event({
      providerEventId: 'event-3', eventType: 'cancelled',
    }), tenant, proof({ providerEventId: 'event-3', verificationId: 'verification-3' }))).toThrow(BadRequestException);
  });

  it('rejects future event/verification timestamps and cross-tenant processing', () => {
    expect(() => applyVerifiedPaymentEvent(intent(), event({
      occurredAt: '2026-12-01T10:06:00.000Z',
    }), tenant, proof())).toThrow(BadRequestException);
    expect(() => applyVerifiedPaymentEvent(intent(), event(), 'tenant-b', proof())).toThrow(BadRequestException);
  });

  it('requires a provider reference before applying events', () => {
    const pending = createPaymentIntent(intentInput(), tenant);
    expect(() => applyVerifiedPaymentEvent(pending, event(), tenant, proof())).toThrow(BadRequestException);
  });

  it('rejects events predating intent creation or occurring after expiry', () => {
    const current = intent();
    expect(() => applyVerifiedPaymentEvent(current, event({
      occurredAt: '2026-12-01T09:59:59.999Z', receivedAt: '2026-12-01T10:00:00.000Z',
    }), tenant, proof({ verifiedAt: '2026-12-01T10:00:00.000Z' }))).toThrow(BadRequestException);
    expect(() => applyVerifiedPaymentEvent(current, event({
      occurredAt: '2026-12-02T10:00:00.001Z', receivedAt: '2026-12-02T10:00:01.000Z',
    }), tenant, proof({ verifiedAt: '2026-12-02T10:00:00.500Z' }))).toThrow(BadRequestException);
  });

  it('accepts delayed delivery when the provider event occurred inside the intent validity window', () => {
    const delayed = applyVerifiedPaymentEvent(intent(), event({
      occurredAt: '2026-12-02T09:59:59.000Z', receivedAt: '2026-12-02T10:05:00.000Z',
    }), tenant, proof({ verifiedAt: '2026-12-02T10:04:59.000Z' }));
    expect(delayed.status).toBe('authorized');
    expect(delayed.events[0].occurredAt).toBe('2026-12-02T09:59:59.000Z');
  });

  it('rejects Proxy-backed intent, event and verification records without invoking traps', () => {
    let trapCalls = 0;
    const hostile = (value: object) => new Proxy(value, {
      getPrototypeOf() { trapCalls += 1; throw new Error('prototype trap'); },
      ownKeys() { trapCalls += 1; throw new Error('keys trap'); },
      getOwnPropertyDescriptor() { trapCalls += 1; throw new Error('descriptor trap'); },
    });
    expect(() => createPaymentIntent(hostile(intentInput()), tenant)).toThrow(BadRequestException);
    expect(() => bindProviderPaymentReference(createPaymentIntent(intentInput(), tenant), tenant,
      hostile({ providerPaymentRef: 'provider-payment-001' }))).toThrow(BadRequestException);
    expect(() => applyVerifiedPaymentEvent(intent(), hostile(event()), tenant, proof())).toThrow(BadRequestException);
    expect(() => applyVerifiedPaymentEvent(intent(), event(), tenant, hostile(proof()))).toThrow(BadRequestException);
    expect(trapCalls).toBe(0);
  });

  it('rejects accessor, symbol and non-enumerable record fields without invoking getters', () => {
    let getterCalls = 0;
    const accessor = intentInput();
    Object.defineProperty(accessor, 'intentId', {
      enumerable: true, get() { getterCalls += 1; return 'intent-001'; },
    });
    const symbolField = { ...intentInput(), [Symbol('hidden')]: true };
    const nonEnumerable = { ...intentInput() };
    Object.defineProperty(nonEnumerable, 'hidden', { value: true, enumerable: false });
    expect(() => createPaymentIntent(accessor, tenant)).toThrow(BadRequestException);
    expect(() => createPaymentIntent(symbolField, tenant)).toThrow(BadRequestException);
    expect(() => createPaymentIntent(nonEnumerable, tenant)).toThrow(BadRequestException);
    expect(getterCalls).toBe(0);
  });

  it('rejects Proxy-backed, sparse, accessor and decorated payment event history', () => {
    let trapCalls = 0;
    let getterCalls = 0;
    const proxyEvents = new Proxy([], {
      get() { trapCalls += 1; throw new Error('array get trap'); },
      ownKeys() { trapCalls += 1; throw new Error('array keys trap'); },
    });
    const base = intent();
    expect(() => applyVerifiedPaymentEvent({ ...base, events: proxyEvents } as never, event(), tenant, proof())).toThrow(BadRequestException);
    const sparse: unknown[] = [];
    sparse.length = 1;
    expect(() => applyVerifiedPaymentEvent({ ...base, events: sparse } as never, event(), tenant, proof())).toThrow(BadRequestException);
    const accessorEvent = [{ providerEventId: 'prior-event' }];
    Object.defineProperty(accessorEvent, '0', {
      enumerable: true, get() { getterCalls += 1; return { providerEventId: 'prior-event' }; },
    });
    expect(() => applyVerifiedPaymentEvent({ ...base, events: accessorEvent } as never, event(), tenant, proof())).toThrow(BadRequestException);
    const decorated: unknown[] & { extra?: string } = [];
    decorated.extra = 'unexpected';
    expect(() => applyVerifiedPaymentEvent({ ...base, events: decorated } as never, event(), tenant, proof())).toThrow(BadRequestException);
    expect(trapCalls).toBe(0);
    expect(getterCalls).toBe(0);
  });

  it('rejects Proxy-backed current payment intents before reading their properties', () => {
    let trapCalls = 0;
    const hostile = new Proxy(intent(), {
      get() { trapCalls += 1; throw new Error('current intent get trap'); },
      getPrototypeOf() { trapCalls += 1; throw new Error('current intent prototype trap'); },
      ownKeys() { trapCalls += 1; throw new Error('current intent keys trap'); },
    });
    expect(() => bindProviderPaymentReference(hostile as never, tenant, {
      providerPaymentRef: 'provider-payment-002',
    })).toThrow(BadRequestException);
    expect(() => applyVerifiedPaymentEvent(hostile as never, event(), tenant, proof())).toThrow(BadRequestException);
    expect(trapCalls).toBe(0);
  });

  it('rejects malformed or accessor-backed current payment intent state without invoking getters', () => {
    let getterCalls = 0;
    const accessor = { ...intent() };
    Object.defineProperty(accessor, 'tenantId', {
      enumerable: true, get() { getterCalls += 1; return tenant; },
    });
    expect(() => bindProviderPaymentReference(accessor as never, tenant, {
      providerPaymentRef: 'provider-payment-002',
    })).toThrow(BadRequestException);
    const inherited = Object.assign(Object.create({ privileged: true }), intent());
    expect(() => applyVerifiedPaymentEvent(inherited as never, event(), tenant, proof())).toThrow(BadRequestException);
    expect(getterCalls).toBe(0);
  });

  it('rejects revoked Proxy records and event arrays as controlled policy errors', () => {
    const revokedRecord = Proxy.revocable(intentInput(), {});
    revokedRecord.revoke();
    expect(() => createPaymentIntent(revokedRecord.proxy, tenant)).toThrow(BadRequestException);
    const revokedArray = Proxy.revocable([], {});
    revokedArray.revoke();
    expect(() => applyVerifiedPaymentEvent({ ...intent(), events: revokedArray.proxy } as never, event(), tenant, proof())).toThrow(BadRequestException);
  });
});

it('detaches and freezes every prior payment event history entry', () => {
    const first = applyVerifiedPaymentEvent(intent(), event(), tenant, proof());
    const mutablePrior: Record<string, unknown> = { ...first.events[0] };
    const next = applyVerifiedPaymentEvent(
      { ...first, events: [mutablePrior] } as never,
      event({ providerEventId: 'provider-event-002', eventType: 'captured', occurredAt: '2026-12-01T10:06:00.000Z', receivedAt: '2026-12-01T10:06:01.000Z' }),
      tenant,
      proof({ providerEventId: 'provider-event-002', verificationId: 'verification-002', verifiedAt: '2026-12-01T10:06:00.500Z' }),
    );
    mutablePrior.providerEventId = 'tampered-after-validation';
    mutablePrior.eventType = 'failed';
    expect(next.events[0].providerEventId).toBe('provider-event-001');
    expect(next.events[0].eventType).toBe('authorized');
    expect(Object.isFrozen(next.events[0])).toBe(true);
  });

  it('rejects malformed, duplicate and accessor-backed prior event history', () => {
    const base = intent();
    const validEvent = {
      providerEventId: 'provider-event-001', providerPaymentRef: 'provider-payment-001',
      eventType: 'authorized', amountMinor: 12500, currency: 'EUR',
      occurredAt: '2026-12-01T10:05:00.000Z', receivedAt: '2026-12-01T10:05:01.000Z',
      verificationId: 'verification-001', verificationMethod: 'webhook-signature',
      verifiedAt: '2026-12-01T10:05:00.500Z',
    };
    expect(() => applyVerifiedPaymentEvent({ ...base, events: [validEvent] } as never, event(), tenant, proof())).toThrow(BadRequestException);
    expect(() => applyVerifiedPaymentEvent({ ...base, events: [validEvent, { ...validEvent }] } as never, event(), tenant, proof())).toThrow(/duplicate provider event IDs/i);
    const accessor = { ...validEvent };
    Object.defineProperty(accessor, 'verificationId', { enumerable: true, get() { throw new Error('history getter executed'); } });
    expect(() => applyVerifiedPaymentEvent({ ...base, events: [accessor] } as never, event(), tenant, proof())).toThrow(BadRequestException);
  });


  it('rejects prior history entries with invalid payment semantics and revoked entry proxies', () => {
    const base = intent();
    const prior = {
      providerEventId: 'provider-event-prior', providerPaymentRef: 'provider-payment-001',
      eventType: 'authorized', amountMinor: 12500, currency: 'EUR',
      occurredAt: '2026-12-01T10:04:59.000Z', receivedAt: '2026-12-01T10:05:00.000Z',
      verificationId: 'verification-prior', verificationMethod: 'webhook-signature',
      verifiedAt: '2026-12-01T10:04:59.500Z',
    };
    const invalid: unknown[] = [
      { ...prior, eventType: 'settled' }, { ...prior, amountMinor: 0 },
      { ...prior, currency: 'ZZZ' }, { ...prior, occurredAt: 'not-a-date' },
      { ...prior, occurredAt: '2026-12-01T10:05:02.000Z' },
      { ...prior, verifiedAt: '2026-12-01T10:05:02.000Z' },
      { ...prior, verificationMethod: 'untrusted' }, { ...prior, verificationId: '' },
    ];
    for (const entry of invalid) {
      expect(() => applyVerifiedPaymentEvent({ ...base, events: [entry] } as never, event(), tenant, proof())).toThrow(BadRequestException);
    }
    const revoked = Proxy.revocable(prior, {});
    revoked.revoke();
    expect(() => applyVerifiedPaymentEvent({ ...base, events: [revoked.proxy] } as never, event(), tenant, proof())).toThrow(BadRequestException);
  });

});
