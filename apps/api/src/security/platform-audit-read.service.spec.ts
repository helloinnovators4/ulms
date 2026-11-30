import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { PlatformAuditReadService } from './platform-audit-read.service';

describe('PlatformAuditReadService', () => {
  const from = '2026-11-01T00:00:00.000Z';
  const to = '2026-11-02T00:00:00.000Z';
  let database: { checkReady: jest.Mock; listPlatformAuditEvents: jest.Mock };
  let audit: { recordPlatformAdminAction: jest.Mock };
  let service: PlatformAuditReadService;
  beforeEach(() => {
    database = { checkReady: jest.fn().mockResolvedValue(true), listPlatformAuditEvents: jest.fn().mockResolvedValue({
      items: [{ eventId: '123e4567-e89b-42d3-a456-426614174000', occurredAt: new Date(from),
        schemaVersion: 1, action: 'authentication.failed', outcome: 'FAILURE',
        reasonCode: 'INVALID_OR_EXPIRED_TOKEN', integrityHash: 'a'.repeat(64) }],
      nextCursor: null,
    }) };
    audit = { recordPlatformAdminAction: jest.fn().mockResolvedValue(undefined) };
    service = new PlatformAuditReadService(database as unknown as MongoDatabaseService,
      audit as unknown as PlatformAuditEventService);
  });

  it('returns a bounded event page without exposing integrity hashes and audits the read', async () => {
    const result = await service.list({ actorId: 'mac-admin', requestId: 'req-audit-123', from, to });
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).not.toHaveProperty('integrityHash');
    expect(database.listPlatformAuditEvents).toHaveBeenCalledWith({
      from: new Date(from), to: new Date(to), limit: 50,
    });
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      verifiedActorId: 'mac-admin', operation: 'audit.read', targetType: 'audit',
      targetId: 'platform-audit-events', outcome: 'SUCCESS', requestId: 'req-audit-123',
    }));
  });

  it('audits a bounded export as audit.export with request correlation and no integrity hash', async () => {
    const result = await service.export({ actorId: 'mac-admin', requestId: 'req-audit-export', from, to, limit: '25' });
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).not.toHaveProperty('integrityHash');
    expect(database.listPlatformAuditEvents).toHaveBeenCalledWith({ from: new Date(from), to: new Date(to), limit: 25 });
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      verifiedActorId: 'mac-admin', operation: 'audit.export', targetType: 'audit',
      targetId: 'platform-audit-events', outcome: 'SUCCESS', requestId: 'req-audit-export',
    }));
  });

  it('records bounded export failures as audit.export FAILURE', async () => {
    database.listPlatformAuditEvents.mockRejectedValue(new Error('export query failed'));
    await expect(service.export({ actorId: 'mac-admin', requestId: 'req-audit-export-fail', from, to }))
      .rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      operation: 'audit.export', outcome: 'FAILURE', requestId: 'req-audit-export-fail',
    }));
  });

  it('rejects invalid ranges, overlong windows, limits and cursors before querying', async () => {
    await expect(service.list({ actorId: 'admin', from: 'invalid', to })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.list({ actorId: 'admin', from, to: '2027-01-01T00:00:00.000Z' })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.list({ actorId: 'admin', from, to, limit: '101' })).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.list({ actorId: 'admin', from, to, afterEventId: 'not-a-uuid' })).rejects.toBeInstanceOf(BadRequestException);
    expect(database.listPlatformAuditEvents).not.toHaveBeenCalled();
  });

  it('fails closed when audit persistence fails after a successful query', async () => {
    audit.recordPlatformAdminAction.mockRejectedValue(new Error('audit unavailable'));
    await expect(service.list({ actorId: 'admin', from, to })).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('records query and integrity failures as FAILURE', async () => {
    database.listPlatformAuditEvents.mockRejectedValue(new Error('integrity mismatch'));
    await expect(service.list({ actorId: 'admin', requestId: 'req-audit-failure', from, to })).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(audit.recordPlatformAdminAction).toHaveBeenCalledWith(expect.objectContaining({
      outcome: 'FAILURE', requestId: 'req-audit-failure', targetId: 'platform-audit-events',
    }));
  });

  it('does not disclose records when readiness is unavailable', async () => {
    database.checkReady.mockResolvedValue(false);
    await expect(service.list({ actorId: 'admin', from, to })).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(database.listPlatformAuditEvents).not.toHaveBeenCalled();
  });
});
