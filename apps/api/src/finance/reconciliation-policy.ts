import { BadRequestException } from "@nestjs/common";
import { types as utilTypes } from "node:util";

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,191}$/;
const CURRENCY = /^[A-Z]{3}$/;
const DIRECTIONS = new Set(["inflow", "outflow"]);
const LINE_FIELDS = ["lineId", "providerId", "providerAccountReference", "providerReference", "amountMinor", "currency", "direction"] as const;
const SOURCE_FIELDS = ["recordId", "providerId", "providerAccountReference", "providerReference", "expectedAmountMinor", "currency", "direction"] as const;

export type ReconciliationDirection = "inflow" | "outflow";
export type SettlementLine = Readonly<{
  lineId: string; providerId: string; providerAccountReference: string;
  providerReference: string; amountMinor: number; currency: string;
  direction: ReconciliationDirection;
}>;
export type ReconciliationSourceRecord = Readonly<{
  recordId: string; providerId: string; providerAccountReference: string;
  providerReference: string; expectedAmountMinor: number; currency: string;
  direction: ReconciliationDirection;
}>;
export type ReconciliationException =
  | "unmatched" | "ambiguous_source" | "currency_mismatch"
  | "direction_mismatch" | "partial_settlement" | "amount_mismatch";
export type ReconciliationLineResult = Readonly<{
  lineId: string; providerReference: string; amountMinor: number; currency: string;
  status: "matched" | ReconciliationException; sourceRecordId?: string;
  expectedAmountMinor?: number;
}>;
export type ReconciliationCurrencyTotal = Readonly<{
  currency: string; lineCount: number; settlementAmountMinor: number;
  matchedAmountMinor: number; exceptionAmountMinor: number;
}>;
export type ReconciliationPreview = Readonly<{
  schemaVersion: 1; status: "preview"; lineCount: number; matchedCount: number;
  exceptionCount: number; totalsByCurrency: readonly ReconciliationCurrencyTotal[];
  lines: readonly ReconciliationLineResult[];
}>;

