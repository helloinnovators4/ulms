import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';

export const ACADEMIC_COURSE_RESULT_RELEASE_MIGRATION_VERSION = '202611300007';

export const COURSE_RESULT_RELEASE_EVENT_VALIDATOR: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['schemaVersion', 'releaseEventId', 'tenantId', 'courseOfferingId', 'snapshotId', 'sourceHash',
      'eventType', 'idempotencyKey', 'actorId', 'membershipId', 'reason', 'occurredAt', 'integrityHash'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      schemaVersion: { enum: [1] },
      releaseEventId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      courseOfferingId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      snapshotId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      sourceHash: { bsonType: 'string', pattern: '^[a-f0-9]{64}$' },
      eventType: { enum: ['RELEASE', 'SUPERSEDE', 'REVOKE'] },
      previousReleaseEventId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      idempotencyKey: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      actorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      membershipId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      reason: { bsonType: 'string', minLength: 5, maxLength: 2000 },
      occurredAt: { bsonType: 'date' },
      requestId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      integrityHash: { bsonType: 'string', pattern: '^[a-f0-9]{64}$' },
    },
  },
};

export const COURSE_RESULT_RELEASE_STATE_VALIDATOR: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['tenantId', 'courseOfferingId', 'status', 'latestEventId', 'snapshotId', 'sourceHash', 'version', 'updatedAt'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      courseOfferingId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      status: { enum: ['RELEASED', 'REVOKED'] },
      latestEventId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      snapshotId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      sourceHash: { bsonType: 'string', pattern: '^[a-f0-9]{64}$' },
      version: { bsonType: ['int', 'long'], minimum: 1 },
      updatedAt: { bsonType: 'date' },
    },
  },
};

async function ensureStrictCollection(db: Db, name: string, validator: Document): Promise<void> {
  const existing = await db.listCollections({ name }, { nameOnly: false }).next();
  if (!existing) {
    await db.createCollection(name, { validator, validationLevel: 'strict', validationAction: 'error' });
    return;
  }
  if (!existing.options?.validator || !isDeepStrictEqual(existing.options.validator, validator) ||
    existing.options.validationLevel !== 'strict' || existing.options.validationAction !== 'error') {
    throw new Error(`Course result release migration requires the exact strict validator for ${name}`);
  }
}

export async function applyAcademicCourseResultReleaseMigration(db: Db): Promise<void> {
  await ensureStrictCollection(db, 'tenant_course_result_release_events', COURSE_RESULT_RELEASE_EVENT_VALIDATOR);
  await ensureStrictCollection(db, 'tenant_course_result_release_state', COURSE_RESULT_RELEASE_STATE_VALIDATOR);
  await db.collection('tenant_course_result_release_events').createIndex(
    { tenantId: 1, releaseEventId: 1 }, { name: 'tenant_course_result_release_event_id_unique', unique: true },
  );
  await db.collection('tenant_course_result_release_events').createIndex(
    { tenantId: 1, courseOfferingId: 1, idempotencyKey: 1 },
    { name: 'tenant_course_result_release_idempotency_unique', unique: true },
  );
  await db.collection('tenant_course_result_release_events').createIndex(
    { tenantId: 1, courseOfferingId: 1, occurredAt: -1, releaseEventId: -1 },
    { name: 'tenant_course_result_release_history' },
  );
  await db.collection('tenant_course_result_release_state').createIndex(
    { tenantId: 1, courseOfferingId: 1 }, { name: 'tenant_course_result_release_state_unique', unique: true },
  );
}
