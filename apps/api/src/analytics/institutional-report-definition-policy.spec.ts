import { describe, expect, it } from "@jest/globals";
import { createInstitutionalReportDefinition } from "./institutional-report-definition-policy";

const valid = {
  reportId: "academic.results", version: "1.0.0", title: "Academic results",
  description: "Aggregated academic results for authorized institutional reporting.",
  domain: "academic", sourceRef: "academic.results",
  requiredPermissions: ["academic.report.read"],
  columns: [{ columnId: "programme", label: "Programme", field: "programme.code", type: "string", classification: "internal" }],
  dimensions: ["programme.code"], defaultWindowDays: 30, maxWindowDays: 365,
  maxRows: 1000, visibility: "tenant_private", minimumCohortSize: 1, lifecycle: "active"
};

describe("institutional report definition boundary", () => {
  it("creates an immutable bounded report definition", () => {
    const report = createInstitutionalReportDefinition(valid);
    expect(Object.isFrozen(report)).toBe(true);
    expect(Object.isFrozen(report.columns)).toBe(true);
  });
  it("rejects accessor-backed properties without invoking getters", () => {
    let calls = 0;
    const input = { ...valid };
    Object.defineProperty(input, "title", { enumerable: true, get() { calls += 1; return "Injected"; } });
    expect(() => createInstitutionalReportDefinition(input)).toThrow(/data properties/);
    expect(calls).toBe(0);
  });
  it("rejects revoked proxies, sparse arrays and sensitive columns", () => {
    const revoked = Proxy.revocable({ ...valid }, {});
    revoked.revoke();
    expect(() => createInstitutionalReportDefinition(revoked.proxy)).toThrow();
    const sparse = new Array(1);
    expect(() => createInstitutionalReportDefinition({ ...valid, requiredPermissions: sparse })).toThrow();
    expect(() => createInstitutionalReportDefinition({ ...valid, columns: [{ ...valid.columns[0], field: "student.email" }] })).toThrow();
  });
});
