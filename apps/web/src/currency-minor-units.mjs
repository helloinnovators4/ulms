/**
 * Format an integer amount in ISO 4217 minor units using the currency's
 * standard fraction digits (for example JPY=0, EUR=2, KWD=3).
 */
const ISO_4217_CURRENCIES = new Set(Intl.supportedValuesOf("currency"));

export function formatCurrencyMinorUnits(amountMinor, currency, locale) {
  if (!Number.isSafeInteger(amountMinor)) throw new TypeError("amountMinor must be a safe integer.");
  if (typeof currency !== "string" || !ISO_4217_CURRENCIES.has(currency)) throw new RangeError("currency must be a supported ISO 4217 code.");
  const formatter = new Intl.NumberFormat(locale, { style: "currency", currency });
  const fractionDigits = formatter.resolvedOptions().maximumFractionDigits;
  return formatter.format(amountMinor / (10 ** fractionDigits));
}
