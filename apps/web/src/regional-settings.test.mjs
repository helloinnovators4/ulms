import { test } from "vitest";
import assert from "node:assert/strict";
import {
  DEFAULT_REGIONAL_SETTINGS,
  formatRegionalCurrency,
  formatRegionalDate,
  getAcademicYearStartYear,
  normalizeRegionalSettings
} from "./regional-settings.mjs";

test("normalizes locale, IANA timezone, currency and academic-year boundary", () => {
  assert.deepEqual(normalizeRegionalSettings(null), DEFAULT_REGIONAL_SETTINGS);
  assert.deepEqual(normalizeRegionalSettings({
    locale: "nl-nl", timeZone: "Europe/Amsterdam", currency: "eur", academicYearStartMonth: 1
  }), {
    locale: "nl-NL", timeZone: "Europe/Amsterdam", currency: "EUR", academicYearStartMonth: 1
  });
});

test("rejects malformed regional settings without trusting caller input", () => {
  assert.deepEqual(normalizeRegionalSettings({
    locale: "not a locale", timeZone: "Mars/Olympus", currency: "EURO", academicYearStartMonth: 13
  }), DEFAULT_REGIONAL_SETTINGS);
  assert.deepEqual(normalizeRegionalSettings({ locale: ["en-US"], currency: 123 }), DEFAULT_REGIONAL_SETTINGS);
});

test("snapshots only plain own data properties and never invokes accessors", () => {
  let invoked = false;
  const accessor = { timeZone: "UTC", currency: "EUR", academicYearStartMonth: 9 };
  Object.defineProperty(accessor, "locale", { enumerable: true, get() { invoked = true; return "nl-NL"; } });
  assert.deepEqual(normalizeRegionalSettings(accessor), DEFAULT_REGIONAL_SETTINGS);
  assert.equal(invoked, false);

  const inherited = Object.create({ locale: "nl-NL" });
  inherited.timeZone = "Europe/Amsterdam";
  assert.deepEqual(normalizeRegionalSettings(inherited), DEFAULT_REGIONAL_SETTINGS);

  const hidden = { locale: "nl-NL" };
  Object.defineProperty(hidden, "extra", { value: "ignored", enumerable: false });
  assert.deepEqual(normalizeRegionalSettings(hidden), DEFAULT_REGIONAL_SETTINGS);

  const symbol = { locale: "nl-NL" };
  symbol[Symbol("regional")] = true;
  assert.deepEqual(normalizeRegionalSettings(symbol), DEFAULT_REGIONAL_SETTINGS);

  const hostile = new Proxy({ locale: "nl-NL" }, { ownKeys() { throw new Error("blocked"); } });
  assert.deepEqual(normalizeRegionalSettings(hostile), DEFAULT_REGIONAL_SETTINGS);
});

test("formats date-only academic calendar values without timezone day shifts", () => {
  const settings = { locale: "en-GB", timeZone: "Pacific/Kiritimati", currency: "EUR", academicYearStartMonth: 9 };
  assert.equal(formatRegionalDate("2026-09-01", settings), "1 Sept 2026");
  assert.throws(() => formatRegionalDate("not-a-date", settings), /valid date is required/);
  assert.throws(() => formatRegionalDate("2026-02-30", settings), /valid date is required/);
  assert.equal(formatRegionalDate("2024-02-29", settings), "29 Feb 2024");
});

test("formats money with the configured locale and currency", () => {
  const result = formatRegionalCurrency(1234.5, {
    locale: "en-GB", timeZone: "UTC", currency: "GBP", academicYearStartMonth: 9
  });
  assert.match(result, /£/);
  assert.throws(() => formatRegionalCurrency(Number.NaN, DEFAULT_REGIONAL_SETTINGS), /finite monetary amount/);
});

test("derives academic-year start year in the configured timezone", () => {
  const settings = { locale: "en-GB", timeZone: "Europe/Amsterdam", currency: "EUR", academicYearStartMonth: 9 };
  assert.equal(getAcademicYearStartYear("2026-08-31T22:30:00.000Z", settings), 2026);
  assert.equal(getAcademicYearStartYear("2026-09-01T00:00:00.000Z", settings), 2026);
  assert.equal(getAcademicYearStartYear("2026-08-31T20:00:00.000Z", settings), 2025);
});

test("formatting options cannot override the tenant-configured currency", () => {
  const result = formatRegionalCurrency(100, {
    locale: "en-GB", timeZone: "UTC", currency: "EUR", academicYearStartMonth: 9
  }, { currency: "USD", style: "decimal" });
  assert.match(result, /€/);
  assert.doesNotMatch(result, /\$/);
});
