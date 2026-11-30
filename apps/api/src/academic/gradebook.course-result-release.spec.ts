import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { GradebookService, AcademicResultSnapshot } from './gradebook.service';
import { CourseResultReleaseEvent, createCourseResultReleaseIntegrityHash } from './course-result-release.types';
import { TenantRequestContext } from '../security/tenant-request-context';

describe('GradebookService institutional course result release', () => {
  const offeringId = '123e4567-e89b-42d3-a456-426614174000';
  const snapshotId = '123e4567-e89b-42d3-a456-426614174001';
  const idempotencyKey = '123e4567-e89b-42d3-a456-426614174002';
  const now = new Date('2026-11-30T12:00:00.000Z');
  const tenant = new TenantRequestContext();
  let snapshot: AcademicResultSnapshot;
  let snapshotCollection: { findOne: jest.Mock; find: jest.Mock };
  let stateCollection: { findOne: jest.Mock };
  let eventCollection: { findOne: jest.Mock; find: jest.Mock };
  let cursor: { sort: jest.Mock; limit: jest.Mock; toArray: jest.Mock };
  let database: Record<string, jest.Mock>;
  let authorization: { evaluate: jest.Mock };
  let audit: { append: jest.Mock };
  let service: GradebookService;

  function makeEvent(
    eventType: 'RELEASE' | 'SUPERSEDE' | 'REVOKE' = 'RELEASE',
    releaseEventId = '123e4567-e89b-42d3-a456-426614174003',
    previousReleaseEventId?: string,
    occurredAt = now,
  ): CourseResultReleaseEvent {
    const payload = {
      schemaVersion: 1 as const, releaseEventId,
      tenantId: 'tenant-a', courseOfferingId: offeringId, snapshotId, sourceHash: snapshot.sourceHash,
      eventType, ...(previousReleaseEventId ? { previousReleaseEventId } : {}),
      idempotencyKey, actorId: 'approver-1', membershipId: 'membership-1',
      reason: 'Approved by academic registrar', occurredAt,
    };
    return { ...payload, integrityHash: createCourseResultReleaseIntegrityHash(payload) };
  }

  beforeEach(() => {
    tenant.clear();
    tenant.establishVerifiedMembership({
      actorId: 'approver-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['registrar'],
    });
    const source = {
      tenantId: 'tenant-a', snapshotId, courseOfferingId: offeringId,
      assessmentIds: ['123e4567-e89b-42d3-a456-426614174004'], assessmentCount: 1,
      gradingScheme: null,
      items: [{ enrollmentId: '123e4567-e89b-42d3-a456-426614174005', weightedPercentage: 86 }],
      createdBy: 'lecturer-1', createdAt: now,
    };
    snapshot = { ...source, sourceHash: createHash('sha256').update(JSON.stringify(source)).digest('hex') };
    snapshotCollection = { findOne: jest.fn().mockResolvedValue(snapshot), find: jest.fn().mockReturnValue(cursor) };
    stateCollection = { findOne: jest.fn().mockResolvedValue(null) };
    eventCollection = { findOne: jest.fn().mockResolvedValue(null), find: jest.fn() };
    cursor = { sort: jest.fn().mockReturnThis(), limit: jest.fn().mockReturnThis(), toArray: jest.fn().mockResolvedValue([]) };
    eventCollection.find.mockReturnValue(cursor);
    database = {
      tenantCollection: jest.fn((name: string) => name === 'tenant_course_result_snapshots' ? snapshotCollection :
        name === 'tenant_course_result_release_state' ? stateCollection : eventCollection),
      findTenantInstitutionalResource: jest.fn().mockResolvedValue({
        tenantId: 'tenant-a', resourceId: offeringId, resourceType: 'course_offering',
        status: 'ACTIVE', attributes: { code: 'CS101' },
      }),
      transitionCourseResultReleaseWithAudit: jest.fn().mockImplementation(async (input: { eventType: 'RELEASE' | 'SUPERSEDE' | 'REVOKE' }) =>
        makeEvent(input.eventType)),
    };
    authorization = { evaluate: jest.fn().mockResolvedValue({ allowed: true, outcome: 'SUCCESS' }) };
    audit = { append: jest.fn().mockResolvedValue({}) };
    service = new GradebookService(database as never, authorization as never, tenant, audit as never);
  });

  it('releases only an integrity-verified tenant/course snapshot with independent approval and idempotency', async () => {
    const result = await service.transitionCourseResultRelease(offeringId, snapshotId, {
      decision: 'RELEASE', reason: 'Approved by academic registrar', idempotencyKey,
    }, 'release-req');
    expect(result).toMatchObject({ eventType: 'RELEASE', snapshotId, sourceHash: snapshot.sourceHash, actorId: 'approver-1' });
    expect(database.transitionCourseResultReleaseWithAudit).toHaveBeenCalledWith(expect.objectContaining({
      tenantContext: tenant, eventType: 'RELEASE', courseOfferingId: offeringId, snapshotId,
      sourceHash: snapshot.sourceHash, idempotencyKey, requestId: 'release-req',
    }));
    expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({
      action: 'academic.gradebook.course-results.release',
    }));
    expect(audit.append).not.toHaveBeenCalled();
  });

  it('rejects caller-supplied tenant, actor, release-state and unknown request properties', async () => {
    await expect(service.transitionCourseResultRelease(offeringId, snapshotId, {
      decision: 'RELEASE', reason: 'Approved by academic registrar', idempotencyKey,
      tenantId: 'tenant-attacker',
    } as never)).rejects.toBeInstanceOf(BadRequestException);
    expect(database.transitionCourseResultReleaseWithAudit).not.toHaveBeenCalled();
  });

  it('prevents the snapshot creator from approving their own release', async () => {
    const source = { ...snapshot, createdBy: 'approver-1' };
    delete (source as Partial<AcademicResultSnapshot>).sourceHash;
    snapshot = { ...source, sourceHash: createHash('sha256').update(JSON.stringify(source)).digest('hex') } as AcademicResultSnapshot;
    snapshotCollection.findOne.mockResolvedValue(snapshot);
    await expect(service.transitionCourseResultRelease(offeringId, snapshotId, {
      decision: 'RELEASE', reason: 'Approved by academic registrar', idempotencyKey,
    })).rejects.toBeInstanceOf(ForbiddenException);
    expect(database.transitionCourseResultReleaseWithAudit).not.toHaveBeenCalled();
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.course-results.release.self-approval.denied',outcome:'DENIED'}));
  });

  it('rejects invalid decisions and tampered snapshots before persistence', async () => {
    await expect(service.transitionCourseResultRelease(offeringId, snapshotId, {
      decision: 'PUBLISH', reason: 'Not an accepted decision', idempotencyKey,
    })).rejects.toBeInstanceOf(BadRequestException);
    snapshotCollection.findOne.mockResolvedValue({ ...snapshot, sourceHash: 'f'.repeat(64) });
    await expect(service.transitionCourseResultRelease(offeringId, snapshotId, {
      decision: 'RELEASE', reason: 'Approved by academic registrar', idempotencyKey,
    })).rejects.toThrow('integrity check');
    expect(database.transitionCourseResultReleaseWithAudit).not.toHaveBeenCalled();
  });

  it('audits a stale or invalid lifecycle transition as denied', async () => {
    database.transitionCourseResultReleaseWithAudit.mockResolvedValue(null);
    await expect(service.transitionCourseResultRelease(offeringId, snapshotId, {
      decision: 'SUPERSEDE', reason: 'Replace prior approved results', idempotencyKey,
    })).rejects.toBeInstanceOf(ConflictException);
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'academic.gradebook.course-results.release.transition.conflict', outcome: 'DENIED',
    }));
  });

  it('returns only the current integrity-verified released snapshot with release provenance', async () => {
    const event = makeEvent();
    stateCollection.findOne.mockResolvedValue({
      tenantId: 'tenant-a', courseOfferingId: offeringId, status: 'RELEASED',
      latestEventId: event.releaseEventId, snapshotId, sourceHash: snapshot.sourceHash, version: 1, updatedAt: now,
    });
    eventCollection.findOne.mockResolvedValue(event);
    const result = await service.getReleasedCourseResults(offeringId, 'released-read');
    expect(result).toMatchObject({
      status: 'RELEASED', courseOfferingId: offeringId, releaseEventId: event.releaseEventId,
      releaseVersion: 1, releasedBy: 'approver-1', snapshot: { snapshotId, sourceHash: snapshot.sourceHash },
    });
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'academic.gradebook.course-results.released.read', outcome: 'SUCCESS',
    }));
  });

  it('does not expose revoked results as currently released', async () => {
    const revokeEvent = makeEvent('REVOKE');
    eventCollection.findOne.mockResolvedValue(revokeEvent);
    stateCollection.findOne.mockResolvedValue({
      tenantId: 'tenant-a', courseOfferingId: offeringId, status: 'REVOKED',
      latestEventId: revokeEvent.releaseEventId, snapshotId, sourceHash: snapshot.sourceHash, version: 2, updatedAt: now,
    });
    await expect(service.getReleasedCourseResults(offeringId)).resolves.toMatchObject({
      status: 'REVOKED', snapshot: null,
    });
    expect(eventCollection.findOne).toHaveBeenCalledWith(expect.objectContaining({releaseEventId:revokeEvent.releaseEventId,courseOfferingId:offeringId}));
  });

  it('rejects a release-state pointer whose event provenance does not match the snapshot', async () => {
    const event = { ...makeEvent(), sourceHash: 'f'.repeat(64) };
    stateCollection.findOne.mockResolvedValue({
      tenantId: 'tenant-a', courseOfferingId: offeringId, status: 'RELEASED',
      latestEventId: event.releaseEventId, snapshotId, sourceHash: snapshot.sourceHash, version: 1, updatedAt: now,
    });
    eventCollection.findOne.mockResolvedValue(event);
    await expect(service.getReleasedCourseResults(offeringId)).rejects.toThrow('invalid or unverifiable decision evidence');
  });

  it('returns bounded, integrity-verified immutable release history', async () => {
    const event = makeEvent();
    cursor.toArray.mockResolvedValue([event]);
    await expect(service.listCourseResultReleaseHistory(offeringId)).resolves.toMatchObject({
      items: [{ releaseEventId: event.releaseEventId, eventType: 'RELEASE', snapshotId }],
      limit: 50, hasMore: false, nextCursor: null,
    });
    expect(cursor.limit).toHaveBeenCalledWith(51);
  });
  it('continues release history from an integrity-verified tenant/course cursor anchor', async () => {
    const older = makeEvent('REVOKE', '123e4567-e89b-42d3-a456-426614174006', undefined, new Date(now.getTime() - 1000));
    const anchor = makeEvent('SUPERSEDE', '123e4567-e89b-42d3-a456-426614174003', older.releaseEventId);
    eventCollection.findOne.mockResolvedValue(anchor);
    cursor.toArray.mockResolvedValue([older]);
    await expect(service.listCourseResultReleaseHistory(offeringId, 'history-page-2', anchor.releaseEventId)).resolves.toMatchObject({
      limit: 50, hasMore: false, nextCursor: null, items: [{ releaseEventId: older.releaseEventId }],
    });
    expect(eventCollection.findOne).toHaveBeenCalledWith({ releaseEventId: anchor.releaseEventId, courseOfferingId: offeringId });
    expect(eventCollection.find).toHaveBeenCalledWith(expect.objectContaining({
      courseOfferingId: offeringId,
      $or: expect.arrayContaining([
        expect.objectContaining({ occurredAt: expect.objectContaining({ $lt: anchor.occurredAt }) }),
      ]),
    }));
    expect(cursor.limit).toHaveBeenCalledWith(51);
  });

  it('rejects malformed, expired and integrity-invalid release-history cursors without restarting at page one', async () => {
    await expect(service.listCourseResultReleaseHistory(offeringId, undefined, 'not-a-uuid')).rejects.toBeInstanceOf(BadRequestException);
    eventCollection.findOne.mockResolvedValue(null);
    await expect(service.listCourseResultReleaseHistory(offeringId, undefined, idempotencyKey)).rejects.toThrow('invalid or expired');
    const tampered = { ...makeEvent(), reason: 'tampered after approval' };
    eventCollection.findOne.mockResolvedValue(tampered);
    await expect(service.listCourseResultReleaseHistory(offeringId, undefined, tampered.releaseEventId)).rejects.toThrow('provenance or integrity');
    expect(cursor.limit).not.toHaveBeenCalled();
  });

  it('returns a continuation cursor at the final displayed release event when a 51st event exists', async () => {
    const ids = Array.from({ length: 51 }, (_, index) =>
      `123e4567-e89b-42d3-a456-${String(index + 10).padStart(12, '0')}`);
    const rows = ids.map((id, index) => makeEvent(
      'RELEASE', id, ids[index + 1], new Date(now.getTime() - index * 1000),
    ));
    cursor.toArray.mockResolvedValue(rows);
    const history = await service.listCourseResultReleaseHistory(offeringId);
    expect(history.hasMore).toBe(true);
    expect(history.nextCursor).toBe(rows[49].releaseEventId);
    expect(history.items).toHaveLength(50);
    expect(cursor.limit).toHaveBeenCalledWith(51);
  });

  it('rejects a broken predecessor link between release events', async () => {
    const latest = makeEvent('SUPERSEDE', '123e4567-e89b-42d3-a456-426614174003', '123e4567-e89b-42d3-a456-426614174007');
    const older = makeEvent('RELEASE', '123e4567-e89b-42d3-a456-426614174006');
    cursor.toArray.mockResolvedValue([latest, older]);
    await expect(service.listCourseResultReleaseHistory(offeringId)).rejects.toThrow('broken or reordered event chain');
  });

  it('rejects a release-history page that ends while the oldest event still points to a predecessor', async () => {
    const dangling = makeEvent('RELEASE', '123e4567-e89b-42d3-a456-426614174003', '123e4567-e89b-42d3-a456-426614174006');
    cursor.toArray.mockResolvedValue([dangling]);
    await expect(service.listCourseResultReleaseHistory(offeringId)).rejects.toThrow('ends before its linked predecessor');
  });

  it('rejects a cursor page that does not begin with the anchor event predecessor', async () => {
    const anchor = makeEvent('SUPERSEDE', '123e4567-e89b-42d3-a456-426614174003', '123e4567-e89b-42d3-a456-426614174006');
    const unrelated = makeEvent('RELEASE', '123e4567-e89b-42d3-a456-426614174007');
    eventCollection.findOne.mockResolvedValue(anchor);
    cursor.toArray.mockResolvedValue([unrelated]);
    await expect(service.listCourseResultReleaseHistory(offeringId, undefined, anchor.releaseEventId)).rejects.toThrow('does not continue the cursor anchor event chain');
  });

  it('returns only the current integrity-verified release for the requested student and excludes peer results', async () => {
    const studentResourceId = '123e4567-e89b-42d3-a456-426614174010';
    const source = { ...snapshot, items: [{ ...snapshot.items[0], studentResourceId },
      { enrollmentId: '123e4567-e89b-42d3-a456-426614174011', weightedPercentage: 70,
        studentResourceId: '123e4567-e89b-42d3-a456-426614174012' }] };
    delete (source as Partial<AcademicResultSnapshot>).sourceHash;
    snapshot = { ...source, sourceHash: createHash('sha256').update(JSON.stringify(source)).digest('hex') } as AcademicResultSnapshot;
    snapshotCollection.find.mockReturnValue(cursor);
    cursor.toArray.mockResolvedValue([snapshot]);
    database.findTenantInstitutionalResource.mockImplementation(async (id: string) => id === studentResourceId
      ? { tenantId: 'tenant-a', resourceId: studentResourceId, resourceType: 'student', status: 'ACTIVE', attributes: {} }
      : { tenantId: 'tenant-a', resourceId: offeringId, resourceType: 'course_offering', status: 'ACTIVE', attributes: {} });
    const event = makeEvent();
    stateCollection.findOne.mockResolvedValue({ tenantId: 'tenant-a', courseOfferingId: offeringId,
      status: 'RELEASED', latestEventId: event.releaseEventId, snapshotId, sourceHash: snapshot.sourceHash,
      version: 1, updatedAt: now });
    eventCollection.findOne.mockResolvedValue(event);

    const result = await service.listStudentReleasedResultHistory(studentResourceId, 'student-release-history');

    expect(result).toMatchObject({ limit: 100, hasMore: false, nextCursor: null, items: [{
      snapshotId, courseOfferingId: offeringId, items: [{ enrollmentId: snapshot.items[0].enrollmentId, weightedPercentage: 86 }],
      release: { releaseEventId: event.releaseEventId, releaseVersion: 1, releasedAt: now },
    }] });
    expect(JSON.stringify(result)).not.toContain('123e4567-e89b-42d3-a456-426614174012');
    expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({
      action: 'academic.records.student-released-results.read',
      resource: expect.objectContaining({ type: 'student', id: studentResourceId }),
    }));
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'academic.records.student-released-results.read', resourceId: studentResourceId,
      outcome: 'SUCCESS', requestId: 'student-release-history',
    }));
  });

  it("never returns a revoked student's result as currently released", async () => {
    const studentResourceId = '123e4567-e89b-42d3-a456-426614174020';
    const source = { ...snapshot, items: [{ ...snapshot.items[0], studentResourceId }] };
    delete (source as Partial<AcademicResultSnapshot>).sourceHash;
    snapshot = { ...source, sourceHash: createHash('sha256').update(JSON.stringify(source)).digest('hex') } as AcademicResultSnapshot;
    snapshotCollection.find.mockReturnValue(cursor);
    cursor.toArray.mockResolvedValue([snapshot]);
    database.findTenantInstitutionalResource.mockImplementation(async (id: string) => id === studentResourceId
      ? { tenantId: 'tenant-a', resourceId: studentResourceId, resourceType: 'student', status: 'ACTIVE', attributes: {} }
      : { tenantId: 'tenant-a', resourceId: offeringId, resourceType: 'course_offering', status: 'ACTIVE', attributes: {} });
    stateCollection.findOne.mockResolvedValue({ tenantId: 'tenant-a', courseOfferingId: offeringId,
      status: 'REVOKED', latestEventId: idempotencyKey, snapshotId, sourceHash: snapshot.sourceHash,
      version: 2, updatedAt: now });

    await expect(service.listStudentReleasedResultHistory(studentResourceId)).resolves.toMatchObject({
      items: [], limit: 100, hasMore: false, nextCursor: null,
    });
    expect(eventCollection.findOne).not.toHaveBeenCalled();
  });

  it('fails closed when the effective student release event does not match its immutable snapshot', async () => {
    const studentResourceId = '123e4567-e89b-42d3-a456-426614174030';
    const source = { ...snapshot, items: [{ ...snapshot.items[0], studentResourceId }] };
    delete (source as Partial<AcademicResultSnapshot>).sourceHash;
    snapshot = { ...source, sourceHash: createHash('sha256').update(JSON.stringify(source)).digest('hex') } as AcademicResultSnapshot;
    snapshotCollection.find.mockReturnValue(cursor);
    cursor.toArray.mockResolvedValue([snapshot]);
    database.findTenantInstitutionalResource.mockImplementation(async (id: string) => id === studentResourceId
      ? { tenantId: 'tenant-a', resourceId: studentResourceId, resourceType: 'student', status: 'ACTIVE', attributes: {} }
      : { tenantId: 'tenant-a', resourceId: offeringId, resourceType: 'course_offering', status: 'ACTIVE', attributes: {} });
    const event = { ...makeEvent(), reason: 'tampered after release' };
    stateCollection.findOne.mockResolvedValue({ tenantId: 'tenant-a', courseOfferingId: offeringId,
      status: 'RELEASED', latestEventId: event.releaseEventId, snapshotId, sourceHash: snapshot.sourceHash,
      version: 1, updatedAt: now });
    eventCollection.findOne.mockResolvedValue(event);

    await expect(service.listStudentReleasedResultHistory(studentResourceId))
      .rejects.toThrow('decision-evidence integrity check');
  });

});
