import { Db, MongoClient } from 'mongodb';
import { MongoDatabaseService } from './mongo-database.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { CourseResultReleaseEvent, verifyCourseResultReleaseIntegrity } from '../academic/course-result-release.types';

describe('MongoDatabaseService course result release transaction', () => {
  const tenant = new TenantRequestContext();
  const courseOfferingId = '123e4567-e89b-42d3-a456-426614174000';
  const snapshotId = '123e4567-e89b-42d3-a456-426614174001';
  const idempotencyKey = '123e4567-e89b-42d3-a456-426614174002';
  const sourceHash = 'a'.repeat(64);
  let service: MongoDatabaseService;
  let eventCollection: { findOne: jest.Mock; insertOne: jest.Mock };
  let stateCollection: { findOne: jest.Mock; insertOne: jest.Mock; updateOne: jest.Mock };
  let auditCollection: { insertOne: jest.Mock };
  let session: { withTransaction: jest.Mock; endSession: jest.Mock };

  beforeEach(() => {
    tenant.clear();
    tenant.establishVerifiedMembership({
      actorId: 'approver-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['registrar'],
    });
    eventCollection = { findOne: jest.fn().mockResolvedValue(null), insertOne: jest.fn().mockResolvedValue({ acknowledged: true }) };
    stateCollection = {
      findOne: jest.fn().mockResolvedValue(null),
      insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
      updateOne: jest.fn().mockResolvedValue({ matchedCount: 1, modifiedCount: 1 }),
    };
    auditCollection = { insertOne: jest.fn().mockResolvedValue({ acknowledged: true }) };
    const database = {
      collection: jest.fn((name: string) => name === 'tenant_course_result_release_events'
        ? eventCollection : name === 'tenant_course_result_release_state' ? stateCollection : auditCollection),
    };
    session = {
      withTransaction: jest.fn(async (operation: () => Promise<void>) => operation()),
      endSession: jest.fn().mockResolvedValue(undefined),
    };
    const client = { startSession: jest.fn(() => session) };
    service = new MongoDatabaseService();
    Object.assign(service as unknown as { database: Db; client: MongoClient }, {
      database: database as unknown as Db, client: client as unknown as MongoClient,
    });
  });

  it('commits release state, immutable event and integrity-protected audit evidence in one transaction', async () => {
    const event = await service.transitionCourseResultReleaseWithAudit({
      tenantContext: tenant, eventType: 'RELEASE', courseOfferingId, snapshotId, sourceHash,
      idempotencyKey, reason: 'Approved by academic registrar', occurredAt: new Date('2026-11-30T12:00:00.000Z'),
      requestId: 'release-request-1',
    });
    expect(event).toMatchObject({
      tenantId: 'tenant-a', courseOfferingId, snapshotId, sourceHash, eventType: 'RELEASE',
      actorId: 'approver-1', membershipId: 'membership-1', idempotencyKey,
    });
    expect(verifyCourseResultReleaseIntegrity(event as CourseResultReleaseEvent)).toBe(true);
    expect(session.withTransaction).toHaveBeenCalledTimes(1);
    expect(stateCollection.insertOne).toHaveBeenCalledWith(expect.objectContaining({
      tenantId: 'tenant-a', courseOfferingId, status: 'RELEASED', latestEventId: event?.releaseEventId, version: 1,
    }), { session });
    expect(eventCollection.insertOne).toHaveBeenCalledWith(event, { session });
    expect(auditCollection.insertOne).toHaveBeenCalledWith(expect.objectContaining({
      tenantId: 'tenant-a', actorId: 'approver-1', action: 'academic.gradebook.course-results.release',
      resourceId: event?.releaseEventId, outcome: 'SUCCESS',
    }), { session });
    expect(session.endSession).toHaveBeenCalled();
  });

  it('rejects a second initial release while a result is already effective', async () => {
    stateCollection.findOne.mockResolvedValue({
      tenantId: 'tenant-a', courseOfferingId, status: 'RELEASED', latestEventId: idempotencyKey,
      snapshotId, sourceHash, version: 1, updatedAt: new Date(),
    });
    await expect(service.transitionCourseResultReleaseWithAudit({
      tenantContext: tenant, eventType: 'RELEASE', courseOfferingId,
      snapshotId: '123e4567-e89b-42d3-a456-426614174003', sourceHash,
      idempotencyKey: '123e4567-e89b-42d3-a456-426614174004',
      reason: 'Second initial release attempt', occurredAt: new Date(),
    })).resolves.toBeNull();
    expect(eventCollection.insertOne).not.toHaveBeenCalled();
    expect(auditCollection.insertOne).not.toHaveBeenCalled();
  });

  it('supersedes the current release by atomically advancing the release pointer and linking prior evidence', async () => {
    const previousEventId = '123e4567-e89b-42d3-a456-426614174006';
    const previousAt = new Date('2026-11-30T12:00:00.000Z');
    stateCollection.findOne.mockResolvedValue({
      tenantId: 'tenant-a', courseOfferingId, status: 'RELEASED', latestEventId: previousEventId,
      snapshotId, sourceHash, version: 3, updatedAt: previousAt,
    });
    const nextSnapshotId = '123e4567-e89b-42d3-a456-426614174007';
    const event = await service.transitionCourseResultReleaseWithAudit({
      tenantContext: tenant, eventType: 'SUPERSEDE', courseOfferingId, snapshotId: nextSnapshotId,
      sourceHash, idempotencyKey, reason: 'Corrected results approved', occurredAt: new Date('2026-11-30T11:00:00.000Z'),
    });
    expect(event).toMatchObject({ eventType: 'SUPERSEDE', previousReleaseEventId: previousEventId });
    expect(event?.occurredAt).toEqual(new Date(previousAt.getTime() + 1));
    expect(stateCollection.updateOne).toHaveBeenCalledWith(
      { tenantId: 'tenant-a', courseOfferingId, version: 3, latestEventId: previousEventId },
      { $set: expect.objectContaining({ status: 'RELEASED', snapshotId: nextSnapshotId, version: 4 }) },
      { session },
    );
    expect(auditCollection.insertOne).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'academic.gradebook.course-results.supersede' }), { session },
    );
  });

  it('revokes only the currently effective snapshot and preserves the release lineage', async () => {
    const previousEventId = '123e4567-e89b-42d3-a456-426614174008';
    stateCollection.findOne.mockResolvedValue({
      tenantId: 'tenant-a', courseOfferingId, status: 'RELEASED', latestEventId: previousEventId,
      snapshotId, sourceHash, version: 2, updatedAt: new Date(),
    });
    const event = await service.transitionCourseResultReleaseWithAudit({
      tenantContext: tenant, eventType: 'REVOKE', courseOfferingId, snapshotId,
      sourceHash, idempotencyKey, reason: 'Release withdrawn after review', occurredAt: new Date(),
    });
    expect(event).toMatchObject({ eventType: 'REVOKE', previousReleaseEventId: previousEventId });
    expect(stateCollection.updateOne).toHaveBeenCalledWith(
      { tenantId: 'tenant-a', courseOfferingId, version: 2, latestEventId: previousEventId },
      { $set: expect.objectContaining({ status: 'REVOKED', snapshotId, version: 3 }) },
      { session },
    );
  });

  it('returns an exact idempotent retry without duplicating event, state or audit writes', async () => {
    const existing = {
      schemaVersion: 1, releaseEventId: '123e4567-e89b-42d3-a456-426614174005',
      tenantId: 'tenant-a', courseOfferingId, snapshotId, sourceHash, eventType: 'RELEASE',
      idempotencyKey, actorId: 'approver-1', membershipId: 'membership-1',
      reason: 'Approved by academic registrar', occurredAt: new Date(), integrityHash: 'b'.repeat(64),
    } as CourseResultReleaseEvent;
    eventCollection.findOne.mockResolvedValue(existing);
    await expect(service.transitionCourseResultReleaseWithAudit({
      tenantContext: tenant, eventType: 'RELEASE', courseOfferingId, snapshotId, sourceHash,
      idempotencyKey, reason: ' Approved by academic registrar ', occurredAt: new Date(),
    })).resolves.toBe(existing);
    expect(stateCollection.insertOne).not.toHaveBeenCalled();
    expect(eventCollection.insertOne).not.toHaveBeenCalled();
    expect(auditCollection.insertOne).not.toHaveBeenCalled();
  });

  it('rejects reuse of an idempotency key with different decision content', async () => {
    eventCollection.findOne.mockResolvedValue({
      eventType: 'RELEASE', snapshotId, sourceHash, actorId: 'approver-1',
      membershipId: 'membership-1', reason: 'Different decision',
    });
    await expect(service.transitionCourseResultReleaseWithAudit({
      tenantContext: tenant, eventType: 'RELEASE', courseOfferingId, snapshotId, sourceHash,
      idempotencyKey, reason: 'Approved by academic registrar', occurredAt: new Date(),
    })).rejects.toThrow('IDEMPOTENCY_CONFLICT');
    expect(eventCollection.insertOne).not.toHaveBeenCalled();
  });
  it('rejects a release state with an invalid timestamp before creating a linked event', async () => {
    stateCollection.findOne.mockResolvedValue({
      tenantId: 'tenant-a', courseOfferingId, status: 'RELEASED', latestEventId: '123e4567-e89b-42d3-a456-426614174006',
      snapshotId, sourceHash, version: 1, updatedAt: 'not-a-date',
    });
    await expect(service.transitionCourseResultReleaseWithAudit({
      tenantContext: tenant, eventType: 'SUPERSEDE', courseOfferingId,
      snapshotId: '123e4567-e89b-42d3-a456-426614174007', sourceHash,
      idempotencyKey: '123e4567-e89b-42d3-a456-426614174009',
      reason: 'Corrected results approved', occurredAt: new Date(),
    })).rejects.toThrow('STATE_TIMESTAMP_INVALID');
    expect(eventCollection.insertOne).not.toHaveBeenCalled();
    expect(stateCollection.updateOne).not.toHaveBeenCalled();
  });

});
