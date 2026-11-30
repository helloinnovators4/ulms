import { Db, Document } from 'mongodb';
import { STUDENT_IDENTITY_LINKS_COLLECTION } from './student-identity-links-20261130';

export const STUDENT_IDENTITY_LINK_REVOCATION_MIGRATION_VERSION = '202611300010';

const validator: Document = {
  $and: [
    {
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
          revocationReason: { bsonType: 'string', minLength: 1, maxLength: 500 },
        },
      },
    },
    {
      $or: [
        { status: 'ACTIVE', revokedAt: { $exists: false }, revokedBy: { $exists: false }, revocationReason: { $exists: false } },
        { status: 'REVOKED', revokedAt: { $type: 'date' }, revokedBy: { $type: 'string' }, revocationReason: { $type: 'string' } },
      ],
    },
  ],
};

function validString(field: string, max: number) {
  return { $cond: [{ $eq: [{ $type: field }, 'string'] }, { $and: [
    { $gt: [{ $strLenCP: field }, 0] }, { $lte: [{ $strLenCP: field }, max] },
  ] }, false] };
}

export async function applyStudentIdentityLinkRevocationMigration(db: Db): Promise<void> {
  const exists = await db.listCollections({ name: STUDENT_IDENTITY_LINKS_COLLECTION }, { nameOnly: true }).hasNext();
  if (!exists) throw new Error('Student identity-link revocation migration blocked: base identity-link collection is missing');

  const invalid = await db.collection(STUDENT_IDENTITY_LINKS_COLLECTION).findOne({
    $expr: {
      $not: [{
        $and: [
          validString('$tenantId', 128),
          validString('$actorId', 256),
          validString('$membershipId', 128),
          validString('$linkedBy', 256),
          { $regexMatch: { input: { $ifNull: ['$studentResourceId', ''] }, regex: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' } },
          { $eq: [{ $type: '$linkedAt' }, 'date'] },
          {
            $cond: [
              { $eq: ['$status', 'ACTIVE'] },
              { $and: [
                { $eq: [{ $type: '$revokedAt' }, 'missing'] },
                { $eq: [{ $type: '$revokedBy' }, 'missing'] },
                { $eq: [{ $type: '$revocationReason' }, 'missing'] },
              ] },
              { $and: [
                { $eq: ['$status', 'REVOKED'] },
                { $eq: [{ $type: '$revokedAt' }, 'date'] },
                validString('$revokedBy', 256),
                validString('$revocationReason', 500),
              ] },
            ],
          },
        ],
      }],
    },
  });
  if (invalid) throw new Error('Student identity-link revocation migration blocked: existing links violate the revocation lifecycle schema');

  await db.command({
    collMod: STUDENT_IDENTITY_LINKS_COLLECTION,
    validator,
    validationLevel: 'strict',
    validationAction: 'error',
  });
}
