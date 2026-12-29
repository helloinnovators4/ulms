import { BadRequestException } from '@nestjs/common';
import { createRefundRequest, reviewRefundRequest, markRefundSubmitted, applyVerifiedRefundEvent } from './refund-policy';

const tenant = 'tenant-a';
const payment = () => ({ tenantId: tenant, intentId: 'payment-001', studentAccountId: 'account-001', providerId: 'provider-a', providerAccountRef: 'merchant-a', providerPaymentRef: 'provider-payment-001', amountMinor: 10000, currency: 'EUR', status: 'captured', events: [{ eventType: 'captured', providerEventId: 'capture-001' }] });
const ledger = () => ({ tenantId: tenant, accountId: 'account-001', currency: 'EUR', direction: 'credit', amountMinor: 10000, sourceType: 'payment', sourceId: 'payment-001' });
const input = (overrides = {}) => ({ refundId: 'refund-001', amountMinor: 2500, currency: 'EUR', reasonCode: 'billing_error', reason: 'Duplicate tuition payment', idempotencyKey: 'refund-key-0001', requestedAt: '2026-12-22T10:00:00.000Z', ...overrides });
const request = (overrides = {}) => createRefundRequest(input(overrides), tenant, 'finance-maker', payment(), ledger());
const approved = () => reviewRefundRequest(request(), tenant, 'finance-checker', { decision: 'approved', reviewedAt: '2026-12-22T10:05:00.000Z', reason: 'Validated duplicate payment' });
const submitted = () => markRefundSubmitted(approved(), tenant, 'merchant-a', { providerRefundRef: 'provider-refund-001', submittedAt: '2026-12-22T10:08:00.000Z' });
const event = (overrides = {}) => ({ providerRefundRef: 'provider-refund-001', providerEventId: 'refund-event-001', providerPaymentRef: 'provider-payment-001', eventType: 'succeeded', amountMinor: 2500, currency: 'EUR', occurredAt: '2026-12-22T10:10:00.000Z', receivedAt: '2026-12-22T10:11:00.000Z', ...overrides });
const proof = (overrides = {}) => ({ outcome: 'verified', providerId: 'provider-a', providerAccountRef: 'merchant-a', providerRefundRef: 'provider-refund-001', providerEventId: 'refund-event-001', providerPaymentRef: 'provider-payment-001', verificationId: 'verification-001', method: 'webhook-signature', verifiedAt: '2026-12-22T10:10:30.000Z', ...overrides });

