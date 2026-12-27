import { types as utilTypes } from "node:util";

export const LEARNING_ACTIVITY_TYPES = ["lesson", "reading", "video", "link", "resource"] as const;
export const LEARNING_ACTIVITY_COMPLETION_MODES = ["self_attested", "instructor_marked"] as const;

export type LearningActivityType = typeof LEARNING_ACTIVITY_TYPES[number];
export type LearningActivityCompletionMode = typeof LEARNING_ACTIVITY_COMPLETION_MODES[number];
export type LearningActivityCompletionState = "not_started" | "in_progress" | "completed";

export interface CreateLearningActivityInput {
  readonly activityId: string;
  readonly courseOfferingId: string;
  readonly authorSubjectId: string;
  readonly activityType: LearningActivityType;
  readonly title: string;
  readonly instructions: string;
  readonly completionMode: LearningActivityCompletionMode;
  readonly availableFrom?: string;
  readonly availableUntil?: string;
  readonly createdAt: string;
}
export type LearningActivityDraft = Readonly<CreateLearningActivityInput & {
  readonly schemaVersion: 1;
  readonly status: "draft";
}>;
export interface CompleteLearningActivityInput {
  readonly activityStatus: "draft" | "published" | "archived";
  readonly completionMode: LearningActivityCompletionMode;
  readonly currentState: LearningActivityCompletionState;
  readonly requestedState: "in_progress" | "completed";
  readonly actorRole: "student" | "instructor" | "course_admin";
  readonly activeEnrollment: boolean;
  readonly instructorAssigned: boolean;
  readonly hasManagePermission: boolean;
  readonly now: Date;
  readonly availableFrom?: Date;
  readonly availableUntil?: Date;
}
export type LearningActivityCompletionDecision =
  | { readonly allowed: true; readonly action: "start" | "complete" | "unchanged"; readonly state: LearningActivityCompletionState }
  | { readonly allowed: false; readonly code: string };

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;
const COMPLETION_STATES = new Set<LearningActivityCompletionState>(["not_started", "in_progress", "completed"]);

/** Snapshot an untrusted command using own enumerable data descriptors only. */
function snapshotRecord(value: unknown, allowedFields: readonly string[]): Record<string, unknown> | undefined {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value) || utilTypes.isProxy(value)) return undefined;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return undefined;
    const keys = Reflect.ownKeys(value);
    if (keys.length > allowedFields.length) return undefined;
    const allowed = new Set(allowedFields);
    const snapshot = Object.create(null) as Record<string, unknown>;
    for (const key of keys) {
      if (typeof key !== "string" || !allowed.has(key)) return undefined;
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !descriptor.enumerable || !Object.prototype.hasOwnProperty.call(descriptor, "value")) return undefined;
      snapshot[key] = descriptor.value;
    }
    return snapshot;
  } catch {
    return undefined;
  }
}
function validInstant(value: unknown): value is string {
  if (typeof value !== "string" || !INSTANT.test(value)) return false;
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return false;
  const normalized = new Date(time).toISOString();
  return normalized === value || normalized.replace(".000Z", "Z") === value;
}
function validId(value: unknown): value is string {
  return typeof value === "string" && ID.test(value);
}
function containsControlCharacters(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 0x08 || code === 0x0b || code === 0x0c ||
        (code >= 0x0e && code <= 0x1f) || code === 0x7f) return true;
  }
  return false;
}
function boundedText(value: unknown, maximum: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maximum &&
    !containsControlCharacters(value);
}
function cloneDate(value: unknown): Date | undefined {
  if (value === undefined) return undefined;
  try {
    const time = Date.prototype.getTime.call(value);
    return Number.isFinite(time) ? new Date(time) : undefined;
  } catch {
    return undefined;
  }
}

/** Create a validated draft; tenant authorization and persistence remain server responsibilities. */
export function createLearningActivityDraft(input: CreateLearningActivityInput): LearningActivityDraft {
  const record = snapshotRecord(input, ["activityId", "courseOfferingId", "authorSubjectId", "activityType",
    "title", "instructions", "completionMode", "availableFrom", "availableUntil", "createdAt"]);
  if (!record) throw new TypeError("Learning activity must be a plain data record.");
  const value = record as unknown as CreateLearningActivityInput;
  for (const field of ["activityId", "courseOfferingId", "authorSubjectId"] as const) {
    if (!validId(value[field])) throw new TypeError(field + " must be a valid identifier.");
  }
  if (!(LEARNING_ACTIVITY_TYPES as readonly unknown[]).includes(value.activityType)) throw new TypeError("Learning activity type is invalid.");
  if (!(LEARNING_ACTIVITY_COMPLETION_MODES as readonly unknown[]).includes(value.completionMode)) throw new TypeError("Completion mode is invalid.");
  if (!boundedText(value.title, 180) || /[<>]/.test(value.title)) throw new TypeError("Activity title must be plain text up to 180 characters.");
  if (!boundedText(value.instructions, 12000) || /<\s*\/?\s*(script|iframe|object|embed)\b/i.test(value.instructions)) {
    throw new TypeError("Activity instructions must be bounded plain text.");
  }
  if (!validInstant(value.createdAt)) throw new TypeError("Activity creation time must be a canonical UTC instant.");
  if (value.availableFrom !== undefined && !validInstant(value.availableFrom)) throw new TypeError("Availability start must be a canonical UTC instant.");
  if (value.availableUntil !== undefined && !validInstant(value.availableUntil)) throw new TypeError("Availability end must be a canonical UTC instant.");
  if (value.availableFrom && value.availableUntil && Date.parse(value.availableUntil) <= Date.parse(value.availableFrom)) {
    throw new TypeError("Availability end must be later than availability start.");
  }
  return Object.freeze({ schemaVersion: 1, ...record, title: value.title.trim(), instructions: value.instructions.trim(), status: "draft" }) as unknown as LearningActivityDraft;
}

