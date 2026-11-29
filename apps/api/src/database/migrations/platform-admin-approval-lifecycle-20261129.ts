import { Db } from 'mongodb';

export const PLATFORM_ADMIN_APPROVAL_LIFECYCLE_MIGRATION_VERSION = '202611290004';

/**
 * Extends the existing approval state machine additively. Existing approved,
 * consumed, rejected and expired records remain valid; PENDING is the only new
 * state. The migration refuses malformed legacy rows before collMod.
 */
const grantValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['actorId', 'permission', 'status', 'validFrom', 'validUntil'],
    properties: {
      _id: { bsonType: 'objectId' },
      actorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      permission: { enum: [
        'tenant.lifecycle.manage', 'tenant.configuration.manage', 'platform.policy.manage',
        'platform.configuration.manage', 'identity.platform_access.manage', 'platform.action.approve',
        'audit.read', 'audit.export',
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
    required: ['approvalId', 'requestedBy', 'operation', 'targetType', 'targetId', 'status', 'expiresAt'],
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
      status: { enum: ['PENDING', 'APPROVED', 'CONSUMED', 'REJECTED', 'EXPIRED'] },
      expiresAt: { bsonType: 'date' },
      consumedAt: { bsonType: 'date' },
    },
    additionalProperties: false,
  },
};

export async function applyPlatformAdminApprovalLifecycleMigration(db: Db): Promise<void> {
  const grants = db.collection('platform_admin_grants');
  const invalidGrant = await grants.findOne({ $nor: [{ $jsonSchema: grantValidator.$jsonSchema }] });
  if (invalidGrant) {
    throw new Error('Platform approval lifecycle migration blocked: existing grant records violate the extended schema');
  }
  await db.command({ collMod: 'platform_admin_grants', validator: grantValidator, validationLevel: 'strict', validationAction: 'error' });
  const approvals = db.collection('platform_admin_approvals');
  const invalid = await approvals.findOne({ $nor: [{ $jsonSchema: approvalValidator.$jsonSchema }] });
  if (invalid) {
    throw new Error('Platform approval lifecycle migration blocked: existing approval records violate the extended schema');
  }
  await db.command({
    collMod: 'platform_admin_approvals',
    validator: approvalValidator,
    validationLevel: 'strict',
    validationAction: 'error',
  });
  await approvals.createIndex(
    { status: 1, expiresAt: 1, requestedBy: 1 },
    { name: 'platform_admin_approval_pending_lookup' },
  );
}
