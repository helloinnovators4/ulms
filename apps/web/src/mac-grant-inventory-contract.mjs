const MAX_PAGE_SIZE = 100;
export function isPlatformAdminGrantInventory(value, expectedLimit, expectedOffset) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (value.limit !== expectedLimit || value.offset !== expectedOffset || !Array.isArray(value.items) || value.items.length > expectedLimit) return false;
  return value.items.every(item => item && typeof item === "object" && !Array.isArray(item) &&
    typeof item.actorId === "string" && item.actorId.length > 0 && item.actorId.length <= 256 &&
    typeof item.permission === "string" && /^[a-z][a-z0-9_.:-]{1,127}$/.test(item.permission) &&
    ["ACTIVE", "SUSPENDED", "REVOKED"].includes(item.status) &&
    typeof item.validFrom === "string" && Number.isFinite(Date.parse(item.validFrom)) &&
    typeof item.validUntil === "string" && Number.isFinite(Date.parse(item.validUntil)) &&
    typeof item.grantedBy === "string" && item.grantedBy.length > 0 && item.grantedBy.length <= 256 &&
    typeof item.grantReference === "string" && item.grantReference.length > 0 && item.grantReference.length <= 128);
}
export function nextGrantOffset(offset, limit, itemCount) {
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit < 1 || limit > MAX_PAGE_SIZE ||
      !Number.isSafeInteger(itemCount) || itemCount < 0 || itemCount > limit) return null;
  return itemCount === limit ? offset + limit : null;
}