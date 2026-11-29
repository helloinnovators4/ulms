import { Db, Document } from 'mongodb';

export const PLATFORM_DEMO_DATA_MIGRATION_VERSION = '202611290006';

const demoOperations = [
  'platform.demo_data.create', 'platform.demo_data.enable', 'platform.demo_data.disable',
  'platform.demo_data.hide', 'platform.demo_data.unhide', 'platform.demo_data.remove', 'platform.demo_data.read',
];
const demoPermission = 'platform.demo_data.manage';
const demoTarget = 'demo_dataset';

function extendEnum(validator: Document, property: string, additions: readonly string[]): void {
  const values = validator?.$jsonSchema?.properties?.[property]?.enum;
  if (!Array.isArray(values)) throw new Error(`Demo data migration cannot locate strict ${property} enum`);
  for (const value of additions) if (!values.includes(value)) values.push(value);
}

async function readStrictValidator(db: Db, collectionName: string): Promise<Document> {
  const metadata = await db.listCollections({ name: collectionName }, { nameOnly: false }).next();
  const validator = metadata?.options?.validator;
  if (!validator || typeof validator !== 'object' || !('$jsonSchema' in validator) ||
    metadata?.options?.validationLevel !== 'strict' || metadata?.options?.validationAction !== 'error') {
    throw new Error(`Demo data migration requires an existing strict validator on ${collectionName}`);
  }
  return structuredClone(validator as Document);
}

function demoDatasetValidator(): Document {
  return { $jsonSchema: {
    bsonType: 'object',
    required: ['datasetId', 'name', 'description', 'environment', 'records', 'enabled', 'hidden', 'createdBy', 'createdAt', 'updatedAt'],
    additionalProperties: false,
    properties: {
      _id: {}, datasetId: { bsonType: 'string', minLength: 36, maxLength: 36 },
      name: { bsonType: 'string', minLength: 1, maxLength: 120 },
      description: { bsonType: 'string', maxLength: 500 },
      environment: { enum: ['TEST', 'SANDBOX'] },
      enabled: { bsonType: 'bool' }, hidden: { bsonType: 'bool' },
      createdBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      createdAt: { bsonType: 'date' }, updatedAt: { bsonType: 'date' },
      records: { bsonType: 'array', minItems: 1, maxItems: 500, items: { bsonType: 'object',
        required: ['fixtureId', 'entityType', 'demoOnly', 'displayName', 'attributes'],
        additionalProperties: false,
        properties: {
          fixtureId: { bsonType: 'string', minLength: 3, maxLength: 64 },
          entityType: { enum: ['institution', 'student', 'course', 'enrolment'] },
          demoOnly: { enum: [true] },
          displayName: { bsonType: 'string', minLength: 1, maxLength: 160 },
          attributes: { bsonType: 'object', additionalProperties: { bsonType: ['string', 'int', 'long', 'double', 'bool'] } },
        },
      } },
    },
  } };
}

export async function applyPlatformDemoDataMigration(db: Db): Promise<void> {
  const grants = db.collection('platform_admin_grants');
  const approvals = db.collection('platform_admin_approvals');
  const audit = db.collection('platform_audit_events');
  const demoDatasets = db.collection('platform_demo_datasets');

  // Prepare and preflight all existing validators before changing any collection.
  const grantValidator = await readStrictValidator(db, 'platform_admin_grants');
  extendEnum(grantValidator, 'permission', [demoPermission]);
  if (await grants.findOne({ $nor: [{ $jsonSchema: grantValidator.$jsonSchema }] })) {
    throw new Error('Demo data migration blocked: existing grant data fails preflight');
  }

  const approvalValidator = await readStrictValidator(db, 'platform_admin_approvals');
  extendEnum(approvalValidator, 'operation', demoOperations);
  extendEnum(approvalValidator, 'targetType', [demoTarget]);
  if (await approvals.findOne({ $nor: [{ $jsonSchema: approvalValidator.$jsonSchema }] })) {
    throw new Error('Demo data migration blocked: existing approval data fails preflight');
  }

  const auditValidator = await readStrictValidator(db, 'platform_audit_events');
  extendEnum(auditValidator, 'operation', demoOperations);
  extendEnum(auditValidator, 'targetType', [demoTarget]);
  extendEnum(auditValidator, 'permission', [demoPermission]);
  if (await audit.findOne({ $nor: [{ $jsonSchema: auditValidator.$jsonSchema }] })) {
    throw new Error('Demo data migration blocked: existing platform audit data fails preflight');
  }

  const metadata = await db.listCollections({ name: 'platform_demo_datasets' }, { nameOnly: false }).next();
  const datasetValidator = demoDatasetValidator();
  if (metadata) {
    const existing = metadata.options?.validator;
    if (!existing || metadata.options?.validationLevel !== 'strict' || metadata.options?.validationAction !== 'error') {
      throw new Error('Demo data migration requires an existing strict demo dataset validator');
    }
    if (await demoDatasets.findOne({ $nor: [{ $jsonSchema: datasetValidator.$jsonSchema }] })) {
      throw new Error('Demo data migration blocked: existing demo datasets fail preflight');
    }
  }

  if (!metadata) {
    await db.createCollection('platform_demo_datasets', {
      validator: datasetValidator, validationLevel: 'strict', validationAction: 'error',
    });
  } else {
    await db.command({
      collMod: 'platform_demo_datasets', validator: datasetValidator,
      validationLevel: 'strict', validationAction: 'error',
    });
  }

  await db.command({ collMod: 'platform_admin_grants', validator: grantValidator, validationLevel: 'strict', validationAction: 'error' });
  await db.command({ collMod: 'platform_admin_approvals', validator: approvalValidator, validationLevel: 'strict', validationAction: 'error' });
  await db.command({ collMod: 'platform_audit_events', validator: auditValidator, validationLevel: 'strict', validationAction: 'error' });
  await demoDatasets.createIndex({ datasetId: 1 }, { name: 'platform_demo_dataset_id_unique', unique: true });
}
