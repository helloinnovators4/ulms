import { Db, Document } from 'mongodb';

export const PLATFORM_ADMIN_APPROVAL_AUDIT_MIGRATION_VERSION = '202611290007';

const approvalAuditOperations = [
  'platform.approval.request',
  'platform.approval.approve',
  'platform.approval.reject',
  'platform.approval.consume',
];

export async function applyPlatformAdminApprovalAuditMigration(db: Db): Promise<void> {
  const audit = db.collection('platform_audit_events');
  const metadata = await db.listCollections({ name: 'platform_audit_events' }, { nameOnly: false }).next();
  const validator = metadata?.options?.validator;
  if (!validator || typeof validator !== 'object' || !('$jsonSchema' in validator) ||
    metadata?.options?.validationLevel !== 'strict' || metadata?.options?.validationAction !== 'error') {
    throw new Error('Platform approval audit migration requires an existing strict platform audit validator');
  }

  const nextValidator = structuredClone(validator as Document);
  const operations = nextValidator?.$jsonSchema?.properties?.operation?.enum;
  const targets = nextValidator?.$jsonSchema?.properties?.targetType?.enum;
  if (!Array.isArray(operations) || !Array.isArray(targets)) {
    throw new Error('Platform approval audit migration cannot locate strict operation and target enums');
  }
  for (const operation of approvalAuditOperations) if (!operations.includes(operation)) operations.push(operation);
  if (!targets.includes('audit')) targets.push('audit');

  // Validate every existing audit record against the proposed validator before any DDL.
  if (await audit.findOne({ $nor: [{ $jsonSchema: nextValidator.$jsonSchema }] })) {
    throw new Error('Platform approval audit migration blocked: existing platform audit records fail preflight');
  }

  await db.command({
    collMod: 'platform_audit_events',
    validator: nextValidator,
    validationLevel: 'strict',
    validationAction: 'error',
  });
}
