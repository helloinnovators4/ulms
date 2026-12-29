import { BadRequestException } from "@nestjs/common";
import { types as utilTypes } from "node:util";

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}$/;
const IDEMPOTENCY = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const ISO_4217_CURRENCIES = new Set(Intl.supportedValuesOf("currency"));
const isSupportedCurrency = (value: unknown): value is string =>
  typeof value === "string" && ISO_4217_CURRENCIES.has(value);
const REASONS = new Set(["duplicate_payment","service_not_delivered","withdrawal","billing_error","other"]);
const RESERVED = new Set(["requested","approved","submitted","settled"]);
const VERIFICATION_METHODS = new Set(["webhook-signature","signed-payload","provider-api-readback"]);

export type RefundStatus = "requested" | "approved" | "rejected" | "submitted" | "settled" | "failed" | "cancelled";
export type RefundReasonCode = "duplicate_payment" | "service_not_delivered" | "withdrawal" | "billing_error" | "other";
export interface RefundRequest {
  readonly tenantId: string; readonly refundId: string; readonly paymentIntentId: string;
  readonly studentAccountId: string; readonly providerId: string; readonly providerAccountRef: string;
  readonly providerPaymentRef: string; readonly amountMinor: number; readonly currency: string;
  readonly reasonCode: RefundReasonCode; readonly reason: string; readonly idempotencyKey: string;
  readonly requestedBy: string; readonly requestedAt: string; readonly status: RefundStatus;
  readonly reviewedBy?: string; readonly reviewedAt?: string; readonly reviewReason?: string;
  readonly providerRefundRef?: string; readonly providerEventId?: string; readonly verificationId?: string;
  readonly verificationMethod?: string; readonly processedAt?: string;
}
function fail(message: string): never { throw new BadRequestException(message); }
function strictRecord(value: unknown, allowed: readonly string[], required: readonly string[], field: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || utilTypes.isProxy(value) || Array.isArray(value)) fail(field + " must be a plain object.");
  // Snapshot own data properties instead of returning the caller's object.
  // This rejects non-enumerable fields and prevents proxy/getter-backed values
  // from being re-read after validation.
  let prototype: object | null;
  let keys: (string | symbol)[];
  let descriptors: PropertyDescriptorMap;
  try {
    prototype = Object.getPrototypeOf(value);
    keys = Reflect.ownKeys(value);
    descriptors = Object.getOwnPropertyDescriptors(value);
  } catch {
    return fail(field + " must be a safely readable plain object.");
  }
  if (prototype !== Object.prototype && prototype !== null) fail(field + " must be a plain object.");
  if (keys.some(key => typeof key !== "string" || !allowed.includes(key))) fail(field + " contains unsupported fields.");

  const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  for (const key of keys as string[]) {
    const descriptor = descriptors[key];
    if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) {
      fail(field + " must contain only enumerable data properties.");
    }
    snapshot[key] = descriptor.value;
  }
  for (const key of required) {
    if (!Object.prototype.hasOwnProperty.call(snapshot, key)) fail(field + "." + key + " is required.");
  }
  return snapshot;
}
function safeArray(value: unknown, field: string): readonly unknown[] {
  if (utilTypes.isProxy(value) || !Array.isArray(value)) fail(field + " must be a plain data array.");
  try {
    if (Object.getPrototypeOf(value) !== Array.prototype) fail(field + " must be a plain data array.");
    const keys = Reflect.ownKeys(value);
    if (keys.length !== value.length + 1) fail(field + " must be dense and contain no extra properties.");
    const snapshot: unknown[] = [];
    for (let index = 0; index < value.length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
        fail(field + " must contain only enumerable data elements.");
      }
      snapshot.push(descriptor.value);
    }
    return Object.freeze(snapshot);
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    return fail(field + " could not be safely inspected.");
  }
}
function hasCapturedEvent(value: unknown): boolean {
  if (typeof value !== "object" || value === null || utilTypes.isProxy(value) || Array.isArray(value)) return false;
  try {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return false;
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string")) return false;
    for (const key of keys as string[]) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) return false;
      if (key === "eventType") return descriptor.value === "captured";
    }
    return false;
  } catch { return false; }
}
function identifier(value: unknown, field: string): string {
  if (typeof value !== "string" || !IDENTIFIER.test(value) || value.trim() !== value) fail(field + " must be a valid identifier.");
  return value;
}
function amount(value: unknown, field = "amountMinor"): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) fail(field + " must be a positive safe integer.");
  return value;
}
function timestamp(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length > 40) fail(field + " must be a canonical UTC ISO timestamp.");
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) fail(field + " must be a canonical UTC ISO timestamp.");
  return value;
}
function boundedReason(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() !== value || value.length < 1 || value.length > 500) fail(field + " must be non-empty trimmed text of at most 500 characters.");
  return value;
}

