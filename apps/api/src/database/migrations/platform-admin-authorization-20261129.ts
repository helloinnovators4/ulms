import { Db } from 'mongodb';

export const PLATFORM_ADMIN_AUTHORIZATION_MIGRATION_VERSION = '202611290003';
const grantCollection = 'platform_admin_grants';
const approvalCollection = 'platform_admin_approvals';

const grantValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['actorId', 'permission', 'status', 'validFrom', 'validUntil'],
    properties: {
      _id: { bsonType: 'objectId' },
      actorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      permission: { enum: [
        'tenant.lifecycle.manage', 'tenant.configuration.manage', 'platform.policy.manage',
        'platform.configuration.manage', 'identity.platform_access.manage', 'audit.read', 'audit.export',
      ] },
      status: { enum: ['ACTIVE', 'SUSPENDED', 'REVOKED'] },
      validFrom: { bsonType: 'date' },
      validUntil: { bsonType: 'date' },
      grantedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      grantReference: { bsonType: 'string', minLength: 1, maxLength: 128 },
    },
    additionalProperties: false,
  },
};
const approvalValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['approvalId', 'requestedBy', 'approvedBy', 'operation', 'targetType', 'targetId', 'status', 'expiresAt'],
    properties: {
      _id: { bsonType: 'objectId' },
      approvalId: { bsonType: 'string', minLength: 36, maxLength: 36 },
      requestedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      approvedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      operation: { enum: [
        'tenant.provision', 'tenant.suspend', 'tenant.reactivate', 'tenant.configuration.update',
        'platform.policy.update', 'platform.configuration.update', 'identity.role.assign',
        'identity.role.revoke', 'audit.read', 'audit.export',
      ] },
      targetType: { enum: ['tenant', 'platform_policy', 'platform_configuration', 'identity', 'audit'] },
      targetId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      status: { enum: ['APPROVED', 'CONSUMED', 'REJECTED', 'EXPIRED'] },
      expiresAt: { bsonType: 'date' },
      consumedAt: { bsonType: 'date' },
    },
    additionalProperties: false,
  },
};

async function ensureStrictCollection(
  db: Db,
  name: string,
  validator: { $jsonSchema: Record<string, unknown> },
  invalidFilter: Record<string, unknown>,
  failureMessage: string,
): Promise<void> {
  const exists = await db.listCollections({ name }, { nameOnly: true }).hasNext();
  if (!exists) {
    await db.createCollection(name, { validator, validationLevel: 'strict', validationAction: 'error' });
    return;
  }
  const invalid = await db.collection(name).findOne({ $nor: [{ $jsonSchema: validator.$jsonSchema }] });
  if (invalid || await db.collection(name).findOne(invalidFilter)) {
    throw new Error(failureMessage);
  }
  await db.command({ collMod: name, validator, validationLevel: 'strict', validationAction: 'error' });
}

export async function applyPlatformAdminAuthorizationMigration(db: Db): Promise<void> {
  await ensureStrictCollection(
    db, grantCollection, grantValidator, { validFrom: { $exists: false } },
    'Platform administrator grant migration blocked: existing records violate the required grant schema',
  );
  await ensureStrictCollection(
    db, approvalCollection, approvalValidator, { approvalId: { $exists: false } },
    'Platform administrator approval migration blocked: existing records violate the required approval schema',
  );
  await db.collection(grantCollection).createIndex(
    { actorId: 1, permission: 1 },
    { name: 'platform_admin_one_active_grant_per_permission', unique: true, partialFilterExpression: { status: 'ACTIVE' } },
  );
  await db.collection(grantCollection).createIndex(
    { actorId: 1, permission: 1, status: 1, validFrom: 1, validUntil: 1 },
    { name: 'platform_admin_grant_lookup' },
  );
  await db.collection(approvalCollection).createIndex(
    { approvalId: 1 }, { name: 'platform_admin_approval_id_unique', unique: true },
  );
  await db.collection(approvalCollection).createIndex(
    { requestedBy: 1, operation: 1, targetType: 1, targetId: 1, status: 1, expiresAt: 1 },
    { name: 'platform_admin_approval_consume_lookup' },
  );
}
