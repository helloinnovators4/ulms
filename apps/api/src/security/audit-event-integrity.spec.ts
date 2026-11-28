import { createAuditIntegrityHash, verifyAuditIntegrity } from './audit-event-integrity';
import { TenantAuditEventPayload } from './audit-event.types';

const payload: TenantAuditEventPayload = {
  schemaVersion: 1,
  eventId: '8e95b2f7-ccf6-48cc-95b9-05a4f8f7cb29',
  occurredAt: new Date('2026-11-28T12:00:00.000Z'),
  tenantId: 'tenant-a',
  actorId: 'actor-a',
  membershipId: 'membership-a',
  action: 'course.update',
  resourceType: 'course',
  resourceId: 'course-1',
  outcome: 'SUCCESS',
  requestId: 'request-1',
};

describe('audit event integrity', () => {
  it('creates deterministic integrity digests for the canonical event payload', () => {
    expect(createAuditIntegrityHash(payload)).toBe(createAuditIntegrityHash({ ...payload }));
  });

  it('verifies an untampered event', () => {
    expect(verifyAuditIntegrity({ ...payload, integrityHash: createAuditIntegrityHash(payload) })).toBe(true);
  });

  it('detects changes to actor, tenant, target, outcome, and timestamp', () => {
    const event = { ...payload, integrityHash: createAuditIntegrityHash(payload) };
    expect(verifyAuditIntegrity({ ...event, actorId: 'actor-b' })).toBe(false);
    expect(verifyAuditIntegrity({ ...event, tenantId: 'tenant-b' })).toBe(false);
    expect(verifyAuditIntegrity({ ...event, resourceId: 'course-2' })).toBe(false);
    expect(verifyAuditIntegrity({ ...event, outcome: 'DENIED' })).toBe(false);
    expect(verifyAuditIntegrity({ ...event, occurredAt: new Date('2026-11-29T12:00:00.000Z') })).toBe(false);
  });

  it('rejects malformed digests and malformed event data without throwing', () => {
    expect(verifyAuditIntegrity({ ...payload, integrityHash: 'invalid' })).toBe(false);
    expect(verifyAuditIntegrity({
      ...payload,
      occurredAt: new Date('invalid'),
      integrityHash: createAuditIntegrityHash(payload),
    })).toBe(false);
  });
});
