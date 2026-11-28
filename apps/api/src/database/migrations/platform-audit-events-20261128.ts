import { Db, MongoServerError } from 'mongodb';

export const PLATFORM_AUDIT_MIGRATION_VERSION = '202611280003';
export const PLATFORM_AUDIT_COLLECTION = 'platform_audit_events';

const validator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['schemaVersion', 'eventId', 'occurredAt', 'action', 'outcome', 'integrityHash'],
    properties: {
      _id: { bsonType: 'objectId' },
      schemaVersion: { bsonType: 'int', enum: [1] },
      eventId: { bsonType: 'string', minLength: 36, maxLength: 36 },
      occurredAt: { bsonType: 'date' },
      action: { enum: ['authentication.succeeded', 'authentication.failed', 'tenant.membership_selection.failed'] },
      outcome: { enum: ['SUCCESS', 'FAILURE'] },
      actorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      reasonCode: { enum: [
        'MISSING_BEARER_TOKEN', 'MALFORMED_AUTHORIZATION_HEADER', 'INVALID_OR_EXPIRED_TOKEN',
        'MISSING_TENANT_SELECTOR', 'MALFORMED_TENANT_SELECTOR',
        'MEMBERSHIP_NOT_AVAILABLE', 'MEMBERSHIP_LOOKUP_UNAVAILABLE',
      ] },
      requestId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      integrityHash: { bsonType: 'string', pattern: '^[a-f0-9]{64}$' },
    },
    oneOf: [
      {
        required: ['action', 'outcome', 'actorId'],
        properties: {
          action: { enum: ['authentication.succeeded'] },
          outcome: { enum: ['SUCCESS'] },
        },
        not: { required: ['reasonCode'] },
      },
      {
        required: ['action', 'outcome', 'reasonCode'],
        properties: {
          action: { enum: ['authentication.failed'] },
          outcome: { enum: ['FAILURE'] },
          reasonCode: { enum: [
            'MISSING_BEARER_TOKEN', 'MALFORMED_AUTHORIZATION_HEADER', 'INVALID_OR_EXPIRED_TOKEN',
          ] },
        },
        not: { required: ['actorId'] },
      },
      {
        required: ['action', 'outcome', 'actorId', 'reasonCode'],
        properties: {
          action: { enum: ['tenant.membership_selection.failed'] },
          outcome: { enum: ['FAILURE'] },
          reasonCode: { enum: [
            'MISSING_TENANT_SELECTOR', 'MALFORMED_TENANT_SELECTOR',
            'MEMBERSHIP_NOT_AVAILABLE', 'MEMBERSHIP_LOOKUP_UNAVAILABLE',
          ] },
        },
      },
    ],
    additionalProperties: false,
  },
};

export async function applyPlatformAuditSchemaMigration(db: Db): Promise<void> {
  const exists = await db.listCollections({ name: PLATFORM_AUDIT_COLLECTION }, { nameOnly: true }).hasNext();
  if (!exists) {
    try {
      await db.createCollection(PLATFORM_AUDIT_COLLECTION, {
        validator, validationLevel: 'strict', validationAction: 'error',
      });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
    }
  }

  const events = db.collection(PLATFORM_AUDIT_COLLECTION);
  const invalid = await events.findOne({ $nor: [{ $jsonSchema: validator.$jsonSchema }] });
  if (invalid) throw new Error('Platform audit migration blocked: existing records violate the required platform audit schema');
  const duplicates = await events.aggregate([
    { $group: { _id: '$eventId', count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } }, { $limit: 1 },
  ]).toArray();
  if (duplicates.length) throw new Error('Platform audit migration blocked: duplicate event identifiers detected');

  await db.command({ collMod: PLATFORM_AUDIT_COLLECTION, validator, validationLevel: 'strict', validationAction: 'error' });
  await events.createIndex({ eventId: 1 }, { name: 'platform_audit_event_id_unique', unique: true });
  await events.createIndex({ occurredAt: -1 }, { name: 'platform_audit_time' });
  await events.createIndex({ actorId: 1, occurredAt: -1 }, { name: 'platform_audit_actor_time', partialFilterExpression: { actorId: { $exists: true } } });
}
