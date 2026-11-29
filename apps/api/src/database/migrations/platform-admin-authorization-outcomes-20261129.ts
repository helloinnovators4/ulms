import { Db, Document } from 'mongodb';

export const PLATFORM_ADMIN_AUTHORIZATION_OUTCOME_MIGRATION_VERSION = '202611290010';
const COLLECTION = 'platform_audit_events';

/**
 * Extend only the platform-admin action branch with DENIED. Existing audit
 * records and the strict validator are preflighted before collMod.
 */
export async function applyPlatformAdminAuthorizationOutcomeMigration(db: Db): Promise<void> {
  const metadata = await db.listCollections({ name: COLLECTION }, { nameOnly: false }).next();
  const current = metadata?.options?.validator as Document | undefined;
  if (!current || !current.$jsonSchema ||
    metadata?.options?.validationLevel !== 'strict' || metadata?.options?.validationAction !== 'error') {
    throw new Error('Platform authorization outcome migration requires a strict platform audit validator');
  }

  const nextValidator = structuredClone(current) as Document;
  const schema = nextValidator.$jsonSchema as Document;
  const outcomes = schema.properties?.outcome?.enum;
  const branches = schema.oneOf;
  if (!Array.isArray(outcomes) || !Array.isArray(branches)) {
    throw new Error('Platform authorization outcome migration cannot locate strict outcome branches');
  }
  const adminBranch = branches.find((branch: Document) =>
    Array.isArray(branch?.properties?.action?.enum) && branch.properties.action.enum.includes('platform.admin_action'));
  const adminOutcomes = adminBranch?.properties?.outcome?.enum;
  if (!Array.isArray(adminOutcomes)) {
    throw new Error('Platform authorization outcome migration cannot locate the platform-admin audit branch');
  }

  if (!outcomes.includes('DENIED')) outcomes.push('DENIED');
  if (!adminOutcomes.includes('DENIED')) adminOutcomes.push('DENIED');

  const events = db.collection(COLLECTION);
  if (await events.findOne({ $nor: [{ $jsonSchema: schema }] })) {
    throw new Error('Platform authorization outcome migration blocked: existing audit records fail preflight');
  }

  await db.command({
    collMod: COLLECTION,
    validator: nextValidator,
    validationLevel: 'strict',
    validationAction: 'error',
  });
}
