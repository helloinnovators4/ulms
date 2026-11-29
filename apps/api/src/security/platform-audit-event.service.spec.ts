import { BadRequestException } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { verifyPlatformAuditIntegrity } from './platform-audit-event-integrity';

describe('PlatformAuditEventService', () => {
  let database: { appendPlatformAuditEvent: jest.Mock };
  let service: PlatformAuditEventService;
  beforeEach(() => {
    database = { appendPlatformAuditEvent: jest.fn().mockResolvedValue(undefined) };
    service = new PlatformAuditEventService(database as unknown as MongoDatabaseService);
  });

  it('creates approval lifecycle events bound to the verified actor, operation, approval ID and time', () => {
    const occurredAt = new Date('2026-11-29T10:00:00.000Z');
    const event = service.createPlatformApprovalEvent({
      verifiedActorId: 'approver-1', operation: 'platform.approval.reject',
      approvalId: '123e4567-e89b-42d3-a456-426614174000', occurredAt,
    });
    expect(event).toMatchObject({
      action: 'platform.admin_action', outcome: 'SUCCESS', actorId: 'approver-1',
      operation: 'platform.approval.reject', targetType: 'audit',
      targetId: '123e4567-e89b-42d3-a456-426614174000', occurredAt,
    });
    expect(verifyPlatformAuditIntegrity(event)).toBe(true);
    expect(verifyPlatformAuditIntegrity({ ...event, operation: 'platform.approval.approve' } as typeof event)).toBe(false);
    expect(() => service.createPlatformApprovalEvent({
      verifiedActorId: 'approver-1', operation: 'platform.approval.approve',
      approvalId: 'not-a-uuid', occurredAt,
    })).toThrow(BadRequestException);
  });

  it('records successful authentication with only verified actor attribution', async () => {
    await service.recordAuthenticationSuccess(' actor-1 ', 'request-1');
    const event = database.appendPlatformAuditEvent.mock.calls[0][0];
    expect(event).toMatchObject({
      schemaVersion: 1, action: 'authentication.succeeded', outcome: 'SUCCESS',
      actorId: 'actor-1', requestId: 'request-1',
    });
    expect(event.eventId).toMatch(/^[0-9a-f-]{36}$/i);
    expect(event.integrityHash).toMatch(/^[a-f0-9]{64}$/);
    expect(verifyPlatformAuditIntegrity(event)).toBe(true);
    expect(verifyPlatformAuditIntegrity({ ...event, actorId: 'tampered-actor' })).toBe(false);
    expect(event).not.toHaveProperty('reasonCode');
  });

  it('records failed authentication without attributing an unverified actor or token', async () => {
    await service.recordAuthenticationFailure('INVALID_OR_EXPIRED_TOKEN', 'request-2');
    const event = database.appendPlatformAuditEvent.mock.calls[0][0];
    expect(event).toMatchObject({
      action: 'authentication.failed', outcome: 'FAILURE',
      reasonCode: 'INVALID_OR_EXPIRED_TOKEN', requestId: 'request-2',
    });
    expect(event).not.toHaveProperty('actorId');
    expect(event).not.toHaveProperty('token');
  });

  it('records failed membership selection with verified actor and no tenant identifier', async () => {
    await service.recordTenantMembershipSelectionFailure('NO_ACTIVE_MEMBERSHIP', 'actor-1', 'request-3');
    const event = database.appendPlatformAuditEvent.mock.calls[0][0];
    expect(event).toMatchObject({
      action: 'tenant.membership_selection.failed', outcome: 'FAILURE',
      reasonCode: 'NO_ACTIVE_MEMBERSHIP', actorId: 'actor-1', requestId: 'request-3',
    });
    expect(event).not.toHaveProperty('tenantId');
    expect(event).not.toHaveProperty('requestedTenantId');
    expect(verifyPlatformAuditIntegrity(event)).toBe(true);
    expect(verifyPlatformAuditIntegrity({ ...event, reasonCode: 'REQUEST_INVALID' })).toBe(false);
  });

  it('omits actor attribution when no verified subject exists', async () => {
    await service.recordTenantMembershipSelectionFailure('REQUEST_INVALID');
    const event = database.appendPlatformAuditEvent.mock.calls[0][0];
    expect(event).not.toHaveProperty('actorId');
    expect(event.reasonCode).toBe('REQUEST_INVALID');
  });

  it('rejects invalid failure codes and unbounded identifiers', async () => {
    await expect(service.recordAuthenticationFailure('TOKEN_REJECTED' as never)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordTenantMembershipSelectionFailure('UNKNOWN' as never)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordTenantMembershipSelectionFailure('REQUEST_INVALID', 'x'.repeat(257))).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordAuthenticationSuccess(' ')).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordAuthenticationSuccess('actor-1', 'x'.repeat(129))).rejects.toBeInstanceOf(BadRequestException);
    expect(database.appendPlatformAuditEvent).not.toHaveBeenCalled();
  });

  it('records a bounded privileged platform action with verified actor attribution and digest coverage', async () => {
    await service.recordPlatformAdminAction({
      verifiedActorId: 'platform-admin-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-ref-1', outcome: 'SUCCESS', requestId: 'request-4',
    });
    const event = database.appendPlatformAuditEvent.mock.calls[0][0];
    expect(event).toMatchObject({
      action: 'platform.admin_action', outcome: 'SUCCESS', actorId: 'platform-admin-1',
      operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-ref-1', requestId: 'request-4',
    });
    expect(verifyPlatformAuditIntegrity(event)).toBe(true);
    expect(verifyPlatformAuditIntegrity({ ...event, operation: 'tenant.reactivate' })).toBe(false);
    expect(event).not.toHaveProperty('metadata');
    expect(event).not.toHaveProperty('requestBody');
  });

  it('rejects unbounded or unsupported privileged action fields before persistence', async () => {
    await expect(service.recordPlatformAdminAction({
      verifiedActorId: ' ', operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1', outcome: 'SUCCESS',
    })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordPlatformAdminAction({
      verifiedActorId: 'admin', operation: 'unknown' as never, targetType: 'tenant', targetId: 'tenant-1', outcome: 'SUCCESS',
    })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordPlatformAdminAction({
      verifiedActorId: 'admin', operation: 'tenant.suspend', targetType: 'tenant', targetId: 'x'.repeat(257), outcome: 'SUCCESS',
    })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordPlatformAdminAction({
      verifiedActorId: 'admin', operation: 'tenant.suspend', targetType: 'audit', targetId: 'tenant-1', outcome: 'SUCCESS',
    })).rejects.toBeInstanceOf(BadRequestException);
    expect(database.appendPlatformAuditEvent).not.toHaveBeenCalled();
  });

  it('records grant inventory reads as bounded platform audit actions', async () => {
    await service.recordPlatformAdminAction({
      verifiedActorId: 'grant-manager-1', operation: 'platform.grant.read',
      targetType: 'identity', targetId: 'inventory', outcome: 'SUCCESS',
    });
    const event = database.appendPlatformAuditEvent.mock.calls[0][0];
    expect(event).toMatchObject({
      action: 'platform.admin_action', actorId: 'grant-manager-1',
      operation: 'platform.grant.read', targetType: 'identity',
      targetId: 'inventory', outcome: 'SUCCESS',
    });
    expect(verifyPlatformAuditIntegrity(event)).toBe(true);
  });

  it('propagates persistence failures so guards can fail closed', async () => {
    database.appendPlatformAuditEvent.mockRejectedValue(new Error('database unavailable'));
    await expect(service.recordAuthenticationSuccess('actor-1')).rejects.toThrow('database unavailable');
    await expect(service.recordTenantMembershipSelectionFailure('REQUEST_INVALID')).rejects.toThrow('database unavailable');
    await expect(service.recordPlatformAdminAction({
      verifiedActorId: 'admin-1', operation: 'tenant.suspend', targetType: 'tenant', targetId: 'tenant-1', outcome: 'SUCCESS',
    })).rejects.toThrow('database unavailable');
  });
});


