import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';

export const TENANT_AUTHORIZATION_POLICY_MIGRATION_VERSION = '202611290009';

const scalarValueSchema: Document = { bsonType: ['string', 'int', 'long', 'double', 'decimal', 'bool', 'null'] };

const validator: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['id', 'tenantId', 'effect', 'action', 'resourceType', 'status', 'validFrom', 'validUntil'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      id: { bsonType: 'string', minLength: 1, maxLength: 128 },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      effect: { enum: ['ALLOW', 'DENY'] },
      action: { bsonType: 'string', minLength: 1, maxLength: 128 },
      resourceType: { bsonType: 'string', minLength: 1, maxLength: 128 },
      roleIds: { bsonType: 'array', maxItems: 100, uniqueItems: true, items: { bsonType: 'string', minLength: 1, maxLength: 128 } },
      conditions: {
        bsonType: 'object', maxProperties: 50,
        additionalProperties: {
          bsonType: 'object', minProperties: 1, additionalProperties: false,
          properties: {
            equals: scalarValueSchema,
            oneOf: { bsonType: 'array', minItems: 1, maxItems: 100, items: scalarValueSchema },
            exists: { bsonType: 'bool' },
          },
          anyOf: [{ required: ['equals'] }, { required: ['oneOf'] }, { required: ['exists'] }],
        },
      },
      status: { enum: ['ACTIVE', 'DISABLED'] },
      validFrom: { bsonType: 'date' },
      validUntil: { bsonType: 'date' },
    },
  },
};

export async function applyTenantAuthorizationPolicyMigration(db: Db): Promise<void> {
  const existing = await db.listCollections({ name: 'tenant_authorization_policies' }, { nameOnly: false }).next();
  if (!existing) {
    await db.createCollection('tenant_authorization_policies', {
      validator, validationLevel: 'strict', validationAction: 'error',
    });
  } else {
    const current = existing.options?.validator as Document | undefined;
    if (!current || !isDeepStrictEqual(current, validator) ||
      existing.options?.validationLevel !== 'strict' || existing.options?.validationAction !== 'error') {
      throw new Error('Tenant authorization policy migration requires the exact strict policy validator');
    }
  }
  await db.collection('tenant_authorization_policies').createIndex(
    { tenantId: 1, action: 1, resourceType: 1, status: 1, validFrom: 1, validUntil: 1 },
    { name: 'tenant_authorization_policy_lookup' },
  );
  await db.collection('tenant_authorization_policies').createIndex(
    { tenantId: 1, id: 1 }, { name: 'tenant_authorization_policy_id_unique', unique: true },
  );
}
