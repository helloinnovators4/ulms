import { BadRequestException } from "@nestjs/common";
import { types as utilTypes } from "node:util";
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}$/;
const ISO_4217_CURRENCIES = new Set(Intl.supportedValuesOf("currency"));
const MAX_LEDGER_ENTRIES = 10_000;
const isCurrency = (value: unknown): value is string =>
  typeof value === "string" && ISO_4217_CURRENCIES.has(value);
const TIMESTAMP = (value: unknown): value is string => {
  if (typeof value !== "string" || value.length > 40) return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
};
export type LedgerDirection = "debit" | "credit";
export interface StudentLedgerEntry {
  readonly entryId: string; readonly tenantId: string; readonly accountId: string; readonly currency: string;
  readonly direction: LedgerDirection; readonly amountMinor: number;
  readonly sourceType: "fee_charge" | "payment" | "scholarship" | "waiver" | "adjustment" | "refund" | "reversal";
  readonly sourceId: string; readonly idempotencyKey: string; readonly effectiveAt: string; readonly recordedAt: string;
  readonly actorId: string; readonly reason: string; readonly reversesEntryId?: string;
}
export interface StudentLedger {
  readonly tenantId: string; readonly accountId: string; readonly currency: string;
  readonly entries: readonly StudentLedgerEntry[]; readonly balanceMinor: number;
}
const LEDGER_FIELDS = [
  "entryId", "tenantId", "accountId", "currency", "direction", "amountMinor", "sourceType",
  "sourceId", "idempotencyKey", "effectiveAt", "recordedAt", "actorId", "reason", "reversesEntryId"
] as const;

function ledgerRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || utilTypes.isProxy(value)) {
    throw new BadRequestException("Ledger entry must be a plain object.");
  }
  try {
    if (Array.isArray(value)) throw new BadRequestException("Ledger entry must be a plain object.");
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new BadRequestException("Ledger entry must be a plain object.");
    }
    const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string" || !(LEDGER_FIELDS as readonly string[]).includes(key)) {
        throw new BadRequestException("Ledger entry contains unsupported fields.");
      }
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) {
        throw new BadRequestException("Ledger entry cannot contain accessor or non-enumerable properties.");
      }
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    throw new BadRequestException("Ledger entry must be a safely readable plain object.");
  }
}
function id(value: unknown, field: string): string {
  if (typeof value !== "string" || !IDENTIFIER.test(value) || value.trim() !== value) throw new BadRequestException(field + " must be a valid identifier.");
  return value;
}
function amount(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) throw new BadRequestException("amountMinor must be a positive safe integer.");
  return value;
}
function snapshotStudentLedger(value: unknown): StudentLedger {
  const fail = (): never => { throw new BadRequestException("Current student ledger is malformed or unsafe."); };
  try {
    if (typeof value !== "object" || value === null || Array.isArray(value) || utilTypes.isProxy(value)) return fail();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return fail();
    const allowed = ["tenantId", "accountId", "currency", "entries", "balanceMinor"];
    const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string" || !allowed.includes(key)) return fail();
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) return fail();
      snapshot[key] = descriptor.value;
    }
    const tenantId = id(snapshot.tenantId, "ledger.tenantId");
    const accountId = id(snapshot.accountId, "ledger.accountId");
    if (!isCurrency(snapshot.currency)) return fail();
    if (!Array.isArray(snapshot.entries) || utilTypes.isProxy(snapshot.entries) || Object.getPrototypeOf(snapshot.entries) !== Array.prototype ||
        !Number.isSafeInteger(snapshot.entries.length) || snapshot.entries.length > MAX_LEDGER_ENTRIES ||
        !Number.isSafeInteger(snapshot.balanceMinor)) return fail();
    const entryKeys = Reflect.ownKeys(snapshot.entries);
    if (entryKeys.length !== snapshot.entries.length + 1 || !entryKeys.includes("length")) return fail();
    for (const key of entryKeys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= snapshot.entries.length) return fail();
      const descriptor = Object.getOwnPropertyDescriptor(snapshot.entries, key);
      if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) return fail();
    }
    const entries: StudentLedgerEntry[] = [];
    const entryIds = new Set<string>();
    const idempotencyKeys = new Set<string>();
    const reversedIds = new Set<string>();
    let balance = 0;
    for (let index = 0; index < snapshot.entries.length; index += 1) {
      if (!Object.prototype.hasOwnProperty.call(snapshot.entries, index)) return fail();
      const source = ledgerRecord(snapshot.entries[index]);
      const entryId = id(source.entryId, "entry.entryId");
      const entryTenantId = id(source.tenantId, "entry.tenantId");
      const entryAccountId = id(source.accountId, "entry.accountId");
      const actorId = id(source.actorId, "entry.actorId");
      const sourceId = id(source.sourceId, "entry.sourceId");
      const idempotencyKey = id(source.idempotencyKey, "entry.idempotencyKey");
      if (entryTenantId !== tenantId || entryAccountId !== accountId || source.currency !== snapshot.currency ||
          (source.direction !== "debit" && source.direction !== "credit") ||
          !isCurrency(source.currency) ||
          !Number.isSafeInteger(source.amountMinor) || (source.amountMinor as number) <= 0 ||
          !["fee_charge", "payment", "scholarship", "waiver", "adjustment", "refund", "reversal"].includes(String(source.sourceType)) ||
          !TIMESTAMP(source.effectiveAt) || !TIMESTAMP(source.recordedAt) || source.effectiveAt > source.recordedAt ||
          typeof source.reason !== "string" || source.reason.trim() !== source.reason || source.reason.length < 1 || source.reason.length > 500 ||
          entryIds.has(entryId) || idempotencyKeys.has(idempotencyKey)) return fail();
      const reversesEntryId = source.reversesEntryId === undefined ? undefined : id(source.reversesEntryId, "entry.reversesEntryId");
      if (source.sourceType === "reversal") {
        const original = reversesEntryId ? entries.find(entry => entry.entryId === reversesEntryId) : undefined;
        if (!original || reversedIds.has(original.entryId) ||
            source.direction !== (original.direction === "debit" ? "credit" : "debit") ||
            source.amountMinor !== original.amountMinor) return fail();
        reversedIds.add(original.entryId);
      } else if (reversesEntryId !== undefined) return fail();
      entryIds.add(entryId);
      idempotencyKeys.add(idempotencyKey);
      balance += source.direction === "debit" ? source.amountMinor as number : -(source.amountMinor as number);
      if (!Number.isSafeInteger(balance)) return fail();
      entries.push(Object.freeze({
        entryId, tenantId, accountId, currency: snapshot.currency,
        direction: source.direction, amountMinor: source.amountMinor as number,
        sourceType: source.sourceType as StudentLedgerEntry["sourceType"], sourceId, idempotencyKey,
        effectiveAt: source.effectiveAt as string, recordedAt: source.recordedAt as string,
        actorId, reason: source.reason as string,
        ...(reversesEntryId ? { reversesEntryId } : {})
      }));
    }
    if (balance !== snapshot.balanceMinor) return fail();
    return Object.freeze({ tenantId, accountId, currency: snapshot.currency, entries: Object.freeze(entries), balanceMinor: balance });
  } catch {
    return fail();
  }
}

