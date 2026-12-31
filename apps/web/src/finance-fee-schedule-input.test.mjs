import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { validateFeeScheduleDraft } from "./finance-fee-schedule-input.mjs";

describe("finance fee-schedule input validation", () => {
  const valid = () => ({
    programId: "BSC-CS", termId: "calendar:TERM1", currency: "EUR",
    effectiveFrom: "2027-01-01", effectiveTo: "2027-06-30",
    lines: [
      { code: "TUITION", description: "Tuition", amountMinor: 125000, dueOffsetDays: 0, refundable: false },
      { code: "LAB", description: "Laboratory", amountMinor: 5000, dueOffsetDays: 30, refundable: true }
    ]
  });
  
  it("accepts a valid fee schedule draft without replacing server-side currency and reference checks", () => {
    assert.equal(validateFeeScheduleDraft(valid()), "");
  });
  
  it("rejects malformed identifiers, currency syntax and calendar dates", () => {
    for (const mutate of [
      value => { value.programId = "../escape"; },
      value => { value.termId = ""; },
      value => { value.currency = "EURO"; },
      value => { value.effectiveFrom = "2027-02-30"; },
      value => { value.effectiveTo = "2026-12-31"; }
    ]) {
      const value = valid(); mutate(value);
      assert.notEqual(validateFeeScheduleDraft(value), "");
    }
  });
  
  it("rejects duplicate fee codes and invalid line values before submitting", () => {
    const duplicate = valid(); duplicate.lines[1].code = duplicate.lines[0].code;
    assert.match(validateFeeScheduleDraft(duplicate), /unique/);
    for (const mutate of [
      line => { line.description = "  "; },
      line => { line.amountMinor = -1; },
      line => { line.amountMinor = Number.MAX_SAFE_INTEGER + 1; },
      line => { line.dueOffsetDays = 3651; },
      line => { line.refundable = "false"; }
    ]) {
      const value = valid(); mutate(value.lines[0]);
      assert.notEqual(validateFeeScheduleDraft(value), "");
    }
  });
  
  it("rejects totals that overflow safe integer arithmetic and unbounded line counts", () => {
    const overflow = valid();
    overflow.lines = [
      { code: "A", description: "A", amountMinor: Number.MAX_SAFE_INTEGER, dueOffsetDays: 0, refundable: false },
      { code: "B", description: "B", amountMinor: 1, dueOffsetDays: 0, refundable: false }
    ];
    assert.match(validateFeeScheduleDraft(overflow), /safe integer/);
    const tooMany = valid(); tooMany.lines = Array.from({ length: 101 }, (_, index) => ({
      code: "FEE" + index, description: "Fee " + index, amountMinor: 0, dueOffsetDays: 0, refundable: false
    }));
    assert.match(validateFeeScheduleDraft(tooMany), /between 1 and 100/);
  });
});
