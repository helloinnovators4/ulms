import { Db, MongoClient } from 'mongodb';
import { MongoDatabaseService } from './mongo-database.service';
import { PlatformAdminOperation, PlatformAuditEvent } from '../security/platform-audit-event.types';
import { createPlatformAuditIntegrityHash } from '../security/platform-audit-event-integrity';
import { ULMS_DEMO_FIXTURE_RECORDS } from '../testing/demo-data-fixtures';

describe('MongoDB demo-data transactional persistence', () => {
  const datasetId = '123e4567-e89b-42d3-a456-426614174000';
  const now = new Date('2026-11-29T10:00:00.000Z');
  const event = (operation: PlatformAdminOperation): PlatformAuditEvent => {
    const payload = {
      schemaVersion: 1 as const, eventId: '123e4567-e89b-42d3-a456-426614174001',
      occurredAt: now, action: 'platform.admin_action' as const, outcome: 'SUCCESS' as const,
      actorId: 'platform-admin-1', operation, targetType: 'demo_dataset' as const, targetId: datasetId,
    };
    return { ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) } as PlatformAuditEvent;
  };
  const setup = () => {
    const session = { withTransaction: jest.fn(async (work: () => Promise<void>) => work()), endSession: jest.fn() };
    const insertOne = jest.fn().mockResolvedValue({ acknowledged: true });
    const updateOne = jest.fn().mockResolvedValue({ modifiedCount: 1 });
    const deleteOne = jest.fn().mockResolvedValue({ deletedCount: 1 });
    const collection = jest.fn((name: string) => name === 'platform_demo_datasets'
      ? { insertOne, updateOne, deleteOne }
      : { insertOne });
    const database = new MongoDatabaseService();
    (database as unknown as { client: MongoClient }).client = { startSession: jest.fn(() => session) } as unknown as MongoClient;
    (database as unknown as { database: Db }).database = { collection } as unknown as Db;
    return { database, session, insertOne, updateOne, deleteOne, collection };
  };

  it('creates the demo fixture dataset and success audit record in one transaction', async () => {
    const state = setup();
    await state.database.createDemoDataDatasetWithAudit({
      dataset: {
        datasetId, name: 'Autonomous fixtures', description: 'Synthetic fixtures only', environment: 'TEST',
        records: [...ULMS_DEMO_FIXTURE_RECORDS], enabled: false, hidden: true,
        createdBy: 'platform-admin-1', createdAt: now, updatedAt: now,
      },
      event: event('platform.demo_data.create'),
    });
    expect(state.session.withTransaction).toHaveBeenCalledTimes(1);
    expect(state.insertOne).toHaveBeenCalledTimes(2);
    expect(state.session.endSession).toHaveBeenCalledTimes(1);
  });

  it('rejects sensitive fixture attribute keys at the database persistence boundary', async () => {
    const state = setup();
    await expect(state.database.createDemoDataDatasetWithAudit({
      dataset: {
        datasetId, name: 'Autonomous fixtures', description: 'Synthetic fixtures only', environment: 'TEST',
        records: [{ ...ULMS_DEMO_FIXTURE_RECORDS[0], attributes: {
          ...ULMS_DEMO_FIXTURE_RECORDS[0].attributes, dateOfBirth: '2000-01-01',
        } }], enabled: false, hidden: true, createdBy: 'platform-admin-1', createdAt: now, updatedAt: now,
      },
      event: event('platform.demo_data.create'),
    })).rejects.toThrow('Demo dataset creation violates the isolated fixture persistence contract');
    expect(state.session.withTransaction).not.toHaveBeenCalled();
    expect(state.insertOne).not.toHaveBeenCalled();
  });

  it('rejects case-variant email keys containing non-synthetic addresses at persistence', async () => {
    const state = setup();
    await expect(state.database.createDemoDataDatasetWithAudit({
      dataset: {
        datasetId, name: 'Autonomous fixtures', description: 'Synthetic fixtures only', environment: 'TEST',
        records: [{ ...ULMS_DEMO_FIXTURE_RECORDS[0], attributes: {
          ...ULMS_DEMO_FIXTURE_RECORDS[0].attributes, EMAIL: 'person@example.com',
        } }], enabled: false, hidden: true, createdBy: 'platform-admin-1', createdAt: now, updatedAt: now,
      },
      event: event('platform.demo_data.create'),
    })).rejects.toThrow('Demo dataset creation violates the isolated fixture persistence contract');
    expect(state.session.withTransaction).not.toHaveBeenCalled();
    expect(state.insertOne).not.toHaveBeenCalled();
  });

  it('commits a visibility or availability change with its matching audit record', async () => {
    const state = setup();
    await expect(state.database.updateDemoDataDatasetWithAudit({
      datasetId, actorId: 'platform-admin-1', now, patch: { enabled: true },
      event: event('platform.demo_data.enable'),
    })).resolves.toBe(true);
    expect(state.updateOne).toHaveBeenCalledWith(
      { datasetId }, { $set: { enabled: true, updatedAt: now } }, { session: expect.any(Object) },
    );
    expect(state.insertOne).toHaveBeenCalledTimes(1);
  });

  it('does not write a success event when the dataset state did not change', async () => {
    const state = setup();
    state.updateOne.mockResolvedValue({ modifiedCount: 0 });
    await expect(state.database.updateDemoDataDatasetWithAudit({
      datasetId, actorId: 'platform-admin-1', now, patch: { hidden: false },
      event: event('platform.demo_data.unhide'),
    })).resolves.toBe(false);
    expect(state.insertOne).not.toHaveBeenCalled();
  });

  it('only permanently removes disabled and hidden datasets, with the deletion and audit coupled', async () => {
    const state = setup();
    await expect(state.database.removeDemoDataDatasetWithAudit({
      datasetId, actorId: 'platform-admin-1', now, event: event('platform.demo_data.remove'),
    })).resolves.toBe(true);
    expect(state.deleteOne).toHaveBeenCalledWith({ datasetId, enabled: false, hidden: true }, { session: expect.any(Object) });
    expect(state.insertOne).toHaveBeenCalledTimes(1);
  });

  it('does not remove an enabled or visible dataset', async () => {
    const state = setup();
    state.deleteOne.mockResolvedValue({ deletedCount: 0 });
    await expect(state.database.removeDemoDataDatasetWithAudit({
      datasetId, actorId: 'platform-admin-1', now, event: event('platform.demo_data.remove'),
    })).resolves.toBe(false);
    expect(state.deleteOne).toHaveBeenCalledWith({ datasetId, enabled: false, hidden: true }, { session: expect.any(Object) });
    expect(state.insertOne).not.toHaveBeenCalled();
  });

  it('rejects demo mutation events from the generic non-transactional audit append path', async () => {
    const state = setup();
    await expect(state.database.appendPlatformAuditEvent(event('platform.demo_data.enable'))).rejects.toThrow(
      'Platform audit event violates the platform evidence contract',
    );
    expect(state.insertOne).not.toHaveBeenCalled();
  });

  it('refuses all demo dataset persistence in production', async () => {
    const state = setup();
    const old = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      await expect(state.database.updateDemoDataDatasetWithAudit({
        datasetId, actorId: 'platform-admin-1', now, patch: { enabled: true },
        event: event('platform.demo_data.enable'),
      })).resolves.toBe(false);
      expect(state.session.withTransaction).not.toHaveBeenCalled();
    } finally {
      if (old === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = old;
    }
  });
});
