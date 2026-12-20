import { test } from "vitest";
import assert from "node:assert/strict";
import { isPolicyList, isPolicyAuditPage } from "./calendar-policy-contract.mjs";

const policy = {
  _id: "p1", policyCode: "AY", version: 1, name: "Academic year", status: "draft",
  timezone: "Europe/Amsterdam", effectiveFrom: "2027-01-01T00:00:00.000Z", effectiveTo: null,
  academicYearBoundary: { month: 9, day: 1 },
  termRules: { minimumTerms: 2, maximumTerms: 4, minimumDurationDays: 30, maximumDurationDays: 180, minimumGapDays: 0, maximumGapDays: 30 },
  registrationWindowDays: 30, examinationWindowDays: 30, holidays: [],
  createdAt: "2026-01-01T00:00:00.000Z"
};
const audit = { _id: "a1", policyId: "p1", policyCode: "AY", version: 1, action: "draft-created", actorId: "actor", occurredAt: "2026-01-01T00:00:00.000Z" };

test("original repository calendar policy contract rejects invalid timezones and duplicate holiday codes", () => {
  const holiday = { code: "HOLIDAY", name: "Winter break", startDate: "2027-12-20T00:00:00.000Z", endDate: "2027-12-31T00:00:00.000Z" };
  assert.equal(isPolicyList([policy]), true);
  assert.equal(isPolicyList([{ ...policy, timezone: "Mars/Olympus_Mons" }]), false);
  assert.equal(isPolicyList([{ ...policy, holidays: [holiday, holiday] }]), false);
  assert.equal(isPolicyList([{ ...policy, holidays: [{ ...holiday, startDate: "not-a-date" }] }]), false);
  assert.equal(isPolicyList([{ ...policy, academicYearBoundary: { month: 2, day: 30 } }]), false);
  assert.equal(isPolicyList([{ ...policy, termRules: { ...policy.termRules, maximumTerms: 1 } }]), false);
  assert.equal(isPolicyList([{ ...policy, createdAt: "yesterday" }]), false);
});

test("original repository calendar policy audit contract requires canonical actor and event data", () => {
  assert.equal(isPolicyAuditPage([audit]), true);
  assert.equal(isPolicyAuditPage([{ ...audit, actorId: "" }]), false);
  assert.equal(isPolicyAuditPage([{ ...audit, occurredAt: "yesterday" }]), false);
});
