import { Db, Document } from 'mongodb';

export const PLATFORM_ADMIN_GRANT_LIFECYCLE_MIGRATION_VERSION = '202611290005';

const grantPermissions = ['platform.grant.manage'];
const grantStatuses = ['EXPIRED'];
const grantOperations = [
  'platform.grant.issue', 'platform.grant.suspend', 'platform.grant.revoke', 'platform.grant.renew',
];

function extendEnum(validator: Document, property: string, additions: readonly string[]): void {
  const values = validator?.$jsonSchema?.properties?.[property]?.enum;
  if (!Array.isArray(values)) throw new Error(`Grant lifecycle migration cannot locate the strict ${property} enum`);
  for (const value of additions) if (!values.includes(value)) values.push(value);
}

async function readValidator(db: Db, collectionName: string): Promise<Document> {
  const metadata = await db.listCollections({ name: collectionName }, { nameOnly: false }).next();
  const validator = metadata?.options?.validator;
  if (!validator || typeof validator !== 'object' || !('$jsonSchema' in validator) ||
    metadata?.options?.validationLevel !== 'strict' || metadata?.options?.validationAction !== 'error') {
    throw new Error(`Grant lifecycle migration requires an existing strict validator on ${collectionName}`);
  }
  return structuredClone(validator as Document);
}

export async function applyPlatformAdminGrantLifecycleMigration(db: Db): Promise<void> {
  const grants = db.collection('platform_admin_grants');
  const approvals = db.collection('platform_admin_approvals');
  const audit = db.collection('platform_audit_events');

  // Prepare every replacement validator and complete all data/index preflights
  // before changing any collection options.
  const grantValidator = await readValidator(db, 'platform_admin_grants');
  extendEnum(grantValidator, 'permission', grantPermissions);
  extendEnum(grantValidator, 'status', grantStatuses);
  const invalidGrant = await grants.findOne({ $nor: [{ $jsonSchema: grantValidator.$jsonSchema }] });
  if (invalidGrant) throw new Error('Platform grant lifecycle migration blocked: existing grant data fails preflight');
  const duplicateGrantReference = await grants.aggregate([
    { $match: { grantReference: { $type: 'string' } } },
    { $group: { _id: '$grantReference', count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 1 },
  ]).hasNext();
  if (duplicateGrantReference) throw new Error('Platform grant lifecycle migration blocked: duplicate grant references exist');

  const approvalValidator = await readValidator(db, 'platform_admin_approvals');
  extendEnum(approvalValidator, 'operation', grantOperations);
  const invalidApproval = await approvals.findOne({ $nor: [{ $jsonSchema: approvalValidator.$jsonSchema }] });
  if (invalidApproval) throw new Error('Platform grant lifecycle migration blocked: existing approval data fails preflight');

  const auditValidator = await readValidator(db, 'platform_audit_events');
  extendEnum(auditValidator, 'operation', grantOperations);
  Object.assign(auditValidator.$jsonSchema.properties, {
    subjectActorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
    grantReference: { bsonType: 'string', minLength: 36, maxLength: 36 },
    permission: { enum: [
      'tenant.lifecycle.manage', 'tenant.configuration.manage', 'platform.policy.manage',
      'platform.configuration.manage', 'identity.platform_access.manage', 'platform.action.approve',
      'platform.grant.manage', 'audit.read', 'audit.export',
    ] },
  });
  const invalidAudit = await audit.findOne({ $nor: [{ $jsonSchema: auditValidator.$jsonSchema }] });
  if (invalidAudit) throw new Error('Platform grant lifecycle migration blocked: existing platform audit data fails preflight');

  await db.command({ collMod: 'platform_admin_grants', validator: grantValidator, validationLevel: 'strict', validationAction: 'error' });
  await db.command({ collMod: 'platform_admin_approvals', validator: approvalValidator, validationLevel: 'strict', validationAction: 'error' });
  await db.command({ collMod: 'platform_audit_events', validator: auditValidator, validationLevel: 'strict', validationAction: 'error' });

  await grants.createIndex(
    { grantReference: 1 },
    { name: 'platform_admin_grant_reference_unique', unique: true, partialFilterExpression: { grantReference: { $type: 'string' } } },
  );
}
