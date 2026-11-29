import { Db, Document } from 'mongodb';

export const PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION = '202611290008';

export async function applyPlatformAdminGrantInventoryMigration(db: Db): Promise<void> {
  const grants = db.collection('platform_admin_grants');
  const audit = db.collection('platform_audit_events');

  const grantMetadata = await db.listCollections({ name: 'platform_admin_grants' }, { nameOnly: false }).next();
  const grantValidator = grantMetadata?.options?.validator;
  if (!grantValidator || typeof grantValidator !== 'object' || !('$jsonSchema' in grantValidator) ||
    grantMetadata?.options?.validationLevel !== 'strict' || grantMetadata?.options?.validationAction !== 'error') {
    throw new Error('Platform grant inventory migration requires an existing strict grant validator');
  }
  const nextGrantValidator = structuredClone(grantValidator as Document);
  const required = nextGrantValidator?.$jsonSchema?.required;
  const grantReference = nextGrantValidator?.$jsonSchema?.properties?.grantReference;
  if (!Array.isArray(required) || !grantReference || typeof grantReference !== 'object') {
    throw new Error('Platform grant inventory migration cannot locate the required grant-reference schema');
  }
  if (!required.includes('grantReference')) required.push('grantReference');
  Object.assign(grantReference, {
    bsonType: 'string', minLength: 36, maxLength: 36,
    pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
  });

  // Cursor pagination depends on every grant having a unique, canonical reference.
  if (await grants.findOne({ $nor: [{ $jsonSchema: nextGrantValidator.$jsonSchema }] })) {
    throw new Error('Platform grant inventory migration blocked: existing grants lack a valid unique cursor reference');
  }
  const duplicateReferences = await grants.aggregate([
    { $group: { _id: '$grantReference', count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 1 },
  ]).hasNext();
  if (duplicateReferences) {
    throw new Error('Platform grant inventory migration blocked: duplicate grant references exist');
  }

  const auditMetadata = await db.listCollections({ name: 'platform_audit_events' }, { nameOnly: false }).next();
  const auditValidator = auditMetadata?.options?.validator;
  if (!auditValidator || typeof auditValidator !== 'object' || !('$jsonSchema' in auditValidator) ||
    auditMetadata?.options?.validationLevel !== 'strict' || auditMetadata?.options?.validationAction !== 'error') {
    throw new Error('Platform grant inventory migration requires an existing strict platform audit validator');
  }
  const nextAuditValidator = structuredClone(auditValidator as Document);
  const operations = nextAuditValidator?.$jsonSchema?.properties?.operation?.enum;
  const targets = nextAuditValidator?.$jsonSchema?.properties?.targetType?.enum;
  if (!Array.isArray(operations) || !Array.isArray(targets)) {
    throw new Error('Platform grant inventory migration cannot locate strict operation and target enums');
  }
  if (!operations.includes('platform.grant.read')) operations.push('platform.grant.read');
  if (!targets.includes('identity')) targets.push('identity');

  // Complete all data preflights before applying either collection validator.
  if (await audit.findOne({ $nor: [{ $jsonSchema: nextAuditValidator.$jsonSchema }] })) {
    throw new Error('Platform grant inventory migration blocked: existing platform audit records fail preflight');
  }

  await db.command({
    collMod: 'platform_admin_grants',
    validator: nextGrantValidator,
    validationLevel: 'strict',
    validationAction: 'error',
  });
  await db.command({
    collMod: 'platform_audit_events',
    validator: nextAuditValidator,
    validationLevel: 'strict',
    validationAction: 'error',
  });
  await grants.createIndex(
    { grantReference: 1 },
    { name: 'platform_admin_grant_reference_unique', unique: true, partialFilterExpression: { grantReference: { $type: 'string' } } },
  );
}
