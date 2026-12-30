const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}$/;
const SOURCE_TYPES = new Set(["fee_charge", "payment", "scholarship", "waiver", "adjustment", "refund", "reversal"]);
const id = value => typeof value === "string" && IDENTIFIER.test(value) && value.trim() === value;
const timestamp = value => typeof value === "string" && value.length <= 40 &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;

export function isStudentLedger(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const row = value;
  if (!id(row._id) || !id(row.tenantId) || !id(row.accountId) || row._id !== row.accountId ||
      typeof row.currency !== "string" || !/^[A-Z]{3}$/.test(row.currency) ||
      !Number.isSafeInteger(row.balanceMinor) || !Number.isSafeInteger(row.revision) || row.revision < 1 ||
      !timestamp(row.createdAt) || !timestamp(row.updatedAt) || !Array.isArray(row.entries) || row.entries.length > 500) return false;
  const entryIds = new Set();
  const idempotencyKeys = new Set();
  const reversedIds = new Set();
  let balance = 0;
  for (let index = 0; index < row.entries.length; index += 1) {
    const entry = row.entries[index];
    if (!entry || typeof entry !== "object" || Array.isArray(entry) ||
        !id(entry.entryId) || entryIds.has(entry.entryId) ||
        !id(entry.tenantId) || entry.tenantId !== row.tenantId ||
        !id(entry.accountId) || entry.accountId !== row.accountId ||
        entry.currency !== row.currency ||
        !["debit", "credit"].includes(entry.direction) ||
        !Number.isSafeInteger(entry.amountMinor) || entry.amountMinor <= 0 ||
        !SOURCE_TYPES.has(entry.sourceType) ||
        !id(entry.sourceId) || !id(entry.idempotencyKey) || idempotencyKeys.has(entry.idempotencyKey) ||
        !timestamp(entry.effectiveAt) || !timestamp(entry.recordedAt) || entry.effectiveAt > entry.recordedAt ||
        !id(entry.actorId) || typeof entry.reason !== "string" || entry.reason.length < 1 ||
        entry.reason.length > 500 || entry.reason.trim() !== entry.reason) return false;
    if (entry.sourceType === "reversal") {
      const original = row.entries.slice(0, index).find(candidate => candidate && candidate.entryId === entry.reversesEntryId);
      if (!id(entry.reversesEntryId) || !original || original === entry || reversedIds.has(original.entryId) ||
          original.sourceType === "reversal" ||
          entry.direction !== (original.direction === "debit" ? "credit" : "debit") ||
          entry.amountMinor !== original.amountMinor) return false;
      reversedIds.add(original.entryId);
    } else if (entry.reversesEntryId !== undefined) return false;
    entryIds.add(entry.entryId);
    idempotencyKeys.add(entry.idempotencyKey);
    balance += entry.direction === "debit" ? entry.amountMinor : -entry.amountMinor;
    if (!Number.isSafeInteger(balance)) return false;
  }
  return balance === row.balanceMinor;
}

export function isStudentLedgerList(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      !Number.isSafeInteger(value.limit) || value.limit < 1 || value.limit > 100 ||
      !Array.isArray(value.items) || value.items.length > value.limit ||
      !value.items.every(isStudentLedger)) return false;
  const accounts = new Set();
  for (const item of value.items) {
    if (accounts.has(item.accountId)) return false;
    accounts.add(item.accountId);
  }
  return true;
}
