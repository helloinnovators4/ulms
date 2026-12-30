const safeText = (value, maxLength) =>
  typeof value === "string" && value.length > 0 && value.length <= maxLength &&
  value.trim() === value &&
  // eslint-disable-next-line no-control-regex
  !/[\u0000-\u001f\u007f]/.test(value);

function isCanonicalTimestamp(value) {
  if (typeof value !== "string") return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
}

export function isActivityResponse(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value;
  if (!Array.isArray(record.items) || !Number.isSafeInteger(record.limit) ||
      record.limit < 1 || record.limit > 50 ||
      !(record.nextCursor === null || (typeof record.nextCursor === "string" &&
        record.nextCursor.length <= 512 && /^[A-Za-z0-9_-]+$/.test(record.nextCursor)))) return false;
  const seen = new Set();
  return record.items.length <= record.limit &&
    record.items.every(item => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return false;
      const row = item;
      if (!safeText(row.eventId, 128) || !safeText(row.eventType, 128) ||
          !safeText(row.aggregateType, 128) || !safeText(row.aggregateId, 256) ||
          !isCanonicalTimestamp(row.occurredAt) || seen.has(row.eventId)) return false;
      seen.add(row.eventId);
      return true;
    });
}
