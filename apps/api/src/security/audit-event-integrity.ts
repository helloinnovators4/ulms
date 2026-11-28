import { createHash, timingSafeEqual } from 'node:crypto';
import { TenantAuditEvent, TenantAuditEventPayload } from './audit-event.types';

function canonicalPayload(event: TenantAuditEventPayload): string {
  return JSON.stringify({
    schemaVersion: event.schemaVersion,
    eventId: event.eventId,
    occurredAt: event.occurredAt.toISOString(),
    tenantId: event.tenantId,
    actorId: event.actorId,
    membershipId: event.membershipId,
    action: event.action,
    resourceType: event.resourceType,
    ...(event.resourceId === undefined ? {} : { resourceId: event.resourceId }),
    outcome: event.outcome,
    ...(event.requestId === undefined ? {} : { requestId: event.requestId }),
  });
}

/** SHA-256 detects accidental or unauthorized record changes; it is not a keyed signature. */
export function createAuditIntegrityHash(event: TenantAuditEventPayload): string {
  return createHash('sha256').update(canonicalPayload(event), 'utf8').digest('hex');
}

export function verifyAuditIntegrity(event: TenantAuditEvent): boolean {
  try {
    if (!event || !/^[a-f0-9]{64}$/.test(event.integrityHash)) return false;
    const expected = Buffer.from(createAuditIntegrityHash(event), 'hex');
    const actual = Buffer.from(event.integrityHash, 'hex');
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
