import { Db, Document } from 'mongodb';

export const PLATFORM_ADMIN_GRANT_INVENTORY_MIGRATION_VERSION = '202611290008';

export async function applyPlatformAdminGrantInventoryMigration(db: Db): Promise<void> {
  const audit = db.collection('platform_audit_events');
  const metadata = await db.listCollections({ name: 'platform_audit_events' }, { nameOnly: false }).next();
  const validator = metadata?.options?.validator;
  if (!validator || typeof validator !== 'object' || !('$jsonSchema' in validator) ||
    metadata?.options?.validationLevel !== 'strict' || metadata?.options?.validationAction !== 'error') {
    throw new Error('Platform grant inventory migration requires an existing strict platform audit validator');
  }

  const nextValidator = structuredClone(validator as Document);
  const operations = nextValidator?.$jsonSchema?.properties?.operation?.enum;
  const targets = nextValidator?.$jsonSchema?.properties?.targetType?.enum;
  if (!Array.isArray(operations) || !Array.isArray(targets)) {
    throw new Error('Platform grant inventory migration cannot locate strict operation and target enums');
  }
  if (!operations.includes('platform.grant.read')) operations.push('platform.grant.read');
  if (!targets.includes('identity')) targets.push('identity');

  // No validator change is applied until all existing audit documents pass the proposed schema.
  if (await audit.findOne({ $nor: [{ $jsonSchema: nextValidator.$jsonSchema }] })) {
    throw new Error('Platform grant inventory migration blocked: existing platform audit records fail preflight');
  }

  await db.command({
    collMod: 'platform_audit_events',
    validator: nextValidator,
    validationLevel: 'strict',
    validationAction: 'error',
  });
}
