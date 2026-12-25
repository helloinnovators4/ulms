export const DEFAULT_REGIONAL_SETTINGS = Object.freeze({
  locale: "en-GB",
  timeZone: "UTC",
  currency: "EUR",
  academicYearStartMonth: 9
});

const REGIONAL_SETTING_KEYS = new Set(["locale", "timeZone", "currency", "academicYearStartMonth"]);

function snapshotRegionalSettings(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const descriptors = Object.getOwnPropertyDescriptors(value);
    const keys = Reflect.ownKeys(descriptors);
    if (keys.some(key => typeof key !== "string" || !REGIONAL_SETTING_KEYS.has(key))) return null;
    const snapshot = Object.create(null);
    for (const key of keys) {
      const descriptor = descriptors[key];
      if (!descriptor.enumerable || !Object.hasOwn(descriptor, "value")) return null;
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch {
    // Hostile Proxy traps and reflection failures must not execute getters or escape validation.
    return null;
  }
}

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
  const snapshot = snapshotRegionalSettings(value);
  if (!snapshot) return { ...DEFAULT_REGIONAL_SETTINGS };
  const rawMonth = snapshot.academicYearStartMonth;
  const month = typeof rawMonth === "number" || typeof rawMonth === "string" ? Number(rawMonth) : Number.NaN;
  return {
    locale: validLocale(snapshot.locale, DEFAULT_REGIONAL_SETTINGS.locale),
    timeZone: validTimeZone(snapshot.timeZone, DEFAULT_REGIONAL_SETTINGS.timeZone),
    currency: validCurrency(snapshot.currency, DEFAULT_REGIONAL_SETTINGS.currency),
    academicYearStartMonth: Number.isInteger(month) && month >= 1 && month <= 12
      ? month
      : DEFAULT_REGIONAL_SETTINGS.academicYearStartMonth
  };
}

function parseDate(value, dateOnly) {
  if (dateOnly) {
    const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(value);
    if (!match) throw new RangeError("A valid date is required");
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day, 12));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw new RangeError("A valid date is required");
    }
    return date;
  }
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError("A valid date is required");
  return date;
}

export function formatRegionalDate(value, settings, options = {}) {
  const regional = normalizeRegionalSettings(settings);
  const dateOnly = typeof value === "string" && /^\\d{4}-\\d{2}-\\d{2}$/.test(value);
  const date = parseDate(value, dateOnly);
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
  const date = parseDate(value, false);
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: regional.timeZone,
    year: "numeric",
    month: "numeric"
  }).formatToParts(date);
  const year = Number(parts.find(part => part.type === "year")?.value);
  const month = Number(parts.find(part => part.type === "month")?.value);
  return month < regional.academicYearStartMonth ? year - 1 : year;
}
