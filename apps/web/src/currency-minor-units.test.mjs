import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { formatCurrencyMinorUnits } from "./currency-minor-units.mjs";

describe("currency minor-unit formatting", () => {
  it("formats two-decimal currencies without changing their minor-unit value", () => {
    assert.equal(formatCurrencyMinorUnits(12345, "EUR", "en-US"), "€123.45");
  });
  
  it("respects zero-decimal and three-decimal ISO currencies", () => {
    assert.equal(formatCurrencyMinorUnits(12345, "JPY", "en-US"), "¥12,345");
    assert.equal(formatCurrencyMinorUnits(12345, "KWD", "en-US"), "KWD 12.345");
  });
  
  it("preserves negative ledger balances and rejects unsafe amounts or invalid codes", () => {
    assert.equal(formatCurrencyMinorUnits(-12345, "EUR", "en-US"), "-€123.45");
    assert.throws(() => formatCurrencyMinorUnits(Number.MAX_SAFE_INTEGER + 1, "EUR"), TypeError);
    assert.throws(() => formatCurrencyMinorUnits(100, "EURO"), RangeError);
    assert.throws(() => formatCurrencyMinorUnits(100, "ZZZ"), RangeError);
  });
});
