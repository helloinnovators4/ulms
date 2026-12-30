const identifier = /^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}$/;
const dateOnly = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

/**
 * Client-side preflight for a fee-schedule draft. The finance API remains
 * authoritative for ISO-4217 support, tenant currency policy and references.
 */
export function validateFeeScheduleDraft(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return "Enter valid fee schedule details.";
  const { programId, termId, currency, effectiveFrom, effectiveTo, lines } = input;
  if (typeof programId !== "string" || !identifier.test(programId) ||
      typeof termId !== "string" || !identifier.test(termId) ||
      typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
    return "Enter valid programme and term identifiers and a three-letter ISO currency code.";
  }
  if (!dateOnly(effectiveFrom) || (effectiveTo !== "" && effectiveTo !== null && effectiveTo !== undefined &&
      (!dateOnly(effectiveTo) || effectiveTo < effectiveFrom))) {
    return "Enter a real effective start date and an optional end date that is not earlier.";
  }
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > 100) {
    return "A fee schedule must contain between 1 and 100 fee lines.";
  }
  const codes = new Set();
  let totalMinor = 0;
  for (const line of lines) {
    if (!line || typeof line !== "object" || Array.isArray(line) ||
        typeof line.code !== "string" || !identifier.test(line.code) ||
        codes.has(line.code) ||
        typeof line.description !== "string" || line.description.length < 1 ||
        line.description.length > 240 || line.description.trim() !== line.description ||
        !Number.isSafeInteger(line.amountMinor) || line.amountMinor < 0 ||
        !Number.isSafeInteger(line.dueOffsetDays) || line.dueOffsetDays < 0 || line.dueOffsetDays > 3650 ||
        typeof line.refundable !== "boolean") {
      return "Check each fee line. Codes must be unique; descriptions, amounts and due offsets must meet the finance policy.";
    }
    codes.add(line.code);
    totalMinor += line.amountMinor;
    if (!Number.isSafeInteger(totalMinor)) return "The combined fee total exceeds the safe integer range.";
  }
  return "";
}
