import { BadRequestException } from '@nestjs/common';
import { appendStudentLedgerEntry } from './student-account-ledger-policy';

const entry = (overrides: Record<string, unknown> = {}) => ({
  entryId: 'entry-001', tenantId: 'tenant-a', accountId: 'student-account-001', currency: 'EUR',
  direction: 'debit', amountMinor: 125000, sourceType: 'fee_charge', sourceId: 'fee-schedule-v1',
  idempotencyKey: 'billing-run-001', effectiveAt: '2026-12-01T00:00:00.000Z',
  recordedAt: '2026-12-02T00:00:00.000Z', actorId: 'billing-worker',
  reason: 'Published fee schedule charge', ...overrides,
});

describe('FIN-002 append-only student account ledger policy', () => {
  it('appends immutable minor-unit entries and computes debit-credit balance', () => {
    const charge = appendStudentLedgerEntry(null, entry());
    const paid = appendStudentLedgerEntry(charge, entry({
      entryId: 'entry-002', direction: 'credit', amountMinor: 50000, sourceType: 'payment',
      sourceId: 'payment-001', idempotencyKey: 'payment-event-001', reason: 'Payment settled',
    }));
    expect(paid.balanceMinor).toBe(75000);
    expect(paid.entries).toHaveLength(2);
    expect(Object.isFrozen(paid)).toBe(true);
    expect(Object.isFrozen(paid.entries)).toBe(true);
    expect(Object.isFrozen(paid.entries[0])).toBe(true);
  });

  it('allows credit balances but rejects unsafe balance arithmetic', () => {
    const credit = appendStudentLedgerEntry(null, entry({
      direction: 'credit', sourceType: 'payment', amountMinor: 200000,
    }));
    expect(credit.balanceMinor).toBe(-200000);
    const near = appendStudentLedgerEntry(null, entry({ amountMinor: Number.MAX_SAFE_INTEGER }));
    expect(() => appendStudentLedgerEntry(near, entry({
      entryId: 'entry-002', idempotencyKey: 'second-charge', amountMinor: 1,
    }))).toThrow(BadRequestException);
  });

  it('rejects duplicate IDs and idempotency keys', () => {
    const first = appendStudentLedgerEntry(null, entry());
    expect(() => appendStudentLedgerEntry(first, entry({ entryId: 'entry-002' }))).toThrow(BadRequestException);
    expect(() => appendStudentLedgerEntry(first, entry({ idempotencyKey: 'other-key' }))).toThrow(BadRequestException);
  });

  it('rejects scope changes and malformed money', () => {
    const first = appendStudentLedgerEntry(null, entry());
    for (const change of [
      { tenantId: 'tenant-b' }, { accountId: 'account-b' }, { currency: 'USD' },
      { amountMinor: 0 }, { amountMinor: 1.5 }, { amountMinor: -1 },
      { direction: 'refund' }, { currency: 'eur' }, { currency: 'ZZZ' }, { unexpected: true },
    ]) {
      expect(() => appendStudentLedgerEntry(first, entry({
        entryId: 'entry-002', idempotencyKey: 'key-002', ...change,
      }))).toThrow(BadRequestException);
    }
  });

  it('reverses an entry once with an exact opposite amount', () => {
    const charge = appendStudentLedgerEntry(null, entry());
    const reversed = appendStudentLedgerEntry(charge, entry({
      entryId: 'entry-reversal', direction: 'credit', sourceType: 'reversal',
      sourceId: 'entry-001', idempotencyKey: 'reverse-001', reversesEntryId: 'entry-001',
      reason: 'Correcting duplicate charge',
    }));
    expect(reversed.balanceMinor).toBe(0);
    expect(() => appendStudentLedgerEntry(reversed, entry({
      entryId: 'entry-reversal-2', direction: 'credit', sourceType: 'reversal',
      sourceId: 'entry-001', idempotencyKey: 'reverse-002', reversesEntryId: 'entry-001',
      reason: 'Second reversal',
    }))).toThrow(BadRequestException);
    expect(() => appendStudentLedgerEntry(charge, entry({
      entryId: 'entry-bad', direction: 'credit', sourceType: 'reversal',
      sourceId: 'entry-001', idempotencyKey: 'reverse-bad', amountMinor: 1,
      reversesEntryId: 'entry-001', reason: 'Incorrect reversal',
    }))).toThrow(BadRequestException);
  });

  it('requires valid timeline, actor, reason and reversal source', () => {
    for (const change of [
      { effectiveAt: 'tomorrow' }, { effectiveAt: '2026-12-03T00:00:00.000Z' },
      { actorId: '' }, { reason: ' ' }, { sourceId: '' }, { sourceType: 'reversal' },
    ]) {
      expect(() => appendStudentLedgerEntry(null, entry(change))).toThrow(BadRequestException);
    }
  });

  it('rejects inherited, symbol and non-enumerable ledger fields', () => {
    const inherited = Object.assign(Object.create({ tenantId: 'tenant-a' }), entry());
    delete inherited.tenantId;
    expect(() => appendStudentLedgerEntry(null, inherited)).toThrow(BadRequestException);
    const symbol = entry();
    (symbol as Record<PropertyKey, unknown>)[Symbol('hidden')] = 'unexpected';
    expect(() => appendStudentLedgerEntry(null, symbol)).toThrow(BadRequestException);
    const hidden = entry();
    Object.defineProperty(hidden, 'actorId', { value: 'billing-worker', enumerable: false });
    expect(() => appendStudentLedgerEntry(null, hidden)).toThrow(BadRequestException);
  });

  it('rejects accessor-backed ledger fields without invoking getters', () => {
    let invoked = false;
    const accessor = entry();
    Object.defineProperty(accessor, 'amountMinor', {
      enumerable: true, get: () => { invoked = true; return 125000; },
    });
    expect(() => appendStudentLedgerEntry(null, accessor)).toThrow(BadRequestException);
    expect(invoked).toBe(false);
  });

  it('fails closed on hostile input proxies and revoked proxies', () => {
    const hostile = new Proxy(entry(), { ownKeys: () => { throw new Error('reflection blocked'); } });
    expect(() => appendStudentLedgerEntry(null, hostile)).toThrow(BadRequestException);
    const revoked = Proxy.revocable(entry(), {});
    revoked.revoke();
    expect(() => appendStudentLedgerEntry(null, revoked.proxy)).toThrow(BadRequestException);
  });

  it('rejects hostile or forged current ledger state before appending', () => {
    const valid = appendStudentLedgerEntry(null, entry());
    let getterInvoked = false;
    const accessor = { ...valid };
    Object.defineProperty(accessor, 'balanceMinor', {
      enumerable: true, get: () => { getterInvoked = true; return valid.balanceMinor; },
    });
    expect(() => appendStudentLedgerEntry(accessor, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry',
    }))).toThrow(BadRequestException);
    expect(getterInvoked).toBe(false);
    const hostile = new Proxy(valid, { ownKeys: () => { throw new Error('ledger reflection blocked'); } });
    expect(() => appendStudentLedgerEntry(hostile, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry',
    }))).toThrow(BadRequestException);
    expect(() => appendStudentLedgerEntry({ ...valid, balanceMinor: valid.balanceMinor + 1 }, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry',
    }))).toThrow(BadRequestException);
    expect(() => appendStudentLedgerEntry({ ...valid, tenantId: 'tenant-other' }, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry',
    }))).toThrow(BadRequestException);
  });

  it('detaches historical entries and rejects inconsistent reversal history', () => {
    const valid = appendStudentLedgerEntry(null, entry());
    const mutable = { ...valid, entries: valid.entries.map(item => ({ ...item })) };
    const appended = appendStudentLedgerEntry(mutable, entry({
      entryId: 'entry-002', direction: 'credit', sourceType: 'payment',
      sourceId: 'payment-002', idempotencyKey: 'payment-002', reason: 'Payment settled',
    }));
    (mutable.entries[0] as { amountMinor: number }).amountMinor = 1;
    expect(appended.entries[0].amountMinor).toBe(125000);
    const badHistory = { ...valid, entries: [{ ...valid.entries[0], sourceType: 'reversal' as const }] };
    expect(() => appendStudentLedgerEntry(badHistory, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry',
    }))).toThrow(BadRequestException);
  });

  it('rejects revoked current-ledger and history-array proxies before reflection', () => {
    const revokedLedger = Proxy.revocable({}, {});
    revokedLedger.revoke();
    expect(() => appendStudentLedgerEntry(revokedLedger.proxy as never, entry())).toThrow(BadRequestException);
    const valid = appendStudentLedgerEntry(null, entry());
    const revokedEntries = Proxy.revocable([...valid.entries], {});
    revokedEntries.revoke();
    expect(() => appendStudentLedgerEntry({ ...valid, entries: revokedEntries.proxy }, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry',
    }))).toThrow(BadRequestException);
  });

  it('rejects decorated or subclassed historical entry arrays', () => {
    const valid = appendStudentLedgerEntry(null, entry());
    const decorated = [...valid.entries];
    Object.setPrototypeOf(decorated, {});
    expect(() => appendStudentLedgerEntry({ ...valid, entries: decorated }, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry',
    }))).toThrow(BadRequestException);
    const hidden = [...valid.entries];
    Object.defineProperty(hidden, 'unexpected', { value: true, enumerable: false });
    expect(() => appendStudentLedgerEntry({ ...valid, entries: hidden }, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry',
    }))).toThrow(BadRequestException);
  });
});


  it('rejects proxies before invoking traps on entries and historical ledger state', () => {
    let entryTrapCalled = false;
    const proxiedEntry = new Proxy(entry(), {
      getPrototypeOf() { entryTrapCalled = true; throw new Error('entry trap'); },
      ownKeys() { entryTrapCalled = true; throw new Error('entry keys trap'); }
    });
    expect(() => appendStudentLedgerEntry(null, proxiedEntry)).toThrow(BadRequestException);
    expect(entryTrapCalled).toBe(false);

    const valid = appendStudentLedgerEntry(null, entry());
    let ledgerTrapCalled = false;
    const proxiedLedger = new Proxy(valid, {
      getPrototypeOf() { ledgerTrapCalled = true; throw new Error('ledger trap'); },
      ownKeys() { ledgerTrapCalled = true; throw new Error('ledger keys trap'); }
    });
    expect(() => appendStudentLedgerEntry(proxiedLedger, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry'
    }))).toThrow(BadRequestException);
    expect(ledgerTrapCalled).toBe(false);

    let historyTrapCalled = false;
    const proxiedHistory = new Proxy([...valid.entries], {
      getPrototypeOf() { historyTrapCalled = true; throw new Error('history trap'); },
      ownKeys() { historyTrapCalled = true; throw new Error('history keys trap'); }
    });
    expect(() => appendStudentLedgerEntry({ ...valid, entries: proxiedHistory }, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry'
    }))).toThrow(BadRequestException);
    expect(historyTrapCalled).toBe(false);
  });

  it('bounds historical ledger history before iterating it', () => {
    const valid = appendStudentLedgerEntry(null, entry());
    const oversized = new Array(10_001);
    expect(() => appendStudentLedgerEntry({ ...valid, entries: oversized }, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry'
    }))).toThrow(BadRequestException);
  });


  it('rejects unsupported currency codes in reconstructed historical ledger state', () => {
    const valid = appendStudentLedgerEntry(null, entry());
    const forged = {
      ...valid,
      currency: 'ZZZ',
      entries: valid.entries.map(item => ({ ...item, currency: 'ZZZ' })),
    };
    expect(() => appendStudentLedgerEntry(forged, entry({
      entryId: 'entry-002', idempotencyKey: 'second-entry', currency: 'ZZZ',
    }))).toThrow(BadRequestException);
  });
