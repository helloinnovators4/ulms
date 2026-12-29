import { BadRequestException } from "@nestjs/common";
import { types as utilTypes } from "node:util";

const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}$/;
const IDEMPOTENCY = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const ISO_4217_CURRENCIES = new Set(Intl.supportedValuesOf("currency"));
const VERIFICATION_METHODS = new Set(["webhook-signature","signed-payload","provider-api-readback"]);
const MAX_EVENT_HISTORY = 10_000;
export type PaymentStatus = "pending" | "authorized" | "captured" | "failed" | "cancelled" | "voided";
export type PaymentEventType = "authorized" | "captured" | "failed" | "cancelled" | "voided";
export interface PaymentProviderVerification {
  readonly outcome: "verified";
  readonly providerId: string;
  readonly providerAccountRef: string;
  readonly providerEventId: string;
  readonly providerPaymentRef: string;
  readonly verificationId: string;
  readonly method: "webhook-signature" | "signed-payload" | "provider-api-readback";
  readonly verifiedAt: string;
}
export interface VerifiedPaymentEvent {
  readonly providerEventId: string;
  readonly providerPaymentRef: string;
  readonly eventType: PaymentEventType;
  readonly amountMinor: number;
  readonly currency: string;
  readonly occurredAt: string;
  readonly receivedAt: string;
  readonly verificationId: string;
  readonly verificationMethod: PaymentProviderVerification["method"];
  readonly verifiedAt: string;
}
export interface PaymentIntent {
  readonly tenantId: string;
  readonly intentId: string;
  readonly studentAccountId: string;
  readonly providerId: string;
  readonly providerAccountRef: string;
  readonly amountMinor: number;
  readonly currency: string;
  readonly idempotencyKey: string;
  readonly purposeRef: string;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly expiresAt?: string;
  readonly providerPaymentRef?: string;
  readonly status: PaymentStatus;
  readonly events: readonly VerifiedPaymentEvent[];
}
function fail(message: string): never { throw new BadRequestException(message); }

/**
 * Reads untrusted records without invoking getters or Proxy traps. Returning a
 * detached snapshot prevents caller mutation between validation and use.
 */
function strictRecord(value: unknown, allowed: readonly string[], required: readonly string[], field: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || utilTypes.isProxy(value) || Array.isArray(value)) {
    fail(field + " must be a plain data object.");
  }
  let prototype: object | null;
  let keys: (string | symbol)[];
  let descriptors: PropertyDescriptorMap;
  try {
    prototype = Object.getPrototypeOf(value);
    keys = Reflect.ownKeys(value);
    descriptors = Object.getOwnPropertyDescriptors(value);
  } catch {
    return fail(field + " must be safely inspectable.");
  }
  if (prototype !== Object.prototype && prototype !== null) fail(field + " must be a plain data object.");
  if (keys.some(key => typeof key !== "string" || !allowed.includes(key))) fail(field + " contains unsupported fields.");

  const snapshot: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  for (const key of keys as string[]) {
    const descriptor = descriptors[key];
    if (!descriptor || descriptor.enumerable !== true || !("value" in descriptor)) {
      fail(field + " must contain only enumerable own data properties.");
    }
    snapshot[key] = descriptor.value;
  }
  for (const key of required) {
    if (!Object.prototype.hasOwnProperty.call(snapshot, key)) fail(field + "." + key + " is required.");
  }
  return snapshot;
}

