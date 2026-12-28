import { BadRequestException } from "@nestjs/common";
import { createReconciliationPreview } from "./reconciliation-policy";

const line = (overrides: Record<string, unknown> = {}) => ({
  lineId: "settlement-line-001", providerId: "provider-eu-01",
  providerAccountReference: "merchant-account-01", providerReference: "invoice-2026-001",
  amountMinor: 12_500, currency: "EUR", direction: "inflow", ...overrides
});
const source = (overrides: Record<string, unknown> = {}) => ({
  recordId: "ledger-record-001", providerId: "provider-eu-01",
  providerAccountReference: "merchant-account-01", providerReference: "invoice-2026-001",
  expectedAmountMinor: 12_500, currency: "EUR", direction: "inflow", ...overrides
});
const preview = (settlementLines = [line()], sourceRecords = [source()]) =>
  createReconciliationPreview({ settlementLines, sourceRecords });

describe("FIN-007 reconciliation preview policy", () => {
  it("matches provider/account/reference scoped lines and returns immutable output", () => {
    const result = preview();
    expect(result.status).toBe("preview");
    expect(result.matchedCount).toBe(1);
    expect(result.lines[0].status).toBe("matched");
    expect(result.lines[0].sourceRecordId).toBe("ledger-record-001");
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.lines)).toBe(true);
    expect(Object.isFrozen(result.lines[0])).toBe(true);
    expect(Object.isFrozen(result.totalsByCurrency[0])).toBe(true);
  });

  it("aggregates split settlements without rounding", () => {
    const result = preview([
      line({ lineId: "settlement-002", amountMinor: 4_000 }),
      line({ lineId: "settlement-001", amountMinor: 8_500 })
    ]);
    expect(result.matchedCount).toBe(2);
    expect(result.lines.map(row => row.lineId)).toEqual(["settlement-001", "settlement-002"]);
    expect(result.totalsByCurrency[0].settlementAmountMinor).toBe(12_500);
  });

  it("classifies missing, ambiguous, partial and excess source matches", () => {
    expect(preview([line()], []).lines[0].status).toBe("unmatched");
    expect(preview([line()], [source(), source({ recordId: "ledger-record-002" })]).lines[0].status).toBe("ambiguous_source");
    expect(preview([line({ amountMinor: 6_000 })]).lines[0].status).toBe("partial_settlement");
    expect(preview([line({ amountMinor: 13_000 })]).lines[0].status).toBe("amount_mismatch");
  });

  it("reports currency and direction mismatches separately", () => {
    const result = preview([
      line({ lineId: "currency-line", currency: "USD" }),
      line({ lineId: "direction-line", direction: "outflow" })
    ]);
    expect(result.lines.map(row => row.status)).toEqual(["currency_mismatch", "direction_mismatch"]);
    expect(result.exceptionCount).toBe(2);
    expect(result.totalsByCurrency).toHaveLength(2);
  });

  it("does not match across provider or provider-account boundaries", () => {
    const result = preview([
      line({ providerId: "provider-other" }),
      line({ lineId: "account-line", providerAccountReference: "merchant-account-other" })
    ]);
    expect(result.lines.map(row => row.status)).toEqual(["unmatched", "unmatched"]);
  });

  it("rejects duplicate settlement and source identifiers", () => {
    expect(() => preview([line(), line()])).toThrow(BadRequestException);
    expect(() => preview([line()], [source(), source()])).toThrow(BadRequestException);
  });

  it("rejects malformed, sparse, oversized and accessor-backed inputs", () => {
    expect(() => createReconciliationPreview(null)).toThrow(BadRequestException);
    expect(() => createReconciliationPreview({ settlementLines: {}, sourceRecords: [] })).toThrow(BadRequestException);
    expect(() => preview(new Array(1))).toThrow(BadRequestException);
    const accessor = line();
    Object.defineProperty(accessor, "amountMinor", { enumerable: true, get: () => { throw new Error("getter executed"); } });
    expect(() => preview([accessor])).toThrow(BadRequestException);
    expect(() => preview(new Array(10_001).fill(line()), [])).toThrow(BadRequestException);
  });

  it("rejects unknown fields, symbols, invalid amounts, currency and directions", () => {
    expect(() => preview([line({ unexpected: true })])).toThrow(BadRequestException);
    const symbolRecord = line();
    Object.defineProperty(symbolRecord, Symbol("hidden"), { enumerable: true, value: true });
    expect(() => preview([symbolRecord])).toThrow(BadRequestException);
    for (const amountMinor of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => preview([line({ amountMinor })])).toThrow(BadRequestException);
    }
    expect(() => preview([line({ currency: "EU" })])).toThrow(BadRequestException);
    expect(() => preview([line({ direction: "sideways" })])).toThrow(BadRequestException);
  });

  it("rejects revoked record and array proxies before native reflection", () => {\n    const record = Proxy.revocable({}, {});\n    const array = Proxy.revocable([], {});\n    record.revoke();\n    array.revoke();\n    expect(() => createReconciliationPreview(record.proxy)).toThrow(BadRequestException);\n    expect(() => createReconciliationPreview({ settlementLines: array.proxy, sourceRecords: [] })).toThrow(BadRequestException);\n  });\n\n  it("rejects safe-integer overflow and hostile Proxy reflection traps", () => {
    const lines = [
      line({ lineId: "overflow-1", amountMinor: Number.MAX_SAFE_INTEGER }),
      line({ lineId: "overflow-2", amountMinor: 1 })
    ];
    expect(() => preview(lines, [source({ expectedAmountMinor: Number.MAX_SAFE_INTEGER })])).toThrow(BadRequestException);
    const hostile = new Proxy({}, { getPrototypeOf() { throw new Error("proxy trap"); } });
    expect(() => createReconciliationPreview(hostile)).toThrow(BadRequestException);
  });
  it("uses locale-independent code-point ordering for line IDs and currency totals", () => {
    const result = preview([
      line({ lineId: "a-2", currency: "USD" }),
      line({ lineId: "a-10", currency: "EUR" }),
      line({ lineId: "A-1", currency: "GBP" })
    ], [
      source({ providerReference: "invoice-2026-001", expectedAmountMinor: 37_500 })
    ]);
    expect(result.lines.map(row => row.lineId)).toEqual(["A-1", "a-10", "a-2"]);
    expect(result.totalsByCurrency.map(row => row.currency)).toEqual(["EUR", "GBP", "USD"]);
  });

});