describe('PlatformAuditEventService authorization denial outcome', () => {
  it('records explicit platform authorization denial as DENIED with integrity coverage', async () => {
    const database = { appendPlatformAuditEvent: jest.fn().mockResolvedValue(undefined) };
    const service = new PlatformAuditEventService(database as unknown as MongoDatabaseService);
    await service.recordPlatformAdminAction({
      verifiedActorId: 'platform-admin-1', operation: 'tenant.suspend',
      targetType: 'tenant', targetId: 'tenant-ref-1', outcome: 'DENIED', requestId: 'request-denied',
    });
    const event = database.appendPlatformAuditEvent.mock.calls[0][0];
    expect(event).toMatchObject({ action: 'platform.admin_action', outcome: 'DENIED',
      actorId: 'platform-admin-1', operation: 'tenant.suspend', requestId: 'request-denied' });
    expect(verifyPlatformAuditIntegrity(event)).toBe(true);
  });
});

describe('PlatformAuditEventService policy mutation evidence', () => {
  it('creates an integrity-protected, exact-target policy update event', () => {
    const database = { appendPlatformAuditEvent: jest.fn() };
    const service = new PlatformAuditEventService(database as unknown as MongoDatabaseService);
    const occurredAt = new Date('2026-11-29T12:00:00.000Z');
    const event = service.createPlatformPolicyEvent({
      verifiedActorId: 'mac-admin-1', targetId: 'a'.repeat(64), occurredAt,
    });
    expect(event).toMatchObject({
      action: 'platform.admin_action', outcome: 'SUCCESS', actorId: 'mac-admin-1',
      operation: 'platform.policy.update', targetType: 'platform_policy',
      targetId: 'a'.repeat(64), occurredAt,
    });
    expect(verifyPlatformAuditIntegrity(event)).toBe(true);
    expect(database.appendPlatformAuditEvent).not.toHaveBeenCalled();
  });
});
