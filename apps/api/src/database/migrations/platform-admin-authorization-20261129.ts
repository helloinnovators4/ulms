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

export async function applyPlatformAdminAuthorizationMigration(db: Db): Promise<void> {
  await db.createCollection(grantCollection, { validator: grantValidator, validationLevel: 'strict', validationAction: 'error' }).catch(async (error: unknown) => {
    if (typeof error !== 'object' || error === null || !('code' in error) || error.code !== 48) throw error;
    await db.command({ collMod: grantCollection, validator: grantValidator, validationLevel: 'strict', validationAction: 'error' });
  });
  await db.createCollection(approvalCollection, { validator: approvalValidator, validationLevel: 'strict', validationAction: 'error' }).catch(async (error: unknown) => {
    if (typeof error !== 'object' || error === null || !('code' in error) || error.code !== 48) throw error;
    await db.command({ collMod: approvalCollection, validator: approvalValidator, validationLevel: 'strict', validationAction: 'error' });
  });
  await db.collection(grantCollection).createIndex({ actorId: 1, permission: 1, status: 1, validFrom: 1, validUntil: 1 }, { name: 'platform_admin_grant_lookup' });
  await db.collection(approvalCollection).createIndex({ approvalId: 1 }, { name: 'platform_admin_approval_id_unique', unique: true });
}
