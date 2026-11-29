import { Db } from 'mongodb';
import { PLATFORM_AUDIT_COLLECTION } from './platform-audit-events-20261128';

export const PLATFORM_MEMBERSHIP_FAILURE_MIGRATION_VERSION = '202611290001';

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
        'REQUEST_INVALID', 'NO_ACTIVE_MEMBERSHIP', 'AMBIGUOUS_OR_INVALID_MEMBERSHIP', 'MEMBERSHIP_LOOKUP_UNAVAILABLE',
      ] },
      requestId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      integrityHash: { bsonType: 'string', pattern: '^[a-f0-9]{64}$' },
    },
    oneOf: [
      {
        required: ['action', 'outcome', 'actorId'],
        properties: { action: { enum: ['authentication.succeeded'] }, outcome: { enum: ['SUCCESS'] } },
        not: { required: ['reasonCode'] },
      },
      {
        required: ['action', 'outcome', 'reasonCode'],
        properties: {
          action: { enum: ['authentication.failed'] },
          outcome: { enum: ['FAILURE'] },
          reasonCode: { enum: ['MISSING_BEARER_TOKEN', 'MALFORMED_AUTHORIZATION_HEADER', 'INVALID_OR_EXPIRED_TOKEN'] },
        },
        not: { required: ['actorId'] },
      },
      {
        required: ['action', 'outcome', 'reasonCode'],
        properties: {
          action: { enum: ['tenant.membership_selection.failed'] },
          outcome: { enum: ['FAILURE'] },
          reasonCode: { enum: ['REQUEST_INVALID', 'NO_ACTIVE_MEMBERSHIP', 'AMBIGUOUS_OR_INVALID_MEMBERSHIP', 'MEMBERSHIP_LOOKUP_UNAVAILABLE'] },
        },
      },
    ],
    additionalProperties: false,
  },
};

/** Additive migration: preserve the already-deployed Phase 08 migration version and records. */
export async function applyPlatformMembershipFailureAuditMigration(db: Db): Promise<void> {
  const events = db.collection(PLATFORM_AUDIT_COLLECTION);
  const invalid = await events.findOne({ $nor: [{ $jsonSchema: validator.$jsonSchema }] });
  if (invalid) {
    throw new Error('Platform membership audit migration blocked: existing records violate the extended platform audit schema');
  }
  await db.command({
    collMod: PLATFORM_AUDIT_COLLECTION,
    validator,
    validationLevel: 'strict',
    validationAction: 'error',
  });
}
