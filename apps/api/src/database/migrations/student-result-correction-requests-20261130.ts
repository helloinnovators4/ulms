import { Db, Document, MongoServerError } from 'mongodb';

export const STUDENT_RESULT_CORRECTION_REQUEST_MIGRATION_VERSION = '202611300011';
export const STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION = 'tenant_student_result_correction_requests';

export const STUDENT_RESULT_CORRECTION_REQUEST_VALIDATOR: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['tenantId', 'requestId', 'studentResourceId', 'courseOfferingId', 'snapshotId', 'sourceHash',
      'requestType', 'statement', 'idempotencyKey', 'status', 'submittedAt', 'submittedBy'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      requestId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      studentResourceId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      courseOfferingId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      snapshotId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      sourceHash: { bsonType: 'string', pattern: '^[a-f0-9]{64}$' },
      requestType: { enum: ['RESULT_QUERY', 'MARKING_REVIEW', 'RECORD_CORRECTION'] },
      statement: { bsonType: 'string', minLength: 1, maxLength: 4000 },
      idempotencyKey: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      status: { enum: ['SUBMITTED'] },
      submittedAt: { bsonType: 'date' },
      submittedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
    },
  },
};

async function assertNoDuplicates(db: Db, group: Document, label: string): Promise<void> {
  const rows = await db.collection(STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION).aggregate([
    { $group: { _id: group, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 1 },
  ]).toArray();
  if (rows.length) throw new Error(`Student result-correction migration blocked: duplicate ${label}`);
}

export async function applyStudentResultCorrectionRequestMigration(db: Db): Promise<void> {
  const exists = await db.listCollections({ name: STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION }, { nameOnly: true }).hasNext();
  let created = false;
  if (!exists) {
    try {
      await db.createCollection(STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION, {
        validator: STUDENT_RESULT_CORRECTION_REQUEST_VALIDATOR,
        validationLevel: 'strict',
        validationAction: 'error',
      });
      created = true;
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
    }
  }
  const collection = db.collection(STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION);
  if (!created) {
    const invalid = await collection.findOne({
      $expr: { $not: [{ $and: [
        ...['tenantId','submittedBy','statement'].map((field) => ({
          $cond: [{ $eq: [{ $type: `$${field}` }, 'string'] }, {
            $and: [{ $gt: [{ $strLenCP: `$${field}` }, 0] },
              { $lte: [{ $strLenCP: `$${field}` }, field === 'statement' ? 4000 : field === 'tenantId' ? 128 : 256] }],
          }, false],
        })),
        ...['requestId','studentResourceId','courseOfferingId','snapshotId','idempotencyKey'].map((field) => ({
          $regexMatch: { input: { $ifNull: [`$${field}`, ''] }, regex: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
        })),
        { $regexMatch: { input: { $ifNull: ['$sourceHash', ''] }, regex: '^[a-f0-9]{64}$' } },
        { $in: ['$requestType', ['RESULT_QUERY','MARKING_REVIEW','RECORD_CORRECTION']] },
        { $eq: ['$status', 'SUBMITTED'] },
        { $eq: [{ $type: '$submittedAt' }, 'date'] },
      ] }] },
    });
    if (invalid) throw new Error('Student result-correction migration blocked: existing records violate the required schema');
    await assertNoDuplicates(db, { tenantId: '$tenantId', requestId: '$requestId' }, 'request identifiers');
    await assertNoDuplicates(db, { tenantId: '$tenantId', studentResourceId: '$studentResourceId', idempotencyKey: '$idempotencyKey' }, 'student idempotency keys');
    await db.command({ collMod: STUDENT_RESULT_CORRECTION_REQUESTS_COLLECTION,
      validator: STUDENT_RESULT_CORRECTION_REQUEST_VALIDATOR, validationLevel: 'strict', validationAction: 'error' });
  }
  await collection.createIndex({ tenantId: 1, requestId: 1 }, { name: 'tenant_student_result_correction_request_id_unique', unique: true });
  await collection.createIndex({ tenantId: 1, studentResourceId: 1, idempotencyKey: 1 },
    { name: 'tenant_student_result_correction_student_idempotency_unique', unique: true });
  await collection.createIndex({ tenantId: 1, status: 1, submittedAt: -1 },
    { name: 'tenant_student_result_correction_queue' });
}
