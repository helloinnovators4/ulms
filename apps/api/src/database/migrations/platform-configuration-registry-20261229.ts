import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';

export const PLATFORM_CONFIGURATION_REGISTRY_MIGRATION_VERSION = '202612290002';
export const PLATFORM_CONFIGURATION_COLLECTION = 'platform_configurations';

export const PLATFORM_CONFIGURATION_VALIDATOR: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['_id', 'scope', 'tenantId', 'configKey', 'revision', 'value', 'isCurrent', 'createdBy', 'changeReason', 'createdAt'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      scope: { enum: ['platform', 'tenant'] },
      tenantId: { bsonType: ['string', 'null'], minLength: 2, maxLength: 128 },
      configKey: { bsonType: 'string', minLength: 1, maxLength: 160, pattern: '^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$' },
      revision: { bsonType: 'int', minimum: 1, maximum: 2147483647 },
      value: { bsonType: ['object', 'array', 'string', 'int', 'long', 'double', 'decimal', 'bool', 'null'] },
      isCurrent: { bsonType: 'bool' },
      createdBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      changeReason: { bsonType: 'string', minLength: 1, maxLength: 500 },
      createdAt: { bsonType: 'date' },
    },
    oneOf: [
      { properties: { scope: { enum: ['platform'] }, tenantId: { bsonType: 'null' } } },
      { properties: { scope: { enum: ['tenant'] }, tenantId: { bsonType: 'string', minLength: 2, maxLength: 128 } } },
    ],
  },
};

async function requireStrictPlatformAuditFoundation(db: Db): Promise<void> {
  const audit = await db.listCollections({ name: 'platform_audit_events' }, { nameOnly: false }).next();
  if (!audit?.options?.validator || audit.options.validationLevel !== 'strict' ||
      audit.options.validationAction !== 'error') {
    throw new Error('Platform configuration registry migration requires the strict platform audit foundation first.');
  }
}

export async function applyPlatformConfigurationRegistryMigration(db: Db): Promise<void> {
  await requireStrictPlatformAuditFoundation(db);
  const existing = await db.listCollections(
    { name: PLATFORM_CONFIGURATION_COLLECTION }, { nameOnly: false },
  ).next();

  if (!existing) {
    await db.createCollection(PLATFORM_CONFIGURATION_COLLECTION, {
      validator: PLATFORM_CONFIGURATION_VALIDATOR,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  } else if (!existing.options?.validator ||
      !isDeepStrictEqual(existing.options.validator, PLATFORM_CONFIGURATION_VALIDATOR) ||
      existing.options.validationLevel !== 'strict' ||
      existing.options.validationAction !== 'error') {
    throw new Error('Platform configuration registry migration requires the exact strict configuration validator; existing collection was not modified.');
  }

  const configurations = db.collection(PLATFORM_CONFIGURATION_COLLECTION);
  await configurations.createIndex(
    { scope: 1, tenantId: 1, configKey: 1, revision: 1 },
    { name: 'platform_configuration_revision_unique', unique: true },
  );
  await configurations.createIndex(
    { scope: 1, tenantId: 1, configKey: 1 },
    { name: 'platform_configuration_current_unique', unique: true, partialFilterExpression: { isCurrent: true } },
  );
  await configurations.createIndex(
    { scope: 1, tenantId: 1, createdAt: -1, _id: -1 },
    { name: 'platform_configuration_history' },
  );
}
