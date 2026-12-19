import type { ClientSession } from 'mongodb';
import { AdmissionsOutboxWriter } from './admissions-outbox-writer';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';

describe('AdmissionsOutboxWriter', () => {
  it('persists tenant-scoped outbox events and audit evidence in the same transaction', async () => {
    const session = {} as ClientSession;
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const tenantCollection = jest.fn().mockReturnValue({ insertOne });
    const database = { tenantCollection } as unknown as MongoDatabaseService;
    const tenant = { isEstablished: true, tenantId: 'tenant-1' } as TenantRequestContext;
    const audit = { append: jest.fn().mockResolvedValue({ eventId: 'audit-1' }) } as unknown as AuditEventService;
    const writer = new AdmissionsOutboxWriter(database, tenant, audit);

    await writer.append({
      eventType: 'admissions.application.submitted',
      schemaVersion: 1,
      aggregateType: 'admission-application',
      aggregateId: 'application-1',
      payload: { intakeId: 'intake-1' }
    }, session);

    expect(tenantCollection).toHaveBeenCalledWith('tenant_outbox_events', tenant);
    expect(insertOne).toHaveBeenCalledWith(expect.objectContaining({
      tenantId: 'tenant-1',
      eventType: 'admissions.application.submitted',
      aggregateId: 'application-1',
      status: 'PENDING',
      attemptCount: 0
    }), { session });
    expect(audit.append).toHaveBeenCalledWith({
      action: 'admissions.application.submitted',
      resourceType: 'admission-application',
      resourceId: 'application-1',
      outcome: 'SUCCESS'
    }, session);
  });

  it('fails closed without verified tenant context', async () => {
    const database = { tenantCollection: jest.fn() } as unknown as MongoDatabaseService;
    const tenant = { isEstablished: false } as TenantRequestContext;
    const audit = { append: jest.fn() } as unknown as AuditEventService;
    const writer = new AdmissionsOutboxWriter(database, tenant, audit);
    await expect(writer.append({
      eventType: 'admissions.application.submitted',
      schemaVersion: 1,
      aggregateType: 'admission-application',
      aggregateId: 'application-1',
      payload: {}
    })).rejects.toThrow(/verified tenant context/i);
  });
});