/** Pure append-only student-ledger policy. Trusted tenant identity, authorization, idempotency storage and MongoDB transactions belong to the service layer. */
export function appendStudentLedgerEntry(current: StudentLedger | null, input: unknown): StudentLedger {
  const ledger = current === null ? null : snapshotStudentLedger(current);
  const source = ledgerRecord(input);
  const allowed = new Set(LEDGER_FIELDS);
  if (Object.keys(source).some(key => !allowed.has(key as typeof LEDGER_FIELDS[number]))) {
    throw new BadRequestException("Ledger entry contains unsupported fields.");
  }
  const tenantId=id(source.tenantId,"tenantId"), accountId=id(source.accountId,"accountId"), entryId=id(source.entryId,"entryId");
  const actorId=id(source.actorId,"actorId"), sourceId=id(source.sourceId,"sourceId"), idempotencyKey=id(source.idempotencyKey,"idempotencyKey");
  if (!isCurrency(source.currency)) throw new BadRequestException("currency must be a recognized ISO 4217 code.");
  if (source.direction !== "debit" && source.direction !== "credit") throw new BadRequestException("direction must be debit or credit.");
  const amountMinor=amount(source.amountMinor);
  const sourceTypes=new Set(["fee_charge","payment","scholarship","waiver","adjustment","refund","reversal"]);
  if (typeof source.sourceType !== "string" || !sourceTypes.has(source.sourceType)) throw new BadRequestException("sourceType is unsupported.");
  if (!TIMESTAMP(source.effectiveAt) || !TIMESTAMP(source.recordedAt) || source.effectiveAt > source.recordedAt) throw new BadRequestException("Ledger timestamps must be canonical and effectiveAt cannot follow recordedAt.");
  if (typeof source.reason !== "string" || source.reason.trim() !== source.reason || source.reason.length < 1 || source.reason.length > 500) throw new BadRequestException("reason must be non-empty trimmed text of at most 500 characters.");
  if (ledger && (ledger.tenantId!==tenantId || ledger.accountId!==accountId || ledger.currency!==source.currency)) throw new BadRequestException("Ledger tenant, account and currency scope is immutable.");
  const entries=ledger?[...ledger.entries]:[];
  if (entries.some(e=>e.entryId===entryId || e.idempotencyKey===idempotencyKey)) throw new BadRequestException("Duplicate ledger entry or idempotency key.");
  const balanceMinor=(ledger?.balanceMinor??0)+(source.direction==="debit"?amountMinor:-amountMinor);
  if (!Number.isSafeInteger(balanceMinor)) throw new BadRequestException("Ledger balance exceeds the safe integer range.");
  const reversesEntryId=source.reversesEntryId===undefined?undefined:id(source.reversesEntryId,"reversesEntryId");
  if (reversesEntryId) {
    if (source.sourceType!=="reversal") throw new BadRequestException("Only a reversal entry can reverse an existing ledger entry.");
    const original=entries.find(e=>e.entryId===reversesEntryId);
    if (!original) throw new BadRequestException("A reversal must reference an existing entry in this account.");
    if (entries.some(e=>e.reversesEntryId===reversesEntryId)) throw new BadRequestException("A ledger entry can only be reversed once.");
    if (source.direction!==(original.direction==="debit"?"credit":"debit") || amountMinor!==original.amountMinor) throw new BadRequestException("A reversal must exactly offset the original entry.");
  } else if (source.sourceType==="reversal") throw new BadRequestException("A reversal entry must reference the original entry.");
  const entry:StudentLedgerEntry=Object.freeze({entryId,tenantId,accountId,currency:source.currency,direction:source.direction,amountMinor,sourceType:source.sourceType as StudentLedgerEntry["sourceType"],sourceId,idempotencyKey,effectiveAt:source.effectiveAt,recordedAt:source.recordedAt,actorId,reason:source.reason,...(reversesEntryId?{reversesEntryId}:{})});
  return Object.freeze({tenantId,accountId,currency:source.currency,entries:Object.freeze([...entries,entry]),balanceMinor});
}
