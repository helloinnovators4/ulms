import { Db, Document, MongoServerError } from 'mongodb';

export const STUDENT_IDENTITY_LINK_MIGRATION_VERSION = '202611300009';
export const STUDENT_IDENTITY_LINKS_COLLECTION = 'tenant_student_identity_links';

const validator: Document = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['tenantId', 'actorId', 'membershipId', 'studentResourceId', 'status', 'linkedAt', 'linkedBy'],
    additionalProperties: false,
    properties: {
      _id: { bsonType: 'objectId' },
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      actorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      membershipId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      studentResourceId: { bsonType: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' },
      status: { enum: ['ACTIVE', 'REVOKED'] },
      linkedAt: { bsonType: 'date' },
      linkedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
      revokedAt: { bsonType: 'date' },
      revokedBy: { bsonType: 'string', minLength: 1, maxLength: 256 },
    },
  },
};

function validString(field: string, max: number) {
  return { $cond: [{ $eq: [{ $type: field }, 'string'] }, { $and: [
    { $gt: [{ $strLenCP: field }, 0] }, { $lte: [{ $strLenCP: field }, max] },
  ] }, false] };
}

async function assertExistingLinksValid(db: Db): Promise<void> {
  const invalid = await db.collection(STUDENT_IDENTITY_LINKS_COLLECTION).findOne({
    $expr: { $not: [{ $and: [
      validString('$tenantId', 128), validString('$actorId', 256),
      validString('$membershipId', 128), validString('$linkedBy', 256),
      { $regexMatch: { input: { $ifNull: ['$studentResourceId', ''] }, regex: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' } },
      { $in: ['$status', ['ACTIVE', 'REVOKED']] },
      { $eq: [{ $type: '$linkedAt' }, 'date'] },
      { $in: [{ $type: '$revokedAt' }, ['missing', 'date']] },
      { $in: [{ $type: '$revokedBy' }, ['missing', 'string']] },
    ] }] },
  });
  if (invalid) throw new Error('Student identity-link migration blocked: existing records violate the required schema');
}

async function assertNoDuplicates(db: Db, groupBy: Document, description: string): Promise<void> {
  const duplicates = await db.collection(STUDENT_IDENTITY_LINKS_COLLECTION).aggregate([
    { $match: { status: 'ACTIVE' } },
    { $group: { _id: groupBy, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 1 },
  ]).toArray();
  if (duplicates.length) throw new Error(`Student identity-link migration blocked: duplicate active ${description}`);
}

export async function applyStudentIdentityLinkMigration(db: Db): Promise<void> {
  const exists = await db.listCollections({ name: STUDENT_IDENTITY_LINKS_COLLECTION }, { nameOnly: true }).hasNext();
  let created = false;
  if (!exists) {
    try {
      await db.createCollection(STUDENT_IDENTITY_LINKS_COLLECTION, {
        validator, validationLevel: 'strict', validationAction: 'error',
      });
      created = true;
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
    }
  }
  if (!created) {
    await assertExistingLinksValid(db);
    await assertNoDuplicates(db, { tenantId: '$tenantId', actorId: '$actorId', membershipId: '$membershipId' }, 'account-to-student links');
    await assertNoDuplicates(db, { tenantId: '$tenantId', studentResourceId: '$studentResourceId' }, 'student account assignments');
    await db.command({ collMod: STUDENT_IDENTITY_LINKS_COLLECTION, validator, validationLevel: 'strict', validationAction: 'error' });
  }
  const links = db.collection(STUDENT_IDENTITY_LINKS_COLLECTION);
  await links.createIndex({ tenantId: 1, actorId: 1, membershipId: 1, status: 1 },
    { name: 'tenant_student_identity_actor_active_unique', unique: true, partialFilterExpression: { status: 'ACTIVE' } });
  await links.createIndex({ tenantId: 1, studentResourceId: 1, status: 1 },
    { name: 'tenant_student_identity_student_active_unique', unique: true, partialFilterExpression: { status: 'ACTIVE' } });
}