/** Bounds and snapshots event history before any event lookup is performed. */
function safeEventHistory(value: unknown): readonly VerifiedPaymentEvent[] {
  if (utilTypes.isProxy(value) || !Array.isArray(value)) fail("Payment event history must be a plain data array.");
  try {
    if (Object.getPrototypeOf(value) !== Array.prototype) fail("Payment event history must be a plain data array.");
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    const length = lengthDescriptor && "value" in lengthDescriptor ? lengthDescriptor.value : -1;
    const keys = Reflect.ownKeys(value);
    if (!Number.isSafeInteger(length) || length < 0 || length > MAX_EVENT_HISTORY ||
        keys.length !== length + 1 || !keys.includes("length")) {
      fail("Payment event history must be dense, bounded and contain no extra properties.");
    }
    const snapshot: VerifiedPaymentEvent[] = [];
    const seen = new Set<string>();
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || descriptor.enumerable !== true || !("value" in descriptor)) {
        fail("Payment event history must contain only enumerable own data elements.");
      }
      const event = strictRecord(descriptor.value,
        ["providerEventId","providerPaymentRef","eventType","amountMinor","currency","occurredAt","receivedAt","verificationId","verificationMethod","verifiedAt"],
        ["providerEventId","providerPaymentRef","eventType","amountMinor","currency","occurredAt","receivedAt","verificationId","verificationMethod","verifiedAt"],
        "payment event history entry");
      const providerEventId = identifier(event.providerEventId, "history.providerEventId");
      const providerPaymentRef = identifier(event.providerPaymentRef, "history.providerPaymentRef");
      if (seen.has(providerEventId)) fail("Payment event history contains duplicate provider event IDs.");
      seen.add(providerEventId);
      if (event.eventType !== "authorized" && event.eventType !== "captured" &&
          event.eventType !== "failed" && event.eventType !== "cancelled" && event.eventType !== "voided") {
        fail("Payment event history contains an unsupported event type.");
      }
      const amountMinor = amount(event.amountMinor);
      if (typeof event.currency !== "string" || !ISO_4217_CURRENCIES.has(event.currency)) {
        fail("Payment event history contains an unsupported currency.");
      }
      const occurredAt = timestamp(event.occurredAt, "history.occurredAt");
      const receivedAt = timestamp(event.receivedAt, "history.receivedAt");
      const verifiedAt = timestamp(event.verifiedAt, "history.verifiedAt");
      if (occurredAt > receivedAt || verifiedAt > receivedAt) fail("Payment event history timestamps are inconsistent.");
      const verificationId = identifier(event.verificationId, "history.verificationId");
      if (typeof event.verificationMethod !== "string" || !VERIFICATION_METHODS.has(event.verificationMethod)) {
        fail("Payment event history verification method is unsupported.");
      }
      snapshot.push(Object.freeze({
        providerEventId, providerPaymentRef, eventType: event.eventType as PaymentEventType,
        amountMinor, currency: event.currency, occurredAt, receivedAt,
        verificationId, verificationMethod: event.verificationMethod as PaymentProviderVerification["method"], verifiedAt
      }));
    }
    return Object.freeze(snapshot);
  } catch (error) {
    if (error instanceof BadRequestException) throw error;
    return fail("Payment event history could not be safely inspected.");
  }
}

function identifier(value: unknown, field: string): string {
  if (typeof value !== "string" || !IDENTIFIER.test(value) || value.trim() !== value) fail(field + " must be a valid identifier.");
  return value;
}
function timestamp(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length > 40) fail(field + " must be a canonical UTC ISO timestamp.");
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) fail(field + " must be a canonical UTC ISO timestamp.");
  return value;
}
function amount(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) fail("amountMinor must be a positive safe integer.");
  return value;
}

/** Creates an immutable payment intent. Tenant identity is injected from trusted request context, never accepted in the client payload. */
export function createPaymentIntent(input: unknown, trustedTenantId: unknown): PaymentIntent {
  const tenantId = identifier(trustedTenantId, "trustedTenantId");
  const source = strictRecord(input,
    ["intentId","studentAccountId","providerId","providerAccountRef","amountMinor","currency","idempotencyKey","purposeRef","createdBy","createdAt","expiresAt"],
    ["intentId","studentAccountId","providerId","providerAccountRef","amountMinor","currency","idempotencyKey","purposeRef","createdBy","createdAt"],
    "payment intent");
  if (typeof source.currency !== "string" || !ISO_4217_CURRENCIES.has(source.currency)) fail("currency must be a supported ISO 4217 code resolved against PLT-006.");
  if (typeof source.idempotencyKey !== "string" || !IDEMPOTENCY.test(source.idempotencyKey)) fail("A valid payment intent idempotency key is required.");
  const createdAt = timestamp(source.createdAt, "createdAt");
  const expiresAt = source.expiresAt === undefined ? undefined : timestamp(source.expiresAt, "expiresAt");
  if (expiresAt && expiresAt <= createdAt) fail("expiresAt must follow createdAt.");
  return Object.freeze({
    tenantId, intentId:identifier(source.intentId,"intentId"), studentAccountId:identifier(source.studentAccountId,"studentAccountId"),
    providerId:identifier(source.providerId,"providerId"), providerAccountRef:identifier(source.providerAccountRef,"providerAccountRef"),
    amountMinor:amount(source.amountMinor), currency:source.currency, idempotencyKey:source.idempotencyKey,
    purposeRef:identifier(source.purposeRef,"purposeRef"), createdBy:identifier(source.createdBy,"createdBy"),
    createdAt, ...(expiresAt?{expiresAt}:{}), status:"pending", events:Object.freeze([])
  });
}

