import type { ClientSession } from 'mongodb';
import { AdmissionsOutboxWriter } from './admissions-outbox-writer';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';

describe('AdmissionsOutboxWriter', () => {
  const session = {} as ClientSession;
  it('persists tenant-scoped outbox events and audit evidence in the same transaction', async () => {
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
    }, session)).rejects.toThrow(/verified tenant context/i);
  });
  it('rejects proxy-backed event envelopes and nested payload values before persistence', async () => {
    const insertOne = jest.fn();
    const database = { tenantCollection: jest.fn().mockReturnValue({ insertOne }) } as unknown as MongoDatabaseService;
    const tenant = { isEstablished: true, tenantId: 'tenant-1' } as TenantRequestContext;
    const audit = { append: jest.fn() } as unknown as AuditEventService;
    const writer = new AdmissionsOutboxWriter(database, tenant, audit);
    const valid = {
      eventType: 'admissions.application.submitted' as const,
      schemaVersion: 1 as const,
      aggregateType: 'admission-application',
      aggregateId: 'application-1',
      payload: { intakeId: 'intake-1' }
    };
    await expect(writer.append(new Proxy(valid, { ownKeys() { throw new Error('blocked'); } }), session))
      .rejects.toThrow(/invalid admissions outbox event/i);
    await expect(writer.append({ ...valid, payload: new Proxy({ intakeId: 'intake-1' }, {}) }, session))
      .rejects.toThrow(/invalid admissions outbox payload/i);
    await expect(writer.append({ ...valid, payload: { nested: new Proxy({ value: 1 }, {}) } }, session))
      .rejects.toThrow(/invalid admissions outbox payload/i);
    expect(insertOne).not.toHaveBeenCalled();
    expect(audit.append).not.toHaveBeenCalled();
  });

  it('rejects accessor-backed, sparse, cyclic and unsupported payload values without invoking getters', async () => {
    const insertOne = jest.fn();
    const database = { tenantCollection: jest.fn().mockReturnValue({ insertOne }) } as unknown as MongoDatabaseService;
    const tenant = { isEstablished: true, tenantId: 'tenant-1' } as TenantRequestContext;
    const audit = { append: jest.fn() } as unknown as AuditEventService;
    const writer = new AdmissionsOutboxWriter(database, tenant, audit);
    const base = {
      eventType: 'admissions.application.submitted',
      schemaVersion: 1 as const,
      aggregateType: 'admission-application',
      aggregateId: 'application-1'
    };
    let invoked = false;
    const accessor: Record<string, unknown> = {};
    Object.defineProperty(accessor, 'value', { enumerable: true, get() { invoked = true; return 'unsafe'; } });
    const sparse = new Array(2);
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    for (const payload of [accessor, { values: sparse }, cyclic, { value: Number.POSITIVE_INFINITY }, { value: new Date() }]) {
      await expect(writer.append({ ...base, payload }, session)).rejects.toThrow(/invalid admissions outbox payload/i);
    }
    await expect(writer.append({ ...base, payload: { value: 'x'.repeat(256 * 1024 + 1) } }, session))
      .rejects.toThrow(/256 KiB event limit/i);
    expect(invoked).toBe(false);
    expect(insertOne).not.toHaveBeenCalled();
  });

  it('persists an immutable JSON snapshot rather than the caller-owned payload object', async () => {
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const database = { tenantCollection: jest.fn().mockReturnValue({ insertOne }) } as unknown as MongoDatabaseService;
    const tenant = { isEstablished: true, tenantId: 'tenant-1' } as TenantRequestContext;
    const audit = { append: jest.fn().mockResolvedValue({ eventId: 'audit-1' }) } as unknown as AuditEventService;
    const writer = new AdmissionsOutboxWriter(database, tenant, audit);
    const payload = { intakeId: 'intake-1', metadata: { source: 'portal' }, tags: ['new'] };
    await writer.append({
      eventType: 'admissions.application.submitted',
      schemaVersion: 1,
      aggregateType: 'admission-application',
      aggregateId: 'application-1',
      payload
    }, session);
    const stored = insertOne.mock.calls[0][0].payload;
    expect(stored).not.toBe(payload);
    expect(stored.metadata).not.toBe(payload.metadata);
    expect(stored).toEqual(payload);
  });

  it('requires a transaction session before inserting an outbox event or audit record', async () => {
    const insertOne = jest.fn();
    const database = { tenantCollection: jest.fn().mockReturnValue({ insertOne }) } as unknown as MongoDatabaseService;
    const tenant = { isEstablished: true, tenantId: 'tenant-1' } as TenantRequestContext;
    const audit = { append: jest.fn() } as unknown as AuditEventService;
    const writer = new AdmissionsOutboxWriter(database, tenant, audit);
    await expect(writer.append({
      eventType: 'admissions.application.submitted', schemaVersion: 1,
      aggregateType: 'admission-application', aggregateId: 'application-1', payload: {}
    }, undefined as unknown as ClientSession)).rejects.toThrow(/transaction session is required/i);
    expect(insertOne).not.toHaveBeenCalled();
    expect(audit.append).not.toHaveBeenCalled();
  });

});
