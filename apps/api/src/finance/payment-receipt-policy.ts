import { types as utilTypes } from "node:util";

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const RECEIPT_NUMBER = /^[A-Za-z0-9][A-Za-z0-9._/-]{0,63}$/;
const CURRENCY = /^[A-Z]{3}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type VerifiedSettlementEvidence = Readonly<{
  status: "succeeded";
  providerReference: string;
  providerEventId: string;
  verificationReference: string;
  settledAt: string;
}>;

export type PaymentReceipt = Readonly<{
  schemaVersion: 1;
  receiptId: string;
  receiptNumber: string;
  tenantId: string;
  invoiceId: string;
  paymentAttemptId: string;
  issuerReference: string;
  amountMinor: number;
  currency: string;
  issuedAt: string;
  settlement: VerifiedSettlementEvidence;
  status: "issued";
}>;

function plain(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || utilTypes.isProxy(value) || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function assertDataFields(value: Record<string, unknown>, allowed: readonly string[], label: string): void {
  const keys = Reflect.ownKeys(value);
  if (keys.some(key => typeof key !== "string")) throw new TypeError(label + " must not contain symbol properties.");
  for (const key of keys as string[]) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!allowed.includes(key) || !descriptor || descriptor.enumerable !== true ||
        !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
      throw new TypeError(label + " contains unsupported or accessor-backed fields.");
    }
  }
}

function assertIdentifier(value: unknown, label: string): asserts value is string {
  if (typeof value !== "string" || !IDENTIFIER.test(value)) throw new TypeError(label + " is invalid.");
}

function assertUtcTimestamp(value: unknown, label: string): asserts value is string {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
    throw new TypeError(label + " must be a canonical UTC timestamp.");
  }
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) {
    throw new TypeError(label + " is invalid.");
  }
}

/**
 * Builds an immutable receipt from settlement evidence supplied by a trusted
 * server-side payment workflow. This pure policy does not verify provider
 * signatures, contact a provider, persist a receipt, or post a ledger entry.
 * Those operations must succeed before the trusted caller supplies the evidence.
 */
export function createVerifiedPaymentReceipt(input: unknown): PaymentReceipt {
  if (!plain(input)) throw new TypeError("Payment receipt input must be a plain object.");
  assertDataFields(input, [
    "receiptId", "receiptNumber", "tenantId", "invoiceId", "paymentAttemptId",
    "issuerReference", "amountMinor", "currency", "issuedAt", "settlement"
  ], "Payment receipt input");

  for (const field of ["receiptId", "tenantId", "invoiceId", "paymentAttemptId", "issuerReference"] as const) {
    assertIdentifier(input[field], field);
  }
  if (typeof input.receiptNumber !== "string" || !RECEIPT_NUMBER.test(input.receiptNumber)) {
    throw new TypeError("Receipt number is invalid.");
  }
  if (!Number.isSafeInteger(input.amountMinor) || (input.amountMinor as number) <= 0) {
    throw new TypeError("Receipt amount must be a positive safe integer in minor units.");
  }
  if (typeof input.currency !== "string" || !CURRENCY.test(input.currency) ||
      !Intl.supportedValuesOf("currency").includes(input.currency)) {
    throw new TypeError("Receipt currency must be an uppercase three-letter ISO 4217 code.");
  }
  assertUtcTimestamp(input.issuedAt, "Receipt issue time");

  const evidence = input.settlement;
  if (!plain(evidence)) throw new TypeError("Verified settlement evidence is required.");
  assertDataFields(evidence, [
    "status", "providerReference", "providerEventId", "verificationReference", "settledAt"
  ], "Settlement evidence");
  if (evidence.status !== "succeeded") {
    throw new TypeError("A receipt can only be issued for a succeeded payment.");
  }
  assertIdentifier(evidence.providerReference, "Provider reference");
  if (typeof evidence.providerEventId !== "string" || !UUID.test(evidence.providerEventId)) {
    throw new TypeError("Provider event identifier must be a UUID.");
  }
  assertIdentifier(evidence.verificationReference, "Settlement verification reference");
  assertUtcTimestamp(evidence.settledAt, "Settlement time");
  if (Date.parse(input.issuedAt) < Date.parse(evidence.settledAt)) {
    throw new TypeError("Receipt cannot be issued before the verified settlement time.");
  }

  const settlement: VerifiedSettlementEvidence = Object.freeze({
    status: "succeeded",
    providerReference: evidence.providerReference,
    providerEventId: evidence.providerEventId,
    verificationReference: evidence.verificationReference,
    settledAt: evidence.settledAt
  });
  return Object.freeze({
    schemaVersion: 1,
    receiptId: input.receiptId as string,
    receiptNumber: input.receiptNumber,
    tenantId: input.tenantId as string,
    invoiceId: input.invoiceId as string,
    paymentAttemptId: input.paymentAttemptId as string,
    issuerReference: input.issuerReference as string,
    amountMinor: input.amountMinor as number,
    currency: input.currency,
    issuedAt: input.issuedAt,
    settlement,
    status: "issued"
  });
}
