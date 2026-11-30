import { createHash, timingSafeEqual } from 'node:crypto';
import type { Document } from 'mongodb';

export type CourseResultReleaseDecision = 'RELEASE' | 'SUPERSEDE' | 'REVOKE';

export interface CourseResultReleaseEvent extends Document {
  schemaVersion: 1;
  releaseEventId: string;
  tenantId: string;
  courseOfferingId: string;
  snapshotId: string;
  sourceHash: string;
  eventType: CourseResultReleaseDecision;
  previousReleaseEventId?: string;
  idempotencyKey: string;
  actorId: string;
  membershipId: string;
  reason: string;
  occurredAt: Date;
  requestId?: string;
  integrityHash: string;
}

export interface CourseResultReleaseState extends Document {
  tenantId: string;
  courseOfferingId: string;
  status: 'RELEASED' | 'REVOKED';
  latestEventId: string;
  snapshotId: string;
  sourceHash: string;
  version: number;
  updatedAt: Date;
}

type ReleaseEventPayload = Omit<CourseResultReleaseEvent, 'integrityHash'>;

function canonical(payload: ReleaseEventPayload): string {
  return JSON.stringify({
    schemaVersion: payload.schemaVersion,
    releaseEventId: payload.releaseEventId,
    tenantId: payload.tenantId,
    courseOfferingId: payload.courseOfferingId,
    snapshotId: payload.snapshotId,
    sourceHash: payload.sourceHash,
    eventType: payload.eventType,
    ...(payload.previousReleaseEventId ? { previousReleaseEventId: payload.previousReleaseEventId } : {}),
    idempotencyKey: payload.idempotencyKey,
    actorId: payload.actorId,
    membershipId: payload.membershipId,
    reason: payload.reason,
    occurredAt: payload.occurredAt.toISOString(),
    ...(payload.requestId ? { requestId: payload.requestId } : {}),
  });
}

export function createCourseResultReleaseIntegrityHash(payload: ReleaseEventPayload): string {
  return createHash('sha256').update(canonical(payload), 'utf8').digest('hex');
}

export function verifyCourseResultReleaseIntegrity(event: CourseResultReleaseEvent): boolean {
  try {
    if (!event || !/^[a-f0-9]{64}$/.test(event.integrityHash) ||
      !(event.occurredAt instanceof Date) || !Number.isFinite(event.occurredAt.getTime())) return false;
    const payload: ReleaseEventPayload = {
      schemaVersion: event.schemaVersion,
      releaseEventId: event.releaseEventId,
      tenantId: event.tenantId,
      courseOfferingId: event.courseOfferingId,
      snapshotId: event.snapshotId,
      sourceHash: event.sourceHash,
      eventType: event.eventType,
      ...(event.previousReleaseEventId ? { previousReleaseEventId: event.previousReleaseEventId } : {}),
      idempotencyKey: event.idempotencyKey,
      actorId: event.actorId,
      membershipId: event.membershipId,
      reason: event.reason,
      occurredAt: event.occurredAt,
      ...(event.requestId ? { requestId: event.requestId } : {}),
    };
    const expected = Buffer.from(createCourseResultReleaseIntegrityHash(payload), 'hex');
    const actual = Buffer.from(event.integrityHash, 'hex');
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