const REFUND_RECORD_FIELDS = ["tenantId","refundId","paymentIntentId","studentAccountId","providerId","providerAccountRef","providerPaymentRef","amountMinor","currency","reasonCode","reason","idempotencyKey","requestedBy","requestedAt","status","reviewedBy","reviewedAt","reviewReason","providerRefundRef","providerEventId","verificationId","verificationMethod","processedAt"] as const;
const REFUND_REQUIRED_FIELDS = ["tenantId","refundId","paymentIntentId","studentAccountId","providerId","providerAccountRef","providerPaymentRef","amountMinor","currency","reasonCode","reason","idempotencyKey","requestedBy","requestedAt","status"] as const;

/** Re-snapshot persisted/current transition evidence before reading any field. */
function snapshotCurrentRefund(value: unknown): RefundRequest {
  const current = strictRecord(value, REFUND_RECORD_FIELDS, REFUND_REQUIRED_FIELDS, "current refund");
  for (const field of ["tenantId","refundId","paymentIntentId","studentAccountId","providerId","providerAccountRef","providerPaymentRef","requestedBy"] as const) {
    identifier(current[field], "current refund." + field);
  }
  amount(current.amountMinor, "current refund.amountMinor");
  if (!isSupportedCurrency(current.currency)) fail("Current refund currency is unsupported.");
  if (typeof current.reasonCode !== "string" || !REASONS.has(current.reasonCode)) fail("Current refund reason code is unsupported.");
  boundedReason(current.reason, "current refund.reason");
  if (typeof current.idempotencyKey !== "string" || !IDEMPOTENCY.test(current.idempotencyKey)) fail("Current refund idempotency key is invalid.");
  timestamp(current.requestedAt, "current refund.requestedAt");
  if (!["requested","approved","rejected","submitted","settled","failed","cancelled"].includes(String(current.status))) fail("Current refund status is unsupported.");
  for (const field of ["reviewedAt","processedAt"] as const) {
    if (current[field] !== undefined) timestamp(current[field], "current refund." + field);
  }
  for (const field of ["reviewedBy","providerRefundRef","providerEventId","verificationId","verificationMethod","reviewReason"] as const) {
    if (current[field] !== undefined && typeof current[field] !== "string") fail("Current refund." + field + " is invalid.");
  }
  return Object.freeze(current) as unknown as RefundRequest;
}

interface CapturedPaymentEvidence { tenantId: string; intentId: string; studentAccountId: string; providerId: string; providerAccountRef: string; providerPaymentRef: string; amountMinor: number; currency: string; }
function paymentEvidence(payment: unknown, tenantId: string, ledgerEntry: unknown): CapturedPaymentEvidence {
  const p = strictRecord(payment,
    ["tenantId","intentId","studentAccountId","providerId","providerAccountRef","providerPaymentRef","amountMinor","currency","status","events"],
    ["tenantId","intentId","studentAccountId","providerId","providerAccountRef","providerPaymentRef","amountMinor","currency","status","events"],"captured payment");
  if (p.tenantId !== tenantId || p.status !== "captured") fail("Refund requires a captured payment in the trusted tenant.");
  const intentId=identifier(p.intentId,"payment.intentId"), studentAccountId=identifier(p.studentAccountId,"payment.studentAccountId");
  const providerId=identifier(p.providerId,"payment.providerId"), providerAccountRef=identifier(p.providerAccountRef,"payment.providerAccountRef");
  const providerPaymentRef=identifier(p.providerPaymentRef,"payment.providerPaymentRef"), amountMinor=amount(p.amountMinor,"payment.amountMinor");
  if (!isSupportedCurrency(p.currency)) fail("Payment currency must be a supported ISO 4217 currency resolved through PLT-006.");
  const paymentEvents = safeArray(p.events, "payment.events");
  if (!paymentEvents.some(hasCapturedEvent)) fail("Refund requires a verified captured payment event.");
  const entry = strictRecord(ledgerEntry,
    ["tenantId","accountId","currency","direction","amountMinor","sourceType","sourceId"],
    ["tenantId","accountId","currency","direction","amountMinor","sourceType","sourceId"],"original payment ledger entry");
  if (entry.tenantId !== tenantId || entry.accountId !== studentAccountId || entry.currency !== p.currency ||
      entry.direction !== "credit" || entry.sourceType !== "payment" || entry.sourceId !== intentId ||
      entry.amountMinor !== amountMinor) fail("Original payment ledger evidence does not match the captured payment.");
  return {tenantId,intentId,studentAccountId,providerId,providerAccountRef,providerPaymentRef,amountMinor,currency:p.currency};
}

