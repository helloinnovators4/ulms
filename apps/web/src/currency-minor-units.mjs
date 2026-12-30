/**
 * Format an integer amount in ISO 4217 minor units using the currency's
 * standard fraction digits (for example JPY=0, EUR=2, KWD=3).
 */
export function formatCurrencyMinorUnits(amountMinor, currency, locale) {
  if (!Number.isSafeInteger(amountMinor)) throw new TypeError("amountMinor must be a safe integer.");
  if (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) throw new TypeError("currency must be an ISO 4217 code.");
  const formatter = new Intl.NumberFormat(locale, { style: "currency", currency });
  const fractionDigits = formatter.resolvedOptions().maximumFractionDigits;
  return formatter.format(amountMinor / (10 ** fractionDigits));
}