/** Validates and detaches persisted/current state before any property access. */
function snapshotPaymentIntent(value: unknown): PaymentIntent {
  const source = strictRecord(value,
    ["tenantId","intentId","studentAccountId","providerId","providerAccountRef","amountMinor","currency","idempotencyKey","purposeRef","createdBy","createdAt","expiresAt","providerPaymentRef","status","events"],
    ["tenantId","intentId","studentAccountId","providerId","providerAccountRef","amountMinor","currency","idempotencyKey","purposeRef","createdBy","createdAt","status","events"],
    "current payment intent");
  if (typeof source.currency !== "string" || !ISO_4217_CURRENCIES.has(source.currency)) fail("Current payment intent currency is unsupported.");
  if (typeof source.idempotencyKey !== "string" || !IDEMPOTENCY.test(source.idempotencyKey)) fail("Current payment intent idempotency key is invalid.");
  const status = source.status;
  if (status !== "pending" && status !== "authorized" && status !== "captured" &&
      status !== "failed" && status !== "cancelled" && status !== "voided") fail("Current payment intent status is invalid.");
  const createdAt = timestamp(source.createdAt, "createdAt");
  const expiresAt = source.expiresAt === undefined ? undefined : timestamp(source.expiresAt, "expiresAt");
  if (expiresAt && expiresAt <= createdAt) fail("Current payment intent expiry is invalid.");
  const providerPaymentRef = source.providerPaymentRef === undefined ? undefined : identifier(source.providerPaymentRef, "providerPaymentRef");
  return Object.freeze({
    tenantId: identifier(source.tenantId, "tenantId"),
    intentId: identifier(source.intentId, "intentId"),
    studentAccountId: identifier(source.studentAccountId, "studentAccountId"),
    providerId: identifier(source.providerId, "providerId"),
    providerAccountRef: identifier(source.providerAccountRef, "providerAccountRef"),
    amountMinor: amount(source.amountMinor),
    currency: source.currency,
    idempotencyKey: source.idempotencyKey,
    purposeRef: identifier(source.purposeRef, "purposeRef"),
    createdBy: identifier(source.createdBy, "createdBy"),
    createdAt,
    ...(expiresAt ? { expiresAt } : {}),
    ...(providerPaymentRef ? { providerPaymentRef } : {}),
    status,
    events: safeEventHistory(source.events),
  });
}

/** Binds the provider-created payment reference. The adapter must supply the provider's authoritative response. */
export function bindProviderPaymentReference(current: PaymentIntent, trustedTenantId: unknown, input: unknown): PaymentIntent {
  current = snapshotPaymentIntent(current);
  const tenantId=identifier(trustedTenantId,"trustedTenantId");
  if (current.tenantId!==tenantId) fail("Payment intent is outside the trusted tenant scope.");
  const source=strictRecord(input,["providerPaymentRef"],["providerPaymentRef"],"provider reference");
  if (current.status!=="pending" || current.providerPaymentRef) fail("Provider reference can only be bound once to a pending intent.");
  return Object.freeze({...current,providerPaymentRef:identifier(source.providerPaymentRef,"providerPaymentRef")});
}

