const identifier = /^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}$/;
const isoDate = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const timestamp = value => typeof value === "string" && value.length <= 40 && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const validIdentifier = value => typeof value === "string" && identifier.test(value) && value.trim() === value;

export function isFinanceFeeSchedule(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const row = value;
  if (!validIdentifier(row.scheduleId) || !validIdentifier(row.tenantId) ||
      !validIdentifier(row.programId) ||
      (row.cohortId !== null && !validIdentifier(row.cohortId)) ||
      !validIdentifier(row.termId) ||
      typeof row.currency !== "string" || !/^[A-Z]{3}$/.test(row.currency) ||
      !isoDate(row.effectiveFrom) ||
      (row.effectiveTo !== null && (!isoDate(row.effectiveTo) || row.effectiveTo < row.effectiveFrom)) ||
      !validIdentifier(row.createdBy) ||
      !Number.isSafeInteger(row.version) || row.version < 1 ||
      !["draft", "published", "retired"].includes(row.status) ||
      !Number.isSafeInteger(row.totalMinor) || row.totalMinor < 0 ||
      !timestamp(row.createdAt) || !timestamp(row.updatedAt) ||
      !Array.isArray(row.lines) || row.lines.length < 1 || row.lines.length > 100) return false;

  const codes = new Set();
  let total = 0;
  for (const line of row.lines) {
    if (!line || typeof line !== "object" || Array.isArray(line) ||
        !validIdentifier(line.code) || codes.has(line.code) ||
        typeof line.description !== "string" || line.description.length > 240 || !line.description.trim() || line.description.trim() !== line.description ||
        !Number.isSafeInteger(line.amountMinor) || line.amountMinor < 0 ||
        !Number.isSafeInteger(line.dueOffsetDays) || line.dueOffsetDays < 0 || line.dueOffsetDays > 3650 ||
        typeof line.refundable !== "boolean") return false;
    codes.add(line.code);
    total += line.amountMinor;
    if (!Number.isSafeInteger(total)) return false;
  }
  if (total !== row.totalMinor) return false;
  if (row.status === "draft" && (row.publishedBy !== undefined || row.publishedAt !== undefined || row.retiredBy !== undefined || row.retiredAt !== undefined)) return false;
  if (row.status === "published" && (!timestamp(row.publishedAt) || !validIdentifier(row.publishedBy) || row.publishedBy === row.createdBy || row.retiredBy !== undefined || row.retiredAt !== undefined)) return false;
  if (row.status === "retired" && (!timestamp(row.publishedAt) || !validIdentifier(row.publishedBy) || row.publishedBy === row.createdBy || !timestamp(row.retiredAt) || !validIdentifier(row.retiredBy))) return false;
  return true;
}

export function isFinanceFeeScheduleList(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      !Number.isSafeInteger(value.limit) || value.limit < 1 || value.limit > 100 ||
      !Array.isArray(value.items) || value.items.length > value.limit ||
      !value.items.every(isFinanceFeeSchedule)) return false;
  const ids = new Set();
  const tenants = new Set();
  for (const item of value.items) {
    if (ids.has(item.scheduleId)) return false;
    ids.add(item.scheduleId);
    tenants.add(item.tenantId);
  }
  return tenants.size <= 1;
}