/** Pure refund policy. Payment and ledger records and prior reservations must come from trusted tenant-scoped repositories. */
export function createRefundRequest(input: unknown, trustedTenantId: unknown, trustedActorId: unknown,
  capturedPayment: unknown, originalPaymentLedgerEntry: unknown, priorRefunds: readonly unknown[] = []): RefundRequest {
  const tenantId=identifier(trustedTenantId,"trustedTenantId"), actorId=identifier(trustedActorId,"trustedActorId");
  const payment=paymentEvidence(capturedPayment,tenantId,originalPaymentLedgerEntry);
  const source=strictRecord(input,
    ["refundId","amountMinor","currency","reasonCode","reason","idempotencyKey","requestedAt"],
    ["refundId","amountMinor","currency","reasonCode","reason","idempotencyKey","requestedAt"],"refund request");
  const refundId=identifier(source.refundId,"refundId"), amountMinor=amount(source.amountMinor);
  if (source.currency!==payment.currency) fail("Refund currency must match the captured payment.");
  if (typeof source.reasonCode!=="string" || !REASONS.has(source.reasonCode)) fail("Refund reasonCode is unsupported.");
  const reason=boundedReason(source.reason,"reason");
  if (typeof source.idempotencyKey!=="string" || !IDEMPOTENCY.test(source.idempotencyKey)) fail("A valid refund idempotency key is required.");
  const requestedAt=timestamp(source.requestedAt,"requestedAt");
  const priorRefundSnapshots = safeArray(priorRefunds, "priorRefunds");
  let reserved=0;
  const seenIds=new Set<string>(), seenKeys=new Set<string>();
  for (const item of priorRefundSnapshots) {
    const prior=strictRecord(item,["tenantId","refundId","paymentIntentId","studentAccountId","currency","amountMinor","idempotencyKey","status"],
      ["tenantId","refundId","paymentIntentId","studentAccountId","currency","amountMinor","idempotencyKey","status"],"prior refund");
    if (prior.tenantId!==tenantId || prior.paymentIntentId!==payment.intentId || prior.studentAccountId!==payment.studentAccountId || prior.currency!==payment.currency) fail("Prior refund reservation is outside the captured payment scope.");
    const priorId=identifier(prior.refundId,"priorRefund.refundId");
    if (typeof prior.idempotencyKey!=="string" || !IDEMPOTENCY.test(prior.idempotencyKey)) fail("priorRefund.idempotencyKey must be a valid refund idempotency key.");
    const priorKey=prior.idempotencyKey;
    if (seenIds.has(priorId) || seenKeys.has(priorKey)) fail("Prior refund records contain duplicate identifiers or idempotency keys.");
    seenIds.add(priorId); seenKeys.add(priorKey);
    if (priorId===refundId || priorKey===source.idempotencyKey) fail("Duplicate refund ID or idempotency key.");
    if (!["requested","approved","submitted","settled","rejected","failed","cancelled"].includes(String(prior.status))) fail("Prior refund status is unsupported.");
    const priorAmount=amount(prior.amountMinor,"priorRefund.amountMinor");
    if (RESERVED.has(String(prior.status))) {
      reserved+=priorAmount;
      if (!Number.isSafeInteger(reserved)) fail("Reserved refund amount exceeds the safe integer range.");
    }
  }
  if (amountMinor>payment.amountMinor-reserved) fail("Refund amount exceeds the remaining refundable captured payment balance.");
  return Object.freeze({
    tenantId,refundId,paymentIntentId:payment.intentId,studentAccountId:payment.studentAccountId,
    providerId:payment.providerId,providerAccountRef:payment.providerAccountRef,providerPaymentRef:payment.providerPaymentRef,
    amountMinor,currency:payment.currency,reasonCode:source.reasonCode as RefundReasonCode,reason,
    idempotencyKey:source.idempotencyKey,requestedBy:actorId,requestedAt,status:"requested"
  });
}

/** Enforces maker-checker separation. This policy records a decision; authorization must be checked by the service layer. */
export function reviewRefundRequest(current: RefundRequest, trustedTenantId: unknown, trustedReviewerId: unknown, input: unknown): RefundRequest {
  const tenantId=identifier(trustedTenantId,"trustedTenantId"), reviewerId=identifier(trustedReviewerId,"trustedReviewerId");
  const currentRecord = snapshotCurrentRefund(current);
  if (currentRecord.tenantId!==tenantId) fail("Refund request is outside the trusted tenant scope.");
  if (currentRecord.status!=="requested") fail("Only requested refunds can be reviewed.");
  if (reviewerId===currentRecord.requestedBy) fail("Refund requester cannot approve or reject their own request.");
  const source=strictRecord(input,["decision","reviewedAt","reason"],["decision","reviewedAt","reason"],"refund review");
  if (source.decision!=="approved" && source.decision!=="rejected") fail("Refund decision must be approved or rejected.");
  const reviewedAt=timestamp(source.reviewedAt,"reviewedAt");
  if (reviewedAt<currentRecord.requestedAt) fail("Refund review cannot predate the refund request.");
  return Object.freeze({...currentRecord,status:source.decision,reviewedBy:reviewerId,reviewedAt,reviewReason:boundedReason(source.reason,"review reason")});
}

