export const DEFAULT_REGIONAL_SETTINGS = Object.freeze({
  locale: "en-GB",
  timeZone: "UTC",
  currency: "EUR",
  academicYearStartMonth: 9
});

function validLocale(value, fallback) {
  if (typeof value !== "string" || !value.trim()) return fallback;
  try { return Intl.getCanonicalLocales(value.trim())[0] || fallback; }
  catch { return fallback; }
}

function validTimeZone(value, fallback) {
  if (typeof value !== "string" || !value.trim()) return fallback;
  try { new Intl.DateTimeFormat("en", { timeZone: value.trim() }); return value.trim(); }
  catch { return fallback; }
}

function validCurrency(value, fallback) {
  if (typeof value !== "string" || !/^[A-Za-z]{3}$/.test(value.trim())) return fallback;
  const candidate = value.trim().toUpperCase();
  try { new Intl.NumberFormat("en", { style: "currency", currency: candidate }); return candidate; }
  catch { return fallback; }
}

export function normalizeRegionalSettings(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ...DEFAULT_REGIONAL_SETTINGS };
  const month = Number(value.academicYearStartMonth);
  return {
    locale: validLocale(value.locale, DEFAULT_REGIONAL_SETTINGS.locale),
    timeZone: validTimeZone(value.timeZone, DEFAULT_REGIONAL_SETTINGS.timeZone),
    currency: validCurrency(value.currency, DEFAULT_REGIONAL_SETTINGS.currency),
    academicYearStartMonth: Number.isInteger(month) && month >= 1 && month <= 12
      ? month
      : DEFAULT_REGIONAL_SETTINGS.academicYearStartMonth
  };
}

export function formatRegionalDate(value, settings, options = {}) {
  const regional = normalizeRegionalSettings(settings);
  const dateOnly = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = value instanceof Date ? value : new Date(dateOnly ? value + "T12:00:00.000Z" : value);
  if (Number.isNaN(date.getTime())) throw new RangeError("A valid date is required");
  return new Intl.DateTimeFormat(regional.locale, {
    dateStyle: "medium",
    ...options,
    // Date-only academic values are calendar dates, not instants; never shift them by timezone.
    timeZone: dateOnly ? "UTC" : regional.timeZone
  }).format(date);
}

export function formatRegionalCurrency(amount, settings, options = {}) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) throw new TypeError("A finite monetary amount is required");
  const regional = normalizeRegionalSettings(settings);
  return new Intl.NumberFormat(regional.locale, {
    style: "currency",
    currency: regional.currency,
    ...options
  }).format(amount);
}

export function getAcademicYearStartYear(value, settings) {
  const regional = normalizeRegionalSettings(settings);
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError("A valid date is required");
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: regional.timeZone,
    year: "numeric",
    month: "numeric"
  }).formatToParts(date);
  const year = Number(parts.find(part => part.type === "year")?.value);
  const month = Number(parts.find(part => part.type === "month")?.value);
  return month < regional.academicYearStartMonth ? year - 1 : year;
}
