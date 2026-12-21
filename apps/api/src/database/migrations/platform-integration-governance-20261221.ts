import { Db, Document } from 'mongodb';

export const PLATFORM_INTEGRATION_GOVERNANCE_MIGRATION_VERSION = '202612210001';

const grantPermissions = ['platform.integration.manage', 'platform.infrastructure.manage'];
const integrationOperations = [
  'platform.integration.register', 'platform.integration.activate',
  'platform.integration.suspend', 'platform.integration.retire',
  'platform.infrastructure.configure', 'platform.infrastructure.deploy',
  'platform.infrastructure.suspend',
];
const auditOperations = [
  ...integrationOperations, 'platform.integration.read', 'platform.infrastructure.read',
];
const newTargets = ['integration_provider', 'infrastructure_service'];

function extendEnum(validator: Document, property: string, additions: readonly string[]): void {
  const values = validator?.$jsonSchema?.properties?.[property]?.enum;
  if (!Array.isArray(values)) {
    throw new Error('Platform integration governance migration cannot locate strict ' + property + ' enum');
  }
  for (const value of additions) if (!values.includes(value)) values.push(value);
}

async function readStrictValidator(db: Db, collectionName: string): Promise<Document> {
  const metadata = await db.listCollections({ name: collectionName }, { nameOnly: false }).next();
  const validator = metadata?.options?.validator;
  if (!validator || typeof validator !== 'object' || !('$jsonSchema' in validator) ||
      metadata?.options?.validationLevel !== 'strict' || metadata?.options?.validationAction !== 'error') {
    throw new Error('Platform integration governance migration requires a strict validator on ' + collectionName);
  }
  return structuredClone(validator as Document);
}

/** Additive schema migration; preflights every affected collection before applying any validator. */
export async function applyPlatformIntegrationGovernanceMigration(db: Db): Promise<void> {
  const grants = await readStrictValidator(db, 'platform_admin_grants');
  extendEnum(grants, 'permission', grantPermissions);

  const approvals = await readStrictValidator(db, 'platform_admin_approvals');
  extendEnum(approvals, 'operation', integrationOperations);
  extendEnum(approvals, 'targetType', newTargets);

  const audit = await readStrictValidator(db, 'platform_audit_events');
  extendEnum(audit, 'operation', auditOperations);
  extendEnum(audit, 'targetType', newTargets);

  const collections = [
    { name: 'platform_admin_grants', validator: grants },
    { name: 'platform_admin_approvals', validator: approvals },
    { name: 'platform_audit_events', validator: audit },
  ];

  for (const collection of collections) {
    const invalid = await db.collection(collection.name).findOne({
      $nor: [{ $jsonSchema: collection.validator.$jsonSchema }],
    });
    if (invalid) {
      throw new Error('Platform integration governance migration blocked: existing ' + collection.name + ' records fail schema preflight');
    }
  }

  for (const collection of collections) {
    await db.command({
      collMod: collection.name,
      validator: collection.validator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  }
}
