import {
  createLearningActivityDraft,
  evaluateLearningActivityCompletion,
  type CreateLearningActivityInput,
  type CompleteLearningActivityInput
} from "./learning-activity-policy";

const createdAt = "2026-12-21T09:00:00.000Z";
const start = new Date("2026-12-21T10:00:00.000Z");
const end = new Date("2026-12-21T12:00:00.000Z");
const now = new Date("2026-12-21T11:00:00.000Z");

function draft(overrides: Partial<CreateLearningActivityInput> = {}): CreateLearningActivityInput {
  return {
    activityId: "activity-1", courseOfferingId: "offering-1", authorSubjectId: "instructor-1",
    activityType: "reading", title: "  Read chapter one  ", instructions: "  Review the assigned chapter.  ",
    completionMode: "self_attested", availableFrom: "2026-12-21T10:00:00.000Z",
    availableUntil: "2026-12-21T12:00:00.000Z", createdAt, ...overrides
  };
}
function completion(overrides: Partial<CompleteLearningActivityInput> = {}): CompleteLearningActivityInput {
  return {
    activityStatus: "published", completionMode: "self_attested", currentState: "not_started",
    requestedState: "completed", actorRole: "student", activeEnrollment: true,
    instructorAssigned: false, hasManagePermission: false, now,
    availableFrom: start, availableUntil: end, ...overrides
  };
}
function denial(input: CompleteLearningActivityInput): string {
  const result = evaluateLearningActivityCompletion(input);
  if (result.allowed) throw new Error("Expected a denied completion decision.");
  return result.code;
}

