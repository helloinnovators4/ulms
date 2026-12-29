import test from "node:test";
import assert from "node:assert/strict";
import { isAdmissionApplication } from "./admissions-contract.mjs";

const now = "2026-12-19T00:00:00.000Z";
const acceptedApplication = {
  _id: "application-1",
  intakeId: "intake-1",
  programId: "program-1",
  applicantName: "Ada Applicant",
  contactEmail: "ada@example.edu",
  qualificationCode: "DIPLOMA",
  qualificationScore: 82,
  eligibilityStatus: "eligible",
  eligibilityReasons: [],
  status: "accepted",
  submittedAt: now,
  updatedAt: now,
  decidedAt: now,
  decisionReason: "Eligibility requirements verified."
};

test("admissions application contract accepts persisted student hand-off state", () => {
  assert.equal(isAdmissionApplication(acceptedApplication), true);
  assert.equal(isAdmissionApplication({ ...acceptedApplication, studentProvisioned: true }), true);
  assert.equal(isAdmissionApplication({ ...acceptedApplication, studentProvisioned: false }), true);
  assert.equal(isAdmissionApplication({ ...acceptedApplication, studentProvisioned: "yes" }), false);
});


test("admissions list contracts reject duplicate persisted identifiers", async () => {
  const { isAdmissionsIntakeList, isAdmissionApplicationList } = await import("./admissions-contract.mjs");
  const intake = {
    _id: "intake-1", programId: "program-1", code: "INTAKE_1", name: "December intake",
    opensAt: "2026-12-01T00:00:00.000Z", closesAt: "2027-01-01T00:00:00.000Z",
    minimumQualificationScore: 50, acceptedQualificationCodes: ["DIPLOMA"], status: "open",
    createdAt: now, updatedAt: now
  };
  assert.equal(isAdmissionsIntakeList({ items: [intake], limit: 10 }), true);
  assert.equal(isAdmissionsIntakeList({ items: [intake, intake], limit: 10 }), false);
  assert.equal(isAdmissionsIntakeList({ items: [intake], limit: 0 }), false);
  assert.equal(isAdmissionApplicationList({ items: [acceptedApplication], limit: 10 }), true);
  assert.equal(isAdmissionApplicationList({ items: [acceptedApplication, acceptedApplication], limit: 10 }), false);
  assert.equal(isAdmissionApplicationList({ items: [acceptedApplication], limit: 101 }), false);
});