function fail(message: string): never { throw new BadRequestException(message); }
function plainRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value) || utilTypes.isProxy(value)) {
    return fail(label + " must be a plain object.");
  }
  try {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return fail(label + " must be a plain object.");
    return value as Record<string, unknown>;
  } catch {
    return fail(label + " could not be safely inspected.");
  }
}
function snapshotRecord(value: unknown, allowed: readonly string[], label: string): Record<string, unknown> {
  const record = plainRecord(value, label);
  try {
    const keys = Reflect.ownKeys(record);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key))) return fail(label + " contains unsupported fields.");
    const descriptors = Object.getOwnPropertyDescriptors(record);
    const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys as string[]) {
      const descriptor = descriptors[key];
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
        return fail(label + " must contain only enumerable data properties.");
      }
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    return fail(label + " could not be safely inspected.");
  }
}
function safeArray(value: unknown, label: string): readonly unknown[] {
  if (!Array.isArray(value) || utilTypes.isProxy(value)) return fail(label + " must be a dense native array.");
  try {
    if (Object.getPrototypeOf(value) !== Array.prototype) return fail(label + " must be a dense native array.");
    const keys = Reflect.ownKeys(value);
    if (keys.length !== value.length + 1) return fail(label + " must be dense and contain no extra properties.");
    const result: unknown[] = [];
    for (let index = 0; index < value.length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
        return fail(label + " must contain only indexed data values.");
      }
      result.push(descriptor.value);
    }
    return Object.freeze(result);
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    return fail(label + " could not be safely inspected.");
  }
}
function identifier(value: unknown, label: string): string {
  if (typeof value !== "string" || !IDENTIFIER.test(value) || value.trim() !== value) return fail(label + " is invalid.");
  return value;
}
function money(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) return fail(label + " must be a positive safe integer in minor units.");
  return value;
}
function currency(value: unknown): string {
  if (typeof value !== "string" || !CURRENCY.test(value)) return fail("Currency must be an uppercase three-letter ISO 4217 code.");
  return value;
}
function direction(value: unknown): ReconciliationDirection {
  if (typeof value !== "string" || !DIRECTIONS.has(value)) return fail("Reconciliation direction is invalid.");
  return value as ReconciliationDirection;
}
function parseLine(value: unknown): SettlementLine {
  const row = snapshotRecord(value, LINE_FIELDS, "Settlement line");
  return Object.freeze({
    lineId: identifier(row.lineId, "lineId"),
    providerId: identifier(row.providerId, "providerId"),
    providerAccountReference: identifier(row.providerAccountReference, "providerAccountReference"),
    providerReference: identifier(row.providerReference, "providerReference"),
    amountMinor: money(row.amountMinor, "Settlement amount"),
    currency: currency(row.currency),
    direction: direction(row.direction)
  });
}
function parseSource(value: unknown): ReconciliationSourceRecord {
  const row = snapshotRecord(value, SOURCE_FIELDS, "Source record");
  return Object.freeze({
    recordId: identifier(row.recordId, "recordId"),
    providerId: identifier(row.providerId, "providerId"),
    providerAccountReference: identifier(row.providerAccountReference, "providerAccountReference"),
    providerReference: identifier(row.providerReference, "providerReference"),
    expectedAmountMinor: money(row.expectedAmountMinor, "Expected source amount"),
    currency: currency(row.currency),
    direction: direction(row.direction)
  });
}
function referenceKey(value: Pick<SettlementLine, "providerId" | "providerAccountReference" | "providerReference">): string {
  return JSON.stringify([value.providerId, value.providerAccountReference, value.providerReference]);
}
function compareCodePoints(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function addSafe(total: number, amount: number): number {
  const result = total + amount;
  if (!Number.isSafeInteger(result)) return fail("Reconciliation total exceeds the safe integer range.");
  return result;
}

/** Pure, deterministic reconciliation preview. This function never posts or approves a ledger entry. */
export function createReconciliationPreview(input: unknown): ReconciliationPreview {
  const root = snapshotRecord(input, ["settlementLines", "sourceRecords"], "Reconciliation preview");
  const rawLines = safeArray(root.settlementLines, "Settlement lines");
  const rawSources = safeArray(root.sourceRecords, "Source records");
  if (rawLines.length > 10_000 || rawSources.length > 10_000) {
    return fail("A reconciliation preview is limited to 10,000 lines and source records.");
  }
  const lines = rawLines.map(parseLine);
  const sources = rawSources.map(parseSource);
  const lineIds = new Set<string>();
  for (const line of lines) {
    if (lineIds.has(line.lineId)) return fail("Settlement line identifiers must be unique within a preview.");
    lineIds.add(line.lineId);
  }
  const sourceIds = new Set<string>();
  const sourceIndex = new Map<string, ReconciliationSourceRecord[]>();
  for (const source of sources) {
    if (sourceIds.has(source.recordId)) return fail("Source record identifiers must be unique within a preview.");
    sourceIds.add(source.recordId);
    const key = referenceKey(source);
    const candidates = sourceIndex.get(key) ?? [];
    candidates.push(source);
    sourceIndex.set(key, candidates);
  }
  const settlementGroups = new Map<string, SettlementLine[]>();
  for (const line of lines) {
    const key = referenceKey(line);
    const group = settlementGroups.get(key) ?? [];
    group.push(line);
    settlementGroups.set(key, group);
  }

  const results: ReconciliationLineResult[] = [];
  const totals = new Map<string, { lineCount: number; settlementAmountMinor: number; matchedAmountMinor: number; exceptionAmountMinor: number }>();
  let matchedCount = 0;
  for (const [key, group] of settlementGroups) {
    const candidates = sourceIndex.get(key) ?? [];
    const source = candidates.length === 1 ? candidates[0] : undefined;
    const compatible = source ? group.filter(line => line.currency === source.currency && line.direction === source.direction) : [];
    let groupedAmount = 0;
    for (const line of compatible) groupedAmount = addSafe(groupedAmount, line.amountMinor);
    const groupStatus: ReconciliationLineResult["status"] =
      candidates.length === 0 ? "unmatched" :
      candidates.length > 1 ? "ambiguous_source" :
      groupedAmount < source!.expectedAmountMinor ? "partial_settlement" :
      groupedAmount > source!.expectedAmountMinor ? "amount_mismatch" : "matched";

    for (const line of group) {
      const status: ReconciliationLineResult["status"] = !source
        ? (candidates.length === 0 ? "unmatched" : "ambiguous_source")
        : line.currency !== source.currency ? "currency_mismatch"
        : line.direction !== source.direction ? "direction_mismatch"
        : groupStatus;
      results.push(Object.freeze({
        lineId: line.lineId, providerReference: line.providerReference,
        amountMinor: line.amountMinor, currency: line.currency, status,
        ...(source ? { sourceRecordId: source.recordId, expectedAmountMinor: source.expectedAmountMinor } : {})
      }));
      const total = totals.get(line.currency) ?? { lineCount: 0, settlementAmountMinor: 0, matchedAmountMinor: 0, exceptionAmountMinor: 0 };
      total.lineCount += 1;
      total.settlementAmountMinor = addSafe(total.settlementAmountMinor, line.amountMinor);
      if (status === "matched") {
        matchedCount += 1;
        total.matchedAmountMinor = addSafe(total.matchedAmountMinor, line.amountMinor);
      } else {
        total.exceptionAmountMinor = addSafe(total.exceptionAmountMinor, line.amountMinor);
      }
      totals.set(line.currency, total);
    }
  }
  results.sort((a, b) => compareCodePoints(a.lineId, b.lineId));
  const totalsByCurrency = [...totals.entries()].sort(([a], [b]) => compareCodePoints(a, b)).map(([code, total]) => Object.freeze({ currency: code, ...total }));
  return Object.freeze({
    schemaVersion: 1, status: "preview", lineCount: results.length,
    matchedCount, exceptionCount: results.length - matchedCount,
    totalsByCurrency: Object.freeze(totalsByCurrency),
    lines: Object.freeze(results)
  });
}
