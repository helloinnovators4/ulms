import { describe, expect, it } from "@jest/globals";
import { createMetricDefinition } from "./metric-definition-policy";

const valid = {
  metricId: "course.completion", version: "1.0.0", name: "Course completion rate",
  description: "Share of enrolled learners completing a course within the reporting window.",
  domain: "learning", sourceRef: "learning.course_completions",
  aggregation: "count", timeField: "completedAt", dimensions: ["courseId", "termId"],
  defaultWindowDays: 30, maxWindowDays: 365, freshnessSlaMinutes: 60,
  visibility: "tenant_private", minimumCohortSize: 1, lifecycle: "active"
};

describe("analytics metric privacy policy", () => {
  it("creates immutable bounded metric definitions", () => {
    const metric = createMetricDefinition(valid);
    expect(Object.isFrozen(metric)).toBe(true);
    expect(Object.isFrozen(metric.dimensions)).toBe(true);
  });
  it("rejects sensitive value and time fields", () => {
    for (const field of ["student.email", "learner.phone", "staff.mobile", "person.name", "user.password", "student.national_id", "learner.passport_number", "profile.date_of_birth", "credentials.token", "studentEmail", "primaryPhoneNumber", "fullName", "userId", "nationalIdentifier", "passportNumber", "contactAddress"]) {
      expect(() => createMetricDefinition({ ...valid, aggregation: "sum", valueField: field })).toThrow(TypeError);
      expect(() => createMetricDefinition({ ...valid, timeField: field })).toThrow(TypeError);
    }
    expect(createMetricDefinition({ ...valid, aggregation: "sum", valueField: "fees.amount", timeField: "createdAt" }).valueField).toBe("fees.amount");
  });
});
