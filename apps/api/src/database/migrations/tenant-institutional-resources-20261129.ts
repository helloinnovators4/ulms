import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';

export const TENANT_INSTITUTIONAL_RESOURCE_MIGRATION_VERSION = '202611290011';

const scalar = { bsonType: ['string', 'int', 'long', 'double', 'decimal', 'bool', 'null'] };
const validator: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['tenantId', 'resourceId', 'resourceType', 'status', 'attributes'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      resourceId: { bsonType: 'string', pattern: '^[0-9a-fA-F-]{36}$' },
      resourceType: { enum: ['institution', 'campus', 'faculty', 'department', 'program', 'academic_year', 'term', 'course', 'course_offering', 'enrollment'] },
      status: { enum: ['ACTIVE', 'ARCHIVED'] },
      attributes: {
        bsonType: 'object',
        additionalProperties: false,
        properties: {
          code: { bsonType: 'string', maxLength: 64 },
          visibility: { enum: ['PUBLIC', 'INTERNAL', 'RESTRICTED'] },
          level: { bsonType: 'string', maxLength: 64 },
          academicYear: { bsonType: 'string', maxLength: 32 },
          termCode: { bsonType: 'string', maxLength: 32 },
          deliveryMode: { enum: ['IN_PERSON', 'ONLINE', 'HYBRID'] },
          published: { bsonType: 'bool' },
          parentResourceId: { bsonType: 'string', pattern: '^[0-9a-fA-F-]{36}$' },
        },
      },
    },
  },
};

export async function applyTenantInstitutionalResourceMigration(db: Db): Promise<void> {
  const existing = await db.listCollections({ name: 'tenant_resource_registry' }, { nameOnly: false }).next();
  if (!existing) {
    await db.createCollection('tenant_resource_registry', {
      validator, validationLevel: 'strict', validationAction: 'error',
    });
  } else {
    const current = existing.options?.validator as Document | undefined;
    if (!current || !isDeepStrictEqual(current, validator) ||
      existing.options?.validationLevel !== 'strict' || existing.options?.validationAction !== 'error') {
      throw new Error('Tenant institutional resource migration requires the exact strict resource validator');
    }
  }
  await db.collection('tenant_resource_registry').createIndex(
    { tenantId: 1, resourceId: 1 },
    { name: 'tenant_resource_registry_id_unique', unique: true },
  );
  await db.collection('tenant_resource_registry').createIndex(
    { tenantId: 1, resourceType: 1, status: 1, resourceId: 1 },
    { name: 'tenant_resource_registry_lookup' },
  );
}