/** Applies a provider event only when a trusted adapter supplies matching verification evidence. This function does not perform cryptography. */
export function applyVerifiedPaymentEvent(current: PaymentIntent, input: unknown, trustedTenantId: unknown, verification: unknown): PaymentIntent {
  current = snapshotPaymentIntent(current);
  const tenantId=identifier(trustedTenantId,"trustedTenantId");
  if (current.tenantId!==tenantId) fail("Payment intent is outside the trusted tenant scope.");
  if (!current.providerPaymentRef) fail("Provider payment reference must be bound before processing events.");
  const history=safeEventHistory(current.events);
  const event=strictRecord(input,
    ["providerEventId","providerPaymentRef","eventType","amountMinor","currency","occurredAt","receivedAt"],
    ["providerEventId","providerPaymentRef","eventType","amountMinor","currency","occurredAt","receivedAt"],
    "payment event");
  const proof=strictRecord(verification,
    ["outcome","providerId","providerAccountRef","providerEventId","providerPaymentRef","verificationId","method","verifiedAt"],
    ["outcome","providerId","providerAccountRef","providerEventId","providerPaymentRef","verificationId","method","verifiedAt"],
    "provider verification");
  if (proof.outcome!=="verified") fail("Provider event must be cryptographically or API-readback verified by the trusted adapter.");
  const providerEventId=identifier(event.providerEventId,"providerEventId");
  const providerPaymentRef=identifier(event.providerPaymentRef,"providerPaymentRef");
  const verificationId=identifier(proof.verificationId,"verificationId");
  if (proof.providerId!==current.providerId || proof.providerAccountRef!==current.providerAccountRef ||
      proof.providerEventId!==providerEventId || proof.providerPaymentRef!==providerPaymentRef ||
      providerPaymentRef!==current.providerPaymentRef) fail("Provider verification evidence does not match the payment intent and event.");
  if (typeof proof.method!=="string" || !VERIFICATION_METHODS.has(proof.method)) fail("Provider verification method is unsupported.");
  if (history.some(item => {
    const prior=strictRecord(item,["providerEventId","providerPaymentRef","eventType","amountMinor","currency","occurredAt","receivedAt","verificationId","verificationMethod","verifiedAt"],
      ["providerEventId"],"payment event history entry");
    return prior.providerEventId===providerEventId;
  })) fail("Duplicate provider event ID.");
  if (event.eventType!=="authorized" && event.eventType!=="captured" && event.eventType!=="failed" && event.eventType!=="cancelled" && event.eventType!=="voided") fail("Payment event type is unsupported.");
  if (amount(event.amountMinor)!==current.amountMinor || event.currency!==current.currency) fail("Verified provider amount and currency must exactly match the payment intent.");
  const occurredAt=timestamp(event.occurredAt,"occurredAt"), receivedAt=timestamp(event.receivedAt,"receivedAt"), verifiedAt=timestamp(proof.verifiedAt,"verifiedAt");
  if (occurredAt>receivedAt || verifiedAt>receivedAt) fail("Provider event and verification timestamps cannot follow receipt time.");
  if (occurredAt<current.createdAt) fail("Provider event cannot predate the payment intent.");
  if (current.expiresAt && occurredAt>current.expiresAt) fail("Provider event occurred after the payment intent expired.");
  const transitions:Record<PaymentStatus,readonly PaymentEventType[]> = {
    pending:["authorized","captured","failed","cancelled"],
    authorized:["captured","failed","voided"],
    captured:[], failed:[], cancelled:[], voided:[]
  };
  if (!transitions[current.status].includes(event.eventType as PaymentEventType)) fail("Payment event is not allowed from the current status.");
  const nextStatus:PaymentStatus=event.eventType as PaymentStatus;
  const normalized:VerifiedPaymentEvent=Object.freeze({
    providerEventId,providerPaymentRef,eventType:event.eventType as PaymentEventType,
    amountMinor:current.amountMinor,currency:current.currency,occurredAt,receivedAt,
    verificationId,verificationMethod:proof.method as PaymentProviderVerification["method"],verifiedAt
  });
  return Object.freeze({...current,status:nextStatus,events:Object.freeze([...history,normalized])});
}
