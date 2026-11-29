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

  it('rejects invalid failure codes and unbounded identifiers', async () => {
    await expect(service.recordAuthenticationFailure('TOKEN_REJECTED' as never)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordAuthenticationSuccess(' ')).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.recordAuthenticationSuccess('actor-1', 'x'.repeat(129))).rejects.toBeInstanceOf(BadRequestException);
    expect(database.appendPlatformAuditEvent).not.toHaveBeenCalled();
  });

  it('propagates persistence failures so the guard can fail closed', async () => {
    database.appendPlatformAuditEvent.mockRejectedValue(new Error('database unavailable'));
    await expect(service.recordAuthenticationSuccess('actor-1')).rejects.toThrow('database unavailable');
  });
});