describe('FIN-006 refund policy', () => {
  it('creates an immutable refund from captured tenant-bound payment and matching ledger evidence', () => {
    const value = request(); expect(value.status).toBe('requested'); expect(value.tenantId).toBe(tenant); expect(Object.isFrozen(value)).toBe(true);
  });
  it('rejects cross-tenant, uncaptured, mismatched-ledger and over-refund evidence', () => {
    expect(() => createRefundRequest(input(), 'tenant-b', 'maker', payment(), ledger())).toThrow(BadRequestException);
    expect(() => createRefundRequest(input(), tenant, 'maker', { ...payment(), status: 'pending' }, ledger())).toThrow(BadRequestException);
    expect(() => createRefundRequest(input(), tenant, 'maker', payment(), { ...ledger(), sourceId: 'other' })).toThrow(BadRequestException);
    const prior = [{ tenantId: tenant, refundId: 'prior-1', paymentIntentId: 'payment-001', studentAccountId: 'account-001', currency: 'EUR', amountMinor: 8000, idempotencyKey: 'prior-key-0001', status: 'settled' }];
    expect(() => createRefundRequest(input({ amountMinor: 2500 }), tenant, 'maker', payment(), ledger(), prior)).toThrow(BadRequestException);
  });
  it('rejects unrecognized currency codes even when they match the three-letter shape', () => {
    expect(() => createRefundRequest(input(), tenant, 'maker', { ...payment(), currency: 'ZZZ' }, { ...ledger(), currency: 'ZZZ' })).toThrow(BadRequestException);
    expect(() => request({ currency: 'ZZZ' })).toThrow(BadRequestException);
  });
  it('rejects proxy and accessor-backed input without executing getters', () => {
    let invoked = false;
    const hostile = new Proxy(input(), { getPrototypeOf() { invoked = true; throw new Error('blocked'); } });
    expect(() => createRefundRequest(hostile, tenant, 'maker', payment(), ledger())).toThrow(BadRequestException);
    const accessor = input(); Object.defineProperty(accessor, 'reason', { enumerable: true, get() { invoked = true; throw new Error('getter'); } });
    expect(() => createRefundRequest(accessor, tenant, 'maker', payment(), ledger())).toThrow(BadRequestException);
    expect(invoked).toBe(false);
  });
  it('rejects revoked refund input and prior-refund array proxies before reflection', () => {
    const revokedInput = Proxy.revocable(input(), {});
    const revokedPrior = Proxy.revocable([], {});
    revokedInput.revoke();
    revokedPrior.revoke();
    expect(() => createRefundRequest(revokedInput.proxy, tenant, 'maker', payment(), ledger())).toThrow(BadRequestException);
    expect(() => createRefundRequest(input(), tenant, 'maker', payment(), ledger(), revokedPrior.proxy)).toThrow(BadRequestException);
  });
  it('enforces maker-checker separation and ordered state transitions', () => {
    const current = request();
    expect(() => reviewRefundRequest(current, tenant, 'finance-maker', { decision: 'approved', reviewedAt: '2026-12-22T10:05:00.000Z', reason: 'same actor' })).toThrow(BadRequestException);
    const reviewed = approved(); expect(reviewed.status).toBe('approved');
    expect(() => markRefundSubmitted(reviewed, tenant, 'other-merchant', { providerRefundRef: 'ref', submittedAt: '2026-12-22T10:08:00.000Z' })).toThrow(BadRequestException);
    expect(submitted().status).toBe('submitted');
  });
  it('requires matching provider verification before recording settlement or failure', () => {
    const queued = submitted();
    expect(() => applyVerifiedRefundEvent(queued, event(), tenant, { ...proof(), outcome: 'unverified' })).toThrow(BadRequestException);
    expect(() => applyVerifiedRefundEvent(queued, event({ amountMinor: 2501 }), tenant, proof())).toThrow(BadRequestException);
    const settled = applyVerifiedRefundEvent(queued, event(), tenant, proof());
    expect(settled.status).toBe('settled'); expect(Object.isFrozen(settled)).toBe(true);
    expect(applyVerifiedRefundEvent(queued, event({ eventType: 'failed' }), tenant, proof()).status).toBe('failed');
  });
  it('rejects provider outcomes from another tenant and events predating submission', () => {
    const queued = submitted();
    expect(() => applyVerifiedRefundEvent(queued, event(), 'tenant-b', proof())).toThrow(BadRequestException);
    expect(() => applyVerifiedRefundEvent(queued, event({ occurredAt: '2026-12-22T10:07:59.999Z' }), tenant, proof())).toThrow(BadRequestException);
  });


  it('rejects prior refund reservations with malformed idempotency keys', () => {
    const prior = [{ tenantId: tenant, refundId: 'prior-refund-001', paymentIntentId: 'payment-001', studentAccountId: 'account-001', currency: 'EUR', amountMinor: 1000, idempotencyKey: 'short', status: 'settled' }];
    expect(() => createRefundRequest(input(), tenant, 'finance-maker', payment(), ledger(), prior)).toThrow(/priorRefund.idempotencyKey.*valid refund idempotency key/i);
  });
});


describe('FIN-006 current transition evidence boundary', () => {
  it('rejects Proxy-backed current refund records before executing traps in every transition', () => {
    let invoked = false;
    const hostile = new Proxy(request(), {
      getPrototypeOf() { invoked = true; throw new Error('current refund trap'); },
      ownKeys() { invoked = true; throw new Error('current refund trap'); },
      get() { invoked = true; throw new Error('current refund trap'); }
    });
    expect(() => reviewRefundRequest(hostile, tenant, 'finance-checker', {
      decision: 'approved', reviewedAt: '2026-12-22T10:05:00.000Z', reason: 'Reviewed'
    })).toThrow(BadRequestException);
    expect(() => markRefundSubmitted(hostile, tenant, 'merchant-a', {
      providerRefundRef: 'provider-refund-001', submittedAt: '2026-12-22T10:08:00.000Z'
    })).toThrow(BadRequestException);
    expect(() => applyVerifiedRefundEvent(hostile, event(), tenant, proof())).toThrow(BadRequestException);
    expect(invoked).toBe(false);
  });

  it('rejects accessor-backed and decorated current refund evidence', () => {
    const accessor = { ...request() };
    Object.defineProperty(accessor, 'status', { enumerable: true, get() { throw new Error('getter executed'); } });
    expect(() => reviewRefundRequest(accessor as never, tenant, 'finance-checker', {
      decision: 'approved', reviewedAt: '2026-12-22T10:05:00.000Z', reason: 'Reviewed'
    })).toThrow(BadRequestException);
    const decorated = { ...request(), unexpected: true };
    expect(() => markRefundSubmitted(decorated as never, tenant, 'merchant-a', {
      providerRefundRef: 'provider-refund-001', submittedAt: '2026-12-22T10:08:00.000Z'
    })).toThrow(BadRequestException);
  });
});
