import { createHash, timingSafeEqual } from 'node:crypto';
import { PlatformAuditEvent } from './platform-audit-event.types';

type PlatformAuditEventPayload = PlatformAuditEvent extends infer T
  ? T extends PlatformAuditEvent ? Omit<T, 'integrityHash'> : never
  : never;

function canonicalPayload(event: PlatformAuditEventPayload): string {
  return JSON.stringify({
    schemaVersion: event.schemaVersion,
    eventId: event.eventId,
    occurredAt: event.occurredAt.toISOString(),
    action: event.action,
    outcome: event.outcome,
    ...(event.actorId === undefined ? {} : { actorId: event.actorId }),
    ...(event.reasonCode === undefined ? {} : { reasonCode: event.reasonCode }),
    ...(event.requestId === undefined ? {} : { requestId: event.requestId }),
    ...('operation' in event && event.operation !== undefined ? { operation: event.operation, targetType: event.targetType, targetId: event.targetId } : {}),
    ...('subjectActorId' in event && event.subjectActorId !== undefined ? { subjectActorId: event.subjectActorId } : {}),
    ...('grantReference' in event && event.grantReference !== undefined ? { grantReference: event.grantReference } : {}),
    ...('permission' in event && event.permission !== undefined ? { permission: event.permission } : {}),
  });
}

/** Unkeyed SHA-256 detects changes but is not an administrator-resistant signature. */
export function createPlatformAuditIntegrityHash(event: PlatformAuditEventPayload): string {
  return createHash('sha256').update(canonicalPayload(event), 'utf8').digest('hex');
}

export function verifyPlatformAuditIntegrity(event: PlatformAuditEvent): boolean {
  try {
    if (!event || !(event.occurredAt instanceof Date) || !Number.isFinite(event.occurredAt.getTime()) ||
      typeof event.integrityHash !== 'string' || !/^[a-f0-9]{64}$/.test(event.integrityHash)) return false;
    const expected = Buffer.from(createPlatformAuditIntegrityHash(event), 'hex');
    const actual = Buffer.from(event.integrityHash, 'hex');
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
