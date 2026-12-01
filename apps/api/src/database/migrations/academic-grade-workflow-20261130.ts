import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';
import { GRADE_ASSESSMENT_VALIDATOR } from './academic-gradebook-20261130';
import { GRADE_ASSESSMENT_STATUSES } from '../../academic/gradebook.types';

export const ACADEMIC_GRADE_WORKFLOW_MIGRATION_VERSION = '202611300003';
const baseSchema = GRADE_ASSESSMENT_VALIDATOR.$jsonSchema as Document;
const baseProperties = baseSchema.properties as Document;
const workflowValidator: Document = {
  $jsonSchema: {
    ...baseSchema,
    properties: {
      ...baseProperties,
      status: { enum: [...GRADE_ASSESSMENT_STATUSES] },
      submittedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      submittedAt: { bsonType: 'date' },
      moderatedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      moderatedAt: { bsonType: 'date' },
      moderationNote: { bsonType: 'string', maxLength: 2000 },
      publishedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      publishedAt: { bsonType: 'date' },
    },
  },
};

export async function applyAcademicGradeWorkflowMigration(db: Db): Promise<void> {
  const existing = await db.listCollections({ name: 'tenant_grade_assessments' }, { nameOnly: false }).next();
  if (!existing) throw new Error('Academic grade workflow migration requires the grade assessment collection');
  const current = existing.options?.validator as Document | undefined;
  if (!current) throw new Error('Academic grade workflow migration requires a strict assessment validator');
  if (isDeepStrictEqual(current, workflowValidator) &&
      existing.options?.validationLevel === 'strict' && existing.options?.validationAction === 'error') {
    // A previous attempt may have completed collMod before its migration history record was written.
  } else if (isDeepStrictEqual(current, GRADE_ASSESSMENT_VALIDATOR) &&
      existing.options?.validationLevel === 'strict' && existing.options?.validationAction === 'error') {
    await db.command({
      collMod: 'tenant_grade_assessments',
      validator: workflowValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  } else {
    throw new Error('Academic grade workflow migration requires the exact Phase 43 strict assessment validator');
  }
  await db.collection('tenant_grade_assessments').createIndex(
    { tenantId: 1, courseOfferingId: 1, status: 1, updatedAt: -1 },
    { name: 'tenant_grade_assessment_workflow_list' },
  );
}
