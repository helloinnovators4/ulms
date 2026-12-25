import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';

export const ACADEMIC_CALENDAR_MIGRATION_VERSION = '202612250001';
export const ACADEMIC_CALENDAR_VALIDATOR: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['_id', 'tenantId', 'academicYearCode', 'name', 'timezone', 'startDate', 'endDate',
      'status', 'terms', 'createdBy', 'createdAt', 'updatedBy', 'updatedAt'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      academicYearCode: { bsonType: 'string', pattern: '^[A-Z0-9][A-Z0-9_-]{1,31}$' },
      name: { bsonType: 'string', minLength: 2, maxLength: 120 },
      timezone: { bsonType: 'string', minLength: 1, maxLength: 100 },
      startDate: { bsonType: 'date' },
      endDate: { bsonType: 'date' },
      status: { enum: ['draft', 'published', 'archived'] },
      terms: {
        bsonType: 'array', minItems: 1, maxItems: 50,
        items: {
          bsonType: 'object', additionalProperties: false,
          required: ['code', 'name', 'startDate', 'endDate', 'status'],
          properties: {
            code: { bsonType: 'string', pattern: '^[A-Z0-9][A-Z0-9_-]{1,31}$' },
            name: { bsonType: 'string', minLength: 2, maxLength: 120 },
            startDate: { bsonType: 'date' }, endDate: { bsonType: 'date' },
            registrationStartDate: { bsonType: 'date' }, registrationEndDate: { bsonType: 'date' },
            examinationStartDate: { bsonType: 'date' }, examinationEndDate: { bsonType: 'date' },
            status: { enum: ['scheduled', 'active', 'completed', 'cancelled'] }
          }
        }
      },
      createdBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      createdAt: { bsonType: 'date' },
      updatedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      updatedAt: { bsonType: 'date' }
    }
  }
};

export async function applyAcademicCalendarMigration(db: Db): Promise<void> {
  const name = 'tenant_academic_calendars';
  const existing = await db.listCollections({ name }, { nameOnly: false }).next();
  if (!existing) {
    await db.createCollection(name, {
      validator: ACADEMIC_CALENDAR_VALIDATOR,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  } else if (!existing.options?.validator ||
    !isDeepStrictEqual(existing.options.validator, ACADEMIC_CALENDAR_VALIDATOR) ||
    existing.options.validationLevel !== 'strict' ||
    existing.options.validationAction !== 'error') {
    throw new Error('Academic calendar migration requires the exact strict calendar validator');
  }
  await db.collection(name).createIndex(
    { tenantId: 1, academicYearCode: 1 },
    { name: 'tenant_academic_calendar_year_unique', unique: true },
  );
  await db.collection(name).createIndex(
    { tenantId: 1, status: 1, updatedAt: -1, _id: 1 },
    { name: 'tenant_academic_calendar_list' },
  );
}