/** Records a provider-created refund reference from the trusted provider adapter. */
export function markRefundSubmitted(current: RefundRequest, trustedTenantId: unknown, trustedProviderAccountRef: unknown, input: unknown): RefundRequest {
  const tenantId=identifier(trustedTenantId,"trustedTenantId"), accountRef=identifier(trustedProviderAccountRef,"trustedProviderAccountRef");
  const currentRecord = snapshotCurrentRefund(current);
  if (currentRecord.tenantId!==tenantId || currentRecord.providerAccountRef!==accountRef) fail("Refund submission is outside the trusted tenant/provider account scope.");
  if (currentRecord.status!=="approved" || currentRecord.providerRefundRef) fail("Only approved refunds without an existing provider reference can be submitted.");
  const source=strictRecord(input,["providerRefundRef","submittedAt"],["providerRefundRef","submittedAt"],"provider refund submission");
  const submittedAt=timestamp(source.submittedAt,"submittedAt");
  if (!currentRecord.reviewedAt || submittedAt<currentRecord.reviewedAt) fail("Refund submission cannot predate its approval.");
  return Object.freeze({...currentRecord,status:"submitted",providerRefundRef:identifier(source.providerRefundRef,"providerRefundRef"),processedAt:submittedAt});
}

/** Applies a provider refund outcome only with matching trusted-adapter verification evidence. No cryptography is performed here. */
export function applyVerifiedRefundEvent(current: RefundRequest, input: unknown, trustedTenantId: unknown, verification: unknown): RefundRequest {
  const tenantId=identifier(trustedTenantId,"trustedTenantId");
  const currentRecord = snapshotCurrentRefund(current);
  if (currentRecord.tenantId!==tenantId) fail("Refund request is outside the trusted tenant scope.");
  if (currentRecord.status!=="submitted" || !currentRecord.providerRefundRef) fail("Only submitted refunds with a bound provider reference can receive a provider outcome.");
  const event=strictRecord(input,["providerRefundRef","providerEventId","providerPaymentRef","eventType","amountMinor","currency","occurredAt","receivedAt"],
    ["providerRefundRef","providerEventId","providerPaymentRef","eventType","amountMinor","currency","occurredAt","receivedAt"],"provider refund event");
  const proof=strictRecord(verification,["outcome","providerId","providerAccountRef","providerRefundRef","providerEventId","providerPaymentRef","verificationId","method","verifiedAt"],
    ["outcome","providerId","providerAccountRef","providerRefundRef","providerEventId","providerPaymentRef","verificationId","method","verifiedAt"],"provider refund verification");
  if (proof.outcome!=="verified" || proof.providerId!==currentRecord.providerId || proof.providerAccountRef!==currentRecord.providerAccountRef ||
      proof.providerRefundRef!==event.providerRefundRef || proof.providerRefundRef!==currentRecord.providerRefundRef || proof.providerEventId!==event.providerEventId ||
      proof.providerPaymentRef!==currentRecord.providerPaymentRef || event.providerPaymentRef!==currentRecord.providerPaymentRef) fail("Refund verification evidence does not match the trusted payment/provider scope.");
  if (typeof proof.method!=="string" || !VERIFICATION_METHODS.has(proof.method)) fail("Refund verification method is unsupported.");
  if (event.eventType!=="succeeded" && event.eventType!=="failed") fail("Provider refund event type is unsupported.");
  if (amount(event.amountMinor)!==currentRecord.amountMinor || event.currency!==currentRecord.currency) fail("Verified refund amount and currency must exactly match the approved request.");
  const occurredAt=timestamp(event.occurredAt,"occurredAt"),receivedAt=timestamp(event.receivedAt,"receivedAt"),verifiedAt=timestamp(proof.verifiedAt,"verifiedAt");
  if (occurredAt>receivedAt || verifiedAt>receivedAt) fail("Refund event and verification timestamps cannot follow receipt time.");
  if (!currentRecord.processedAt || occurredAt<currentRecord.processedAt || verifiedAt<currentRecord.processedAt) fail("Verified refund outcome cannot predate provider submission.");
  return Object.freeze({...currentRecord,status:event.eventType==="succeeded"?"settled":"failed",
    providerRefundRef:identifier(event.providerRefundRef,"providerRefundRef"),
    providerEventId:identifier(event.providerEventId,"providerEventId"),
    verificationId:identifier(proof.verificationId,"verificationId"),verificationMethod:proof.method,processedAt:receivedAt});
}