/** Pure completion policy; caller must resolve trusted tenant-scoped membership and permissions. */
export function evaluateLearningActivityCompletion(input: CompleteLearningActivityInput): LearningActivityCompletionDecision {
  const record = snapshotRecord(input, ["activityStatus", "completionMode", "currentState", "requestedState",
    "actorRole", "activeEnrollment", "instructorAssigned", "hasManagePermission", "now", "availableFrom", "availableUntil"]);
  if (!record) return { allowed: false, code: "INVALID_INPUT" };
  const now = cloneDate(record.now);
  const availableFrom = cloneDate(record.availableFrom);
  const availableUntil = cloneDate(record.availableUntil);
  if (!now || (record.availableFrom !== undefined && !availableFrom) ||
      (record.availableUntil !== undefined && !availableUntil)) return { allowed: false, code: "INVALID_INPUT" };
  const value = { ...record, now, availableFrom, availableUntil } as unknown as CompleteLearningActivityInput;
  if (!["draft", "published", "archived"].includes(value.activityStatus) ||
      !(LEARNING_ACTIVITY_COMPLETION_MODES as readonly unknown[]).includes(value.completionMode) ||
      !COMPLETION_STATES.has(value.currentState) || !["in_progress", "completed"].includes(value.requestedState) ||
      !["student", "instructor", "course_admin"].includes(value.actorRole) ||
      typeof value.activeEnrollment !== "boolean" || typeof value.instructorAssigned !== "boolean" ||
      typeof value.hasManagePermission !== "boolean" || !(value.now instanceof Date) || !Number.isFinite(value.now.getTime()) ||
      (value.availableFrom !== undefined && (!(value.availableFrom instanceof Date) || !Number.isFinite(value.availableFrom.getTime()))) ||
      (value.availableUntil !== undefined && (!(value.availableUntil instanceof Date) || !Number.isFinite(value.availableUntil.getTime()))) ||
      (value.availableFrom && value.availableUntil && value.availableUntil.getTime() <= value.availableFrom.getTime())) {
    return { allowed: false, code: "INVALID_INPUT" };
  }
  if (value.activityStatus !== "published") return { allowed: false, code: "ACTIVITY_NOT_PUBLISHED" };
  if (value.availableFrom && value.now.getTime() < value.availableFrom.getTime()) return { allowed: false, code: "ACTIVITY_NOT_YET_AVAILABLE" };
  if (value.availableUntil && value.now.getTime() > value.availableUntil.getTime()) return { allowed: false, code: "ACTIVITY_CLOSED" };
  if (value.currentState === "completed") {
    return value.requestedState === "completed"
      ? { allowed: true, action: "unchanged", state: "completed" }
      : { allowed: false, code: "COMPLETION_IS_TERMINAL" };
  }
  if (value.actorRole === "student") {
    if (!value.activeEnrollment) return { allowed: false, code: "ACTIVE_ENROLLMENT_REQUIRED" };
    if (value.completionMode !== "self_attested") return { allowed: false, code: "INSTRUCTOR_COMPLETION_REQUIRED" };
  } else if (!value.instructorAssigned && !(value.actorRole === "course_admin" && value.hasManagePermission)) {
    return { allowed: false, code: "COURSE_STAFF_SCOPE_REQUIRED" };
  }
  if (value.actorRole !== "student" && !value.hasManagePermission) return { allowed: false, code: "ACTIVITY_MANAGE_PERMISSION_REQUIRED" };
  if (value.requestedState === "in_progress") {
    if (value.currentState !== "not_started") return { allowed: false, code: "INVALID_COMPLETION_TRANSITION" };
    return { allowed: true, action: "start", state: "in_progress" };
  }
  if (value.currentState !== "not_started" && value.currentState !== "in_progress") return { allowed: false, code: "INVALID_COMPLETION_TRANSITION" };
  return { allowed: true, action: "complete", state: "completed" };
}
