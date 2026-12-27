import { describe, it, expect } from "vitest";
import { isSingleTenantAcademicRegistryPair } from "./course-offering-contract.mjs";

const now = "2026-12-20T10:00:00.000Z";
const course = (overrides = {}) => ({ _id: "course-001", tenantId: "tenant-001", code: "BIO-101", title: "Biology", credits: 3, status: "active", version: 1, createdBy: "admin", updatedBy: "admin", createdAt: now, updatedAt: now, ...overrides });
const offering = (overrides = {}) => ({ _id: "offering-001", tenantId: "tenant-001", status: "active", createdAt: now, updatedAt: now, ...overrides });

describe("academic registry tenant consistency", () => {
  it("accepts empty or same-tenant academic registries", () => {
    expect(isSingleTenantAcademicRegistryPair({ items: [], limit: 100 }, { items: [], limit: 100 })).toBe(true);
    expect(isSingleTenantAcademicRegistryPair({ items: [course()], limit: 100 }, { items: [offering()], limit: 100 })).toBe(true);
  });
  it("rejects cross-tenant course and offering registry responses", () => {
    expect(isSingleTenantAcademicRegistryPair({ items: [course()], limit: 100 }, { items: [offering({ tenantId: "tenant-002" })], limit: 100 })).toBe(false);
  });
  it("rejects malformed registry responses instead of treating them as empty", () => {
    expect(isSingleTenantAcademicRegistryPair({ items: [{}], limit: 100 }, { items: [offering()], limit: 100 })).toBe(false);
  });
});