describe("learning activity policy", () => {
  it("creates a frozen normalized draft without claiming persistence or publication", () => {
    const result = createLearningActivityDraft(draft());
    expect(result.title).toBe("Read chapter one");
    expect(result.instructions).toBe("Review the assigned chapter.");
    expect(result.status).toBe("draft");
    expect(result.schemaVersion).toBe(1);
    expect(Object.isFrozen(result)).toBe(true);
  });

  it("rejects malformed, unsupported and unsafe create values", () => {
    for (const value of [
      draft({ activityId: "../activity" }), draft({ activityType: "quiz" as never }),
      draft({ title: "<b>Unsafe</b>" }), draft({ instructions: "<script>alert(1)</script>" }),
      draft({ title: " " }), draft({ createdAt: "not-a-date" }),
      draft({ createdAt: "2026-99-99T10:00:00.000Z" })
    ]) expect(() => createLearningActivityDraft(value)).toThrow(TypeError);
  });

  it("requires a valid increasing availability window", () => {
    expect(() => createLearningActivityDraft(draft({ availableFrom: "bad" }))).toThrow(/Availability start/);
    expect(() => createLearningActivityDraft(draft({
      availableFrom: "2026-12-21T12:00:00.000Z", availableUntil: "2026-12-21T11:00:00.000Z"
    }))).toThrow(/Availability end/);
    expect(() => createLearningActivityDraft(draft({ availableFrom: undefined, availableUntil: undefined }))).not.toThrow();
  });

  it("rejects accessors without invoking getters", () => {
    let invoked = false;
    const value = draft() as unknown as Record<string, unknown>;
    Object.defineProperty(value, "title", { enumerable: true, get() { invoked = true; return "unsafe"; } });
    expect(() => createLearningActivityDraft(value as unknown as CreateLearningActivityInput)).toThrow(TypeError);
    expect(invoked).toBe(false);
  });

  it("rejects hidden, symbol-bearing and hostile proxy records", () => {
    const hidden = draft() as unknown as Record<string, unknown>;
    Object.defineProperty(hidden, "secret", { enumerable: false, value: true });
    expect(() => createLearningActivityDraft(hidden as unknown as CreateLearningActivityInput)).toThrow(TypeError);
    const symbolic = draft() as unknown as Record<PropertyKey, unknown>;
    symbolic[Symbol("unexpected")] = true;
    expect(() => createLearningActivityDraft(symbolic as unknown as CreateLearningActivityInput)).toThrow(TypeError);
    const hostile = new Proxy(draft(), { ownKeys() { throw new Error("blocked reflection"); } });
    expect(() => createLearningActivityDraft(hostile)).toThrow(TypeError);
  });


  it("rejects proxy-backed learning activity commands before invoking reflection traps", () => {
    let invoked = false;
    const hostileCreate = new Proxy(draft(), {
      getPrototypeOf() { invoked = true; throw new Error("prototype trap must not run"); },
      ownKeys() { invoked = true; throw new Error("ownKeys trap must not run"); }
    });
    expect(() => createLearningActivityDraft(hostileCreate)).toThrow(/plain data record/);
    expect(invoked).toBe(false);

    const hostileCompletion = new Proxy(completion(), {
      getPrototypeOf() { invoked = true; throw new Error("completion prototype trap must not run"); },
      ownKeys() { invoked = true; throw new Error("completion ownKeys trap must not run"); }
    });
    expect(evaluateLearningActivityCompletion(hostileCompletion)).toEqual({
      allowed: false, code: "INVALID_INPUT"
    });
    expect(invoked).toBe(false);
  });

  it("allows an enrolled learner to start and complete an available self-attested activity", () => {
    expect(evaluateLearningActivityCompletion(completion({ requestedState: "in_progress" }))).toEqual({
      allowed: true, action: "start", state: "in_progress"
    });
    expect(evaluateLearningActivityCompletion(completion())).toEqual({
      allowed: true, action: "complete", state: "completed"
    });
  });

  it("fails closed for unavailable or unpublished activities", () => {
    expect(denial(completion({ activityStatus: "draft" }))).toBe("ACTIVITY_NOT_PUBLISHED");
    expect(denial(completion({ activityStatus: "archived" }))).toBe("ACTIVITY_NOT_PUBLISHED");
    expect(denial(completion({ now: new Date(start.getTime() - 1) }))).toBe("ACTIVITY_NOT_YET_AVAILABLE");
    expect(denial(completion({ now: new Date(end.getTime() + 1) }))).toBe("ACTIVITY_CLOSED");
  });

  it("requires active enrollment and instructor marking when configured", () => {
    expect(denial(completion({ activeEnrollment: false }))).toBe("ACTIVE_ENROLLMENT_REQUIRED");
    expect(denial(completion({ completionMode: "instructor_marked" }))).toBe("INSTRUCTOR_COMPLETION_REQUIRED");
  });

  it("requires assigned staff scope and explicit management permission", () => {
    expect(denial(completion({
      actorRole: "instructor", instructorAssigned: false, hasManagePermission: true
    }))).toBe("COURSE_STAFF_SCOPE_REQUIRED");
    expect(denial(completion({
      actorRole: "instructor", instructorAssigned: true, hasManagePermission: false
    }))).toBe("ACTIVITY_MANAGE_PERMISSION_REQUIRED");
    expect(evaluateLearningActivityCompletion(completion({
      actorRole: "instructor", instructorAssigned: true, hasManagePermission: true, completionMode: "instructor_marked"
    }))).toEqual({ allowed: true, action: "complete", state: "completed" });
  });

  it("keeps completion terminal and idempotent", () => {
    expect(evaluateLearningActivityCompletion(completion({ currentState: "completed" }))).toEqual({
      allowed: true, action: "unchanged", state: "completed"
    });
    expect(denial(completion({
      currentState: "completed", requestedState: "in_progress"
    }))).toBe("COMPLETION_IS_TERMINAL");
  });

  it("rejects accessor and hostile proxy completion records without invoking getters", () => {
    let invoked = false;
    const accessor = completion() as unknown as Record<string, unknown>;
    Object.defineProperty(accessor, "actorRole", { enumerable: true, get() { invoked = true; return "student"; } });
    expect(evaluateLearningActivityCompletion(accessor as unknown as CompleteLearningActivityInput)).toEqual({
      allowed: false, code: "INVALID_INPUT"
    });
    expect(invoked).toBe(false);
    const hostile = new Proxy(completion(), { getPrototypeOf() { throw new Error("blocked reflection"); } });
    expect(evaluateLearningActivityCompletion(hostile)).toEqual({ allowed: false, code: "INVALID_INPUT" });
  });

  it("rejects hidden and symbol-bearing completion records", () => {
    const hidden = completion() as unknown as Record<string, unknown>;
    Object.defineProperty(hidden, "internal", { enumerable: false, value: true });
    expect(evaluateLearningActivityCompletion(hidden as unknown as CompleteLearningActivityInput)).toEqual({
      allowed: false, code: "INVALID_INPUT"
    });
    const symbolic = completion() as unknown as Record<PropertyKey, unknown>;
    symbolic[Symbol("unexpected")] = true;
    expect(evaluateLearningActivityCompletion(symbolic as unknown as CompleteLearningActivityInput)).toEqual({
      allowed: false, code: "INVALID_INPUT"
    });
  });
});
