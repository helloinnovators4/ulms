import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';

export const ACADEMIC_GRADE_SCORE_HISTORY_MIGRATION_VERSION = '202612270001';
export const GRADE_SCORE_HISTORY_VALIDATOR: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['tenantId', 'historyId', 'assessmentId', 'courseOfferingId', 'enrollmentId', 'revision', 'previousScore', 'score', 'actorId', 'occurredAt'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      historyId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      assessmentId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      courseOfferingId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      enrollmentId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      revision: { bsonType: ['int', 'long'], minimum: 1 },
      previousScore: { bsonType: ['double', 'int', 'long', 'decimal', 'null'], minimum: 0 },
      score: { bsonType: ['double', 'int', 'long', 'decimal'], minimum: 0 },
      actorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      occurredAt: { bsonType: 'date' },
    },
  },
};

export async function applyAcademicGradeScoreHistoryMigration(db: Db): Promise<void> {
  const name = 'tenant_grade_score_history';
  const existing = await db.listCollections({ name }, { nameOnly: false }).next();
  if (!existing) {
    await db.createCollection(name, {
      validator: GRADE_SCORE_HISTORY_VALIDATOR,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  } else if (!existing.options?.validator ||
    !isDeepStrictEqual(existing.options.validator, GRADE_SCORE_HISTORY_VALIDATOR) ||
    existing.options.validationLevel !== 'strict' ||
    existing.options.validationAction !== 'error') {
    throw new Error('Academic grade score history migration requires the exact strict validator');
  }

  const history = db.collection(name);
  await history.createIndex(
    { tenantId: 1, assessmentId: 1, enrollmentId: 1, revision: 1 },
    { unique: true, name: 'tenant_grade_score_history_revision_unique' },
  );
  await history.createIndex(
    { tenantId: 1, courseOfferingId: 1, assessmentId: 1, enrollmentId: 1, occurredAt: -1 },
    { name: 'tenant_grade_score_history_timeline' },
  );
}
