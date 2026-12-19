import { isDeepStrictEqual } from 'node:util';
import { Db, Document, MongoServerError } from 'mongodb';

export const ADMISSIONS_SCHEMA_MIGRATION_VERSION = '202612190013';

const intakeValidator: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['_id','tenantId','programId','code','name','opensAt','closesAt','minimumQualificationScore','acceptedQualificationCodes','status','createdBy','updatedBy','createdAt','updatedAt'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'string', minLength: 1, maxLength: 128 },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      programId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      code: { bsonType: 'string', pattern: '^[A-Z0-9][A-Z0-9_-]{1,31}$' },
      name: { bsonType: 'string', minLength: 3, maxLength: 160 },
      opensAt: { bsonType: 'date' },
      closesAt: { bsonType: 'date' },
      minimumQualificationScore: { bsonType: ['double','int','long','decimal'], minimum: 0, maximum: 100 },
      acceptedQualificationCodes: { bsonType: 'array', minItems: 1, maxItems: 30, uniqueItems: true, items: { bsonType: 'string', pattern: '^[A-Z0-9][A-Z0-9._-]{1,31}$' } },
      status: { enum: ['draft','open','closed'] },
      createdBy: { bsonType: 'string', minLength: 1, maxLength: 128 },
      updatedBy: { bsonType: 'string', minLength: 1, maxLength: 128 },
      createdAt: { bsonType: 'date' },
      updatedAt: { bsonType: 'date' },
      openedAt: { bsonType: 'date' },
      openedBy: { bsonType: 'string', minLength: 1, maxLength: 128 },
      closedAt: { bsonType: 'date' },
      closedBy: { bsonType: 'string', minLength: 1, maxLength: 128 }
    }
  }
};

const applicationValidator: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['_id','tenantId','intakeId','programId','applicantSubjectId','applicantName','contactEmail','qualificationCode','qualificationScore','eligibilityStatus','eligibilityReasons','status','submittedAt','createdAt','updatedAt'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'string', minLength: 1, maxLength: 128 },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      intakeId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      programId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      applicantSubjectId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      applicantName: { bsonType: 'string', minLength: 2, maxLength: 120 },
      contactEmail: { bsonType: 'string', minLength: 3, maxLength: 255 },
      qualificationCode: { bsonType: 'string', pattern: '^[A-Z0-9][A-Z0-9._-]{1,31}$' },
      qualificationScore: { bsonType: ['double','int','long','decimal'], minimum: 0, maximum: 100 },
      eligibilityStatus: { enum: ['eligible','ineligible'] },
      eligibilityReasons: { bsonType: 'array', maxItems: 5, items: { bsonType: 'string', minLength: 1, maxLength: 200 } },
      status: { enum: ['submitted','under_review','accepted','rejected','withdrawn'] },
      submittedAt: { bsonType: 'date' },
      createdAt: { bsonType: 'date' },
      updatedAt: { bsonType: 'date' },
      reviewStartedAt: { bsonType: 'date' },
      reviewStartedBy: { bsonType: 'string', minLength: 1, maxLength: 128 },
      decidedAt: { bsonType: 'date' },
      decidedBy: { bsonType: 'string', minLength: 1, maxLength: 128 },
      decisionReason: { bsonType: 'string', minLength: 5, maxLength: 500 },
      withdrawnAt: { bsonType: 'date' },
      withdrawalReason: { bsonType: 'string', minLength: 5, maxLength: 500 }
    }
  }
};

const outboxValidator: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['tenantId','eventId','eventType','schemaVersion','aggregateType','aggregateId','payload','status','attemptCount','availableAt','createdAt'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      eventId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      eventType: { bsonType: 'string', minLength: 1, maxLength: 160 },
      schemaVersion: { bsonType: ['int','long','double'], minimum: 1 },
      aggregateType: { bsonType: 'string', minLength: 1, maxLength: 128 },
      aggregateId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      payload: { bsonType: 'object' },
      status: { enum: ['PENDING','PROCESSING','DELIVERED','FAILED'] },
      attemptCount: { bsonType: ['int','long','double'], minimum: 0 },
      availableAt: { bsonType: 'date' },
      createdAt: { bsonType: 'date' },
      deliveredAt: { bsonType: 'date' }
    }
  }
};

