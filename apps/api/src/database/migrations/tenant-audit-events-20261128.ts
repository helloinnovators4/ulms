import { Db, MongoServerError } from 'mongodb';

export const TENANT_AUDIT_MIGRATION_VERSION = '202611280002';
export const TENANT_AUDIT_COLLECTION = 'tenant_audit_events';

const auditValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: [
      'schemaVersion', 'eventId', 'occurredAt', 'tenantId', 'actorId',
      'membershipId', 'action', 'resourceType', 'outcome', 'integrityHash',
    ],
    properties: {
      schemaVersion: { bsonType: 'int', enum: [1] },
      eventId: { bsonType: 'string', minLength: 36, maxLength: 36 },
      occurredAt: { bsonType: 'date' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      actorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      membershipId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      action: { bsonType: 'string', minLength: 1, maxLength: 128 },
      resourceType: { bsonType: 'string', minLength: 1, maxLength: 128 },
      resourceId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      outcome: { enum: ['SUCCESS', 'DENIED', 'FAILURE'] },
      requestId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      integrityHash: { bsonType: 'string', pattern: '^[a-f0-9]{64}$' },
    },
    additionalProperties: false,
  },
};

export async function applyTenantAuditSchemaMigration(db: Db): Promise<void> {
  const exists = await db.listCollections({ name: TENANT_AUDIT_COLLECTION }, { nameOnly: true }).hasNext();
  if (!exists) {
    try {
      await db.createCollection(TENANT_AUDIT_COLLECTION, {
        validator: auditValidator,
        validationLevel: 'strict',
        validationAction: 'error',
      });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
    }
  } else {
    const invalid = await db.collection(TENANT_AUDIT_COLLECTION).findOne({
      $or: [
        { schemaVersion: { $ne: 1 } },
        { eventId: { $not: { $type: 'string' } } },
        { occurredAt: { $not: { $type: 'date' } } },
        { tenantId: { $not: { $type: 'string' } } },
        { actorId: { $not: { $type: 'string' } } },
        { membershipId: { $not: { $type: 'string' } } },
        { action: { $not: { $type: 'string' } } },
        { resourceType: { $not: { $type: 'string' } } },
        { outcome: { $nin: ['SUCCESS', 'DENIED', 'FAILURE'] } },
        { integrityHash: { $not: { $regex: '^[a-f0-9]{64}$' } } },
      ],
    });
    if (invalid) {
      throw new Error('Tenant audit migration blocked: existing records violate the required audit schema');
    }
    await db.command({
      collMod: TENANT_AUDIT_COLLECTION,
      validator: auditValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  }

  const events = db.collection(TENANT_AUDIT_COLLECTION);
  await events.createIndex({ eventId: 1 }, { name: 'tenant_audit_event_id_unique', unique: true });
  await events.createIndex({ tenantId: 1, occurredAt: -1 }, { name: 'tenant_audit_tenant_time' });
  await events.createIndex({ tenantId: 1, actorId: 1, occurredAt: -1 }, { name: 'tenant_audit_actor_time' });
}
