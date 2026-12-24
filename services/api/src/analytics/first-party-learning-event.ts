const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const EVENT_TYPES = new Set([
  "course.viewed", "lesson.started", "lesson.completed", "resource.opened",
  "resource.downloaded", "assignment.started", "assignment.submitted",
  "assessment.started", "assessment.submitted", "discussion.created"
]);
const ACTOR_TYPES = new Set(["learner", "instructor", "staff", "system"]);
const SOURCES = new Set(["web", "pwa", "api", "worker", "device"]);
const ATTRIBUTE_ENUMS: Readonly<Record<string, ReadonlySet<string>>> = Object.freeze({
  resourceType: new Set(["document", "video", "audio", "image", "link", "interactive", "dataset", "other"]),
  resultCategory: new Set(["pass", "fail", "partial", "not-graded", "not-applicable"]),
  deliveryMode: new Set(["online", "offline", "hybrid", "downloaded"]),
  deviceClass: new Set(["desktop", "tablet", "mobile", "assistive", "other"])
});
const REFERENCE_KEYS = new Set(["courseRef", "moduleRef", "activityRef", "attemptRef", "termRef"]);
const ATTRIBUTE_KEYS = new Set([
  ...REFERENCE_KEYS, "resourceType", "durationSeconds", "completionPercent",
  "resultCategory", "deliveryMode", "deviceClass"
]);
const SENSITIVE_KEY = /(?:email|phone|mobile|address|birth|birth[_-]?date|date[_-]?of[_-]?birth|dob|name|password|token|credential|(?:student|learner|staff|employee|person|user)[_-]?(?:id|identifier|number|no)|national[_-]?(?:id|identifier)|passport(?:[_-]?(?:number|no))?|free.?text|comment|message)/i;
const TRUSTED_KEYS = new Set(["tenantId", "actorId", "actorType", "source", "recordedAt"]);

export interface TrustedLearningEventContext {
  readonly tenantId: string;
  readonly actorId: string;
  readonly actorType: "learner" | "instructor" | "staff" | "system";
  readonly source: "web" | "pwa" | "api" | "worker" | "device";
  readonly recordedAt: string;
}
export interface FirstPartyLearningEvent {
  readonly schemaVersion: 1;
  readonly eventId: string;
  readonly eventType: string;
  readonly tenantId: string;
  readonly actorId: string;
  readonly actorType: TrustedLearningEventContext["actorType"];
  readonly source: TrustedLearningEventContext["source"];
  readonly objectRef: string;
  readonly occurredAt: string;
  readonly recordedAt: string;
  readonly correlationId?: string;
  readonly attributes: Readonly<Record<string, string | number | boolean>>;
}
function plain(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function identifier(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() !== value || !IDENTIFIER.test(value)) {
    throw new TypeError(field + " must be a valid bounded identifier.");
  }
  return value;
}
function timestamp(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length > 40) {
    throw new TypeError(field + " must be a canonical UTC timestamp.");
  }
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) {
    throw new TypeError(field + " must be a canonical UTC timestamp.");
  }
  return value;
}
/**
 * Creates ULMS's first-party learning telemetry event.
 * Identity, tenant, source and recording time must come from trusted server context.
 * This is a validated immutable contract, not persistence, authorization or analytics processing.
 */
export function createFirstPartyLearningEvent(
  input: unknown,
  trusted: TrustedLearningEventContext
): FirstPartyLearningEvent {
  if (!plain(input)) throw new TypeError("Learning event must be a plain object.");
  const allowed = new Set(["eventId", "eventType", "objectRef", "occurredAt", "correlationId", "attributes"]);
  if (Object.keys(input).some(key => !allowed.has(key))) {
    throw new TypeError("Learning event contains unsupported fields.");
  }
  if (!plain(trusted) || Object.keys(trusted).some(key => !TRUSTED_KEYS.has(key))) {
    throw new TypeError("Trusted learning event context is invalid.");
  }
  const tenantId = identifier(trusted.tenantId, "trusted.tenantId");
  const actorId = identifier(trusted.actorId, "trusted.actorId");
  if (!ACTOR_TYPES.has(trusted.actorType)) throw new TypeError("Trusted actor type is invalid.");
  if (!SOURCES.has(trusted.source)) throw new TypeError("Trusted event source is invalid.");
  const recordedAt = timestamp(trusted.recordedAt, "trusted.recordedAt");
  const eventId = identifier(input.eventId, "eventId");
  if (typeof input.eventType !== "string" || !EVENT_TYPES.has(input.eventType)) {
    throw new TypeError("Learning event type is not part of the ULMS first-party taxonomy.");
  }
  const objectRef = identifier(input.objectRef, "objectRef");
  const occurredAt = timestamp(input.occurredAt, "occurredAt");
  if (Date.parse(occurredAt) > Date.parse(recordedAt)) {
    throw new TypeError("occurredAt cannot be later than trusted recordedAt.");
  }
  const correlationId = input.correlationId === undefined
    ? undefined
    : identifier(input.correlationId, "correlationId");
  const rawAttributes = input.attributes === undefined ? {} : input.attributes;
  if (!plain(rawAttributes) || Object.keys(rawAttributes).length > 12) {
    throw new TypeError("Learning event attributes must be a bounded plain object.");
  }
  const attributes: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(rawAttributes)) {
    if (!ATTRIBUTE_KEYS.has(key) || SENSITIVE_KEY.test(key)) {
      throw new TypeError("Learning event attribute is not in the approved first-party allowlist.");
    }
    if (typeof value === "string") {
      if (value.length < 1 || value.length > 256 || [...value].some(character => { const code = character.charCodeAt(0); return code <= 0x1f || code === 0x7f; })) {
        throw new TypeError("Learning event string attributes must be bounded and control-character free.");
      }
      if (REFERENCE_KEYS.has(key)) {
        identifier(value, "attributes." + key);
        if (value.includes("@") || /(?:^|[._-])(email|phone|mobile|address|passport|nationalid)(?:$|[._-])/i.test(value)) {
          throw new TypeError("Learning event references must not contain personal identifiers.");
        }
      }
      if (ATTRIBUTE_ENUMS[key] && !ATTRIBUTE_ENUMS[key].has(value)) {
        throw new TypeError("Learning event attribute has an unsupported enumerated value.");
      }
    } else if (typeof value === "number") {
      if (!Number.isFinite(value) || Math.abs(value) > 1000000000) {
        throw new TypeError("Learning event numeric attributes must be finite and bounded.");
      }
    } else if (typeof value !== "boolean") {
      throw new TypeError("Learning event attributes must be scalar values.");
    }
    if (key === "durationSeconds" && (typeof value !== "number" || value < 0)) {
      throw new TypeError("durationSeconds must be a non-negative number.");
    }
    if (key === "completionPercent" && (typeof value !== "number" || value < 0 || value > 100)) {
      throw new TypeError("completionPercent must be between 0 and 100.");
    }
    attributes[key] = value;
  }
  return Object.freeze({
    schemaVersion: 1 as const, eventId, eventType: input.eventType, tenantId, actorId,
    actorType: trusted.actorType as TrustedLearningEventContext["actorType"],
    source: trusted.source as TrustedLearningEventContext["source"], objectRef, occurredAt, recordedAt,
    ...(correlationId ? { correlationId } : {}),
    attributes: Object.freeze(attributes)
  });
}