const resourceRegistryBaseline: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['tenantId','resourceId','resourceType','status','attributes'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      resourceId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      resourceType: { enum: ['institution','campus','faculty','department','program','academic_year','term','course','course_offering','enrollment'] },
      status: { enum: ['ACTIVE','ARCHIVED'] },
      attributes: {
        bsonType: 'object',
        additionalProperties: false,
        properties: {
          code: { bsonType: 'string', maxLength: 64 },
          visibility: { enum: ['PUBLIC','INTERNAL','RESTRICTED'] },
          level: { bsonType: 'string', maxLength: 64 },
          academicYear: { bsonType: 'string', maxLength: 32 },
          termCode: { bsonType: 'string', maxLength: 32 },
          deliveryMode: { enum: ['IN_PERSON','ONLINE','HYBRID'] },
          published: { bsonType: 'bool' },
          parentResourceId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' }
        }
      }
    }
  }
};

async function ensureCollection(db: Db, name: string, validator: Document): Promise<void> {
  const existing = await db.listCollections({ name }, { nameOnly: false }).next();
  if (!existing) {
    try {
      await db.createCollection(name, { validator, validationLevel: 'strict', validationAction: 'error' });
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
      const raced = await db.listCollections({ name }, { nameOnly: false }).next();
      if (!raced?.options?.validator || !isDeepStrictEqual(raced.options.validator, validator)) throw error;
    }
  } else if (!existing.options?.validator || !isDeepStrictEqual(existing.options.validator, validator) ||
    existing.options?.validationLevel !== 'strict' || existing.options?.validationAction !== 'error') {
    throw new Error(`Admissions migration requires the exact strict validator for ${name}.`);
  }
}

async function extendResourceRegistry(db: Db): Promise<void> {
  const existing = await db.listCollections({ name: 'tenant_resource_registry' }, { nameOnly: false }).next();
  if (!existing?.options?.validator) throw new Error('Admissions migration requires the tenant resource registry migration first.');
  const current = existing.options.validator as Document;
  const extended: Document = structuredClone(resourceRegistryBaseline);
  const extendedSchema = extended.$jsonSchema as Document;
  const properties = extendedSchema.properties as Document;
  const resourceType = properties.resourceType as Document;
  resourceType.enum = [...resourceType.enum as string[], 'student'];
  const attributes = properties.attributes as Document;
  const attributeProperties = attributes.properties as Document;
  attributeProperties.displayName = { bsonType: 'string', minLength: 1, maxLength: 160 };
  attributeProperties.revision = { bsonType: ['int','long'], minimum: 0 };
  const alreadyExtended = isDeepStrictEqual(current, extended);
  if (!alreadyExtended && !isDeepStrictEqual(current, resourceRegistryBaseline)) {
    throw new Error('Admissions migration blocked: tenant resource registry schema differs from the verified baseline.');
  }
  if (!alreadyExtended) {
    await db.command({ collMod: 'tenant_resource_registry', validator: extended, validationLevel: 'strict', validationAction: 'error' });
  }
}

export async function applyAdmissionsSchemaMigration(db: Db): Promise<void> {
  await extendResourceRegistry(db);
  await ensureCollection(db, 'admissions_intakes', intakeValidator);
  await ensureCollection(db, 'admission_applications', applicationValidator);
  await ensureCollection(db, 'tenant_outbox_events', outboxValidator);
  const intakes = db.collection('admissions_intakes');
  const applications = db.collection('admission_applications');
  const outbox = db.collection('tenant_outbox_events');
  await intakes.createIndex({ tenantId: 1, programId: 1, code: 1 }, { unique: true, name: 'uq_admissions_intake_program_code' });
  await intakes.createIndex({ tenantId: 1, status: 1, opensAt: 1, closesAt: 1 }, { name: 'ix_admissions_intake_window' });
  await intakes.createIndex({ tenantId: 1, opensAt: -1, _id: 1 }, { name: 'ix_admissions_intake_timeline' });
  await applications.createIndex({ tenantId: 1, intakeId: 1, applicantSubjectId: 1 }, { unique: true, name: 'uq_admission_application_applicant_intake' });
  await applications.createIndex({ tenantId: 1, intakeId: 1, status: 1, submittedAt: 1, _id: 1 }, { name: 'ix_admission_application_review_queue' });
  await applications.createIndex({ tenantId: 1, applicantSubjectId: 1, submittedAt: -1, _id: 1 }, { name: 'ix_admission_application_self_history' });
  await outbox.createIndex({ tenantId: 1, eventId: 1 }, { unique: true, name: 'uq_tenant_outbox_event_id' });
  await outbox.createIndex({ tenantId: 1, status: 1, availableAt: 1, createdAt: 1 }, { name: 'ix_tenant_outbox_delivery_queue' });
}
