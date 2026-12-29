import { describe, expect, it } from "vitest";
import {
  isAdmissionApplication,
  isAdmissionApplicationList,
  isAdmissionsIntakeList,
} from "./admissions-contract.mjs";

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
  decisionReason: "Eligibility requirements verified.",
};

describe("admissions response contracts", () => {
  it("accepts persisted student hand-off state and rejects invalid projection fields", () => {
    expect(isAdmissionApplication(acceptedApplication)).toBe(true);
    expect(isAdmissionApplication({ ...acceptedApplication, studentProvisioned: true })).toBe(true);
    expect(isAdmissionApplication({ ...acceptedApplication, studentProvisioned: false })).toBe(true);
    expect(isAdmissionApplication({ ...acceptedApplication, studentProvisioned: "yes" })).toBe(false);
  });

  it("rejects duplicate persisted identifiers in intake and application lists", () => {
    const intake = {
      _id: "intake-1",
      programId: "program-1",
      code: "INTAKE_1",
      name: "December intake",
      opensAt: "2026-12-01T00:00:00.000Z",
      closesAt: "2027-01-01T00:00:00.000Z",
      minimumQualificationScore: 50,
      acceptedQualificationCodes: ["DIPLOMA"],
      status: "open",
      createdAt: now,
      updatedAt: now,
    };

    expect(isAdmissionsIntakeList({ items: [intake], limit: 10 })).toBe(true);
    expect(isAdmissionsIntakeList({ items: [intake, intake], limit: 10 })).toBe(false);
    expect(isAdmissionsIntakeList({ items: [intake], limit: 0 })).toBe(false);
    expect(isAdmissionApplicationList({ items: [acceptedApplication], limit: 10 })).toBe(true);
    expect(isAdmissionApplicationList({ items: [acceptedApplication, acceptedApplication], limit: 10 })).toBe(false);
    expect(isAdmissionApplicationList({ items: [acceptedApplication], limit: 101 })).toBe(false);
  });
});
