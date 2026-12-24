/* eslint-disable @typescript-eslint/no-require-imports */
const test = require("node:test");
const assert = require("node:assert/strict");
const { createFirstPartyLearningEvent } = require("../dist/analytics/first-party-learning-event");

const trusted = Object.freeze({
  tenantId: "tenant-01", actorId: "learner-17", actorType: "learner",
  source: "pwa", recordedAt: "2026-12-23T12:00:00.000Z"
});
const valid = {
  eventId: "evt-001", eventType: "lesson.completed", objectRef: "lesson-42",
  occurredAt: "2026-12-23T11:59:00.000Z", correlationId: "req-001",
  attributes: { courseRef: "course-10", durationSeconds: 240, completionPercent: 100, deliveryMode: "offline" }
};

test("creates immutable first-party learning events using trusted tenant and actor context", () => {
  const event = createFirstPartyLearningEvent(valid, trusted);
  assert.equal(event.schemaVersion, 1);
  assert.equal(event.tenantId, trusted.tenantId);
  assert.equal(event.actorId, trusted.actorId);
  assert.equal(event.source, "pwa");
  assert.equal(event.attributes.completionPercent, 100);
  assert.equal(Object.isFrozen(event), true);
  assert.equal(Object.isFrozen(event.attributes), true);
});

test("does not accept client-supplied tenant, actor, source or recording time", () => {
  for (const field of ["tenantId", "actorId", "actorType", "source", "recordedAt"]) {
    assert.throws(() => createFirstPartyLearningEvent({ ...valid, [field]: "attacker-value" }, trusted), TypeError);
  }
  assert.throws(() => createFirstPartyLearningEvent(valid, { ...trusted, tenantId: "../other-tenant" }), TypeError);
});

test("accepts only the ULMS first-party event taxonomy and bounded identifiers", () => {
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, eventType: "vendor.custom.event" }, trusted), TypeError);
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, objectRef: "../foreign" }, trusted), TypeError);
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, eventId: "person@example.invalid" }, trusted), TypeError);
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, correlationId: "person@example.invalid" }, trusted), TypeError);
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, objectRef: "foreign/path" }, trusted), TypeError);
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, unsupported: true }, trusted), TypeError);
});

test("rejects sensitive, unapproved, free-text and oversized attributes", () => {
  for (const attributes of [
    { email: "person@example.invalid" }, { studentId: "private-id" }, { student_id: "private-id" }, { student_number: "private-id" }, { learner_id: "private-id" }, { staff_id: "private-id" }, { employee_id: "private-id" }, { person_id: "private-id" }, { user_id: "private-id" }, { national_id: "private-id" }, { national_identifier: "private-id" }, { passport_number: "private-id" }, { birth_date: "private-date" }, { date_of_birth: "private-date" }, { comment: "free text" },
    { vendorPayload: { nested: true } },
    { courseRef: "x", moduleRef: "x", activityRef: "x", attemptRef: "x", resourceType: "x",
      durationSeconds: 1, completionPercent: 1, resultCategory: "x", deliveryMode: "x", deviceClass: "x", termRef: "x", extra: "x" },
    { courseRef: "learner@example.invalid" }, { deliveryMode: "vendor-managed" }
  ]) {
    assert.throws(() => createFirstPartyLearningEvent({ ...valid, attributes }, trusted), TypeError);
  }
});

test("bounds duration and completion values and requires canonical timestamps", () => {
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, attributes: { durationSeconds: -1 } }, trusted), TypeError);
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, attributes: { completionPercent: 101 } }, trusted), TypeError);
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, occurredAt: "not-a-date" }, trusted), TypeError);
  assert.throws(() => createFirstPartyLearningEvent(valid, { ...trusted, recordedAt: "2026-12-23" }), TypeError);
  assert.throws(() => createFirstPartyLearningEvent({ ...valid, occurredAt: "2026-12-23T12:01:00.000Z" }, trusted), TypeError);
});

test("rejects unknown trusted-context fields so caller data cannot be silently promoted to authority", () => {
  assert.throws(() => createFirstPartyLearningEvent(valid, { ...trusted, authenticated: false }), TypeError);
});
