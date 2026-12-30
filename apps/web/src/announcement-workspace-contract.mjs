const STATUSES = new Set(["DRAFT", "SCHEDULED", "PUBLISHED", "WITHDRAWN"]);
const VISIBILITIES = new Set(["INTERNAL", "PUBLIC"]);
const AUDIENCE_KINDS = new Set(["TENANT", "ROLE", "COHORT", "USER", "DEPARTMENT", "CAMPUS"]);
function record(value) { return typeof value === "object" && value !== null && !Array.isArray(value); }
function iso(value, field) {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) throw new TypeError("Announcement " + field + " is invalid.");
  return new Date(value).toISOString();
}
function validateAudience(audience, tenantId, visibility) {
  if (!Array.isArray(audience) || audience.length < 1 || audience.length > 100) throw new TypeError("Announcement audience is invalid.");
  const seen = new Set();
  for (const scope of audience) {
    if (!record(scope) || !AUDIENCE_KINDS.has(scope.kind) || scope.tenantId !== tenantId) {
      throw new TypeError("Announcement audience belongs to another tenant or is invalid.");
    }
    if (visibility === "PUBLIC" && scope.kind !== "TENANT") throw new TypeError("Public announcement audience is invalid.");
    if (scope.kind === "TENANT" ? (scope.targetId !== undefined && scope.targetId !== tenantId) :
      (typeof scope.targetId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(scope.targetId))) {
      throw new TypeError("Announcement audience target is invalid.");
    }
    const key = scope.kind + ":" + (scope.kind === "TENANT" ? tenantId : scope.targetId);
    if (seen.has(key)) throw new TypeError("Announcement audience contains duplicate scopes.");
    seen.add(key);
  }
}
export function validateAnnouncementListResponse(value, tenantId) {
  if (!record(value) || !Array.isArray(value.items) || !record(value.page)) throw new TypeError("Announcement list response is invalid.");
  if (!Number.isSafeInteger(value.page.total) || value.page.total < 0 ||
      !Number.isSafeInteger(value.page.limit) || value.page.limit < 1 || value.page.limit > 50 ||
      !Number.isSafeInteger(value.page.offset) || value.page.offset < 0 ||
      typeof value.page.hasMore !== "boolean") throw new TypeError("Announcement pagination metadata is invalid.");
  const items = value.items.map(item => {
    if (!record(item) || typeof item.id !== "string" || !item.id ||
        item.tenantId !== tenantId || !Number.isSafeInteger(item.version) || item.version < 1 ||
        !STATUSES.has(item.status) || !VISIBILITIES.has(item.visibility) ||
        typeof item.title !== "string" || !item.title.trim() || item.title.length > 180 ||
        typeof item.body !== "string" || !item.body.trim() || item.body.length > 20000 ||
        typeof item.createdBy !== "string") {
      throw new TypeError("Announcement record is invalid or belongs to another tenant.");
    }
    validateAudience(item.audience, tenantId, item.visibility);
    const createdAt = iso(item.createdAt, "createdAt"), updatedAt = iso(item.updatedAt, "updatedAt");
    const publishAt = item.publishAt == null ? null : iso(item.publishAt, "publishAt");
    const publishedAt = item.publishedAt == null ? null : iso(item.publishedAt, "publishedAt");
    const withdrawnAt = item.withdrawnAt == null ? null : iso(item.withdrawnAt, "withdrawnAt");
    if (Date.parse(updatedAt) < Date.parse(createdAt) || (item.status === "PUBLISHED" && !publishedAt) ||
        (item.status === "WITHDRAWN" && !withdrawnAt)) throw new TypeError("Announcement lifecycle evidence is inconsistent.");
    return Object.freeze({ ...item, createdAt, updatedAt, publishAt, publishedAt, withdrawnAt });
  });
  return Object.freeze({ items: Object.freeze(items), page: Object.freeze({ ...value.page }) });
}
