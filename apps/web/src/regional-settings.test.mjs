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

test("formats date-only academic calendar values without timezone day shifts", () => {
  const settings = { locale: "en-GB", timeZone: "Pacific/Kiritimati", currency: "EUR", academicYearStartMonth: 9 };
  assert.equal(formatRegionalDate("2026-09-01", settings), "1 Sept 2026");
  assert.throws(() => formatRegionalDate("not-a-date", settings), /valid date is required/);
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
