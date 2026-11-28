import { Db, Document, MongoServerError } from 'mongodb';

export const TENANT_MEMBERSHIP_MIGRATION_VERSION = '202611280001';
export const TENANT_MEMBERSHIPS_COLLECTION = 'tenant_memberships';

const tenantMembershipValidator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['tenantId', 'actorId', 'membershipId', 'status', 'roleIds'],
    properties: {
      tenantId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      actorId: { bsonType: 'string', minLength: 1, maxLength: 256 },
      membershipId: { bsonType: 'string', minLength: 1, maxLength: 128 },
      status: { enum: ['ACTIVE', 'SUSPENDED', 'REVOKED'] },
      roleIds: {
        bsonType: 'array',
        items: { bsonType: 'string', minLength: 1, maxLength: 128 },
      },
      validFrom: { bsonType: 'date' },
      validUntil: { bsonType: 'date' },
    },
    additionalProperties: true,
  },
};

function boundedString(field: string, maxLength: number) {
  return {
    $cond: [
      { $eq: [{ $type: field }, 'string'] },
      {
        $and: [
          { $gt: [{ $strLenCP: field }, 0] },
          { $lte: [{ $strLenCP: field }, maxLength] },
        ],
      },
      false,
    ],
  };
}

function validRoleArray() {
  return {
    $cond: [
      { $isArray: '$roleIds' },
      {
        $allElementsTrue: {
          $map: {
            input: '$roleIds',
            as: 'roleId',
            in: {
              $cond: [
                { $eq: [{ $type: '$$roleId' }, 'string'] },
                {
                  $and: [
                    { $gt: [{ $strLenCP: '$$roleId' }, 0] },
                    { $lte: [{ $strLenCP: '$$roleId' }, 128] },
                  ],
                },
                false,
              ],
            },
          },
        },
      },
      false,
    ],
  };
}

async function assertExistingMembershipsValid(db: Db): Promise<void> {
  const memberships = db.collection(TENANT_MEMBERSHIPS_COLLECTION);
  const validFields = [
    boundedString('$tenantId', 128),
    boundedString('$actorId', 256),
    boundedString('$membershipId', 128),
    { $in: ['$status', ['ACTIVE', 'SUSPENDED', 'REVOKED']] },
    validRoleArray(),
    { $in: [{ $type: '$validFrom' }, ['missing', 'date']] },
    { $in: [{ $type: '$validUntil' }, ['missing', 'date']] },
  ];
  const invalid = await memberships.findOne({
    $expr: { $not: [{ $and: validFields }] },
  });
  if (invalid) {
    throw new Error(
      'Tenant membership migration blocked: existing records violate the required membership schema; repair records before retrying',
    );
  }
}

async function assertNoDuplicateKeys(
  db: Db,
  match: Document,
  groupBy: Document,
  description: string,
): Promise<void> {
  const duplicates = await db.collection(TENANT_MEMBERSHIPS_COLLECTION).aggregate([
    { $match: match },
    { $group: { _id: groupBy, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 1 },
  ]).toArray();
  if (duplicates.length > 0) {
    throw new Error(
      `Tenant membership migration blocked: duplicate ${description} detected; resolve duplicates before retrying`,
    );
  }
}

async function ensureMembershipCollection(db: Db): Promise<boolean> {
  const exists = await db.listCollections(
    { name: TENANT_MEMBERSHIPS_COLLECTION },
    { nameOnly: true },
  ).hasNext();

  if (!exists) {
    try {
      await db.createCollection(TENANT_MEMBERSHIPS_COLLECTION, {
        validator: tenantMembershipValidator,
        validationLevel: 'strict',
        validationAction: 'error',
      });
      return true;
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 48) throw error;
      // Another migration runner created it concurrently; validate it below.
    }
  }
  return false;
}

export async function applyTenantMembershipSchemaMigration(db: Db): Promise<void> {
  const created = await ensureMembershipCollection(db);
  await assertExistingMembershipsValid(db);
  await assertNoDuplicateKeys(
    db,
    { status: 'ACTIVE' },
    { tenantId: '$tenantId', actorId: '$actorId' },
    'active membership per tenant and actor',
  );
  await assertNoDuplicateKeys(
    db,
    {},
    { tenantId: '$tenantId', membershipId: '$membershipId' },
    'membership identifier within a tenant',
  );

  if (!created) {
    await db.command({
      collMod: TENANT_MEMBERSHIPS_COLLECTION,
      validator: tenantMembershipValidator,
      validationLevel: 'strict',
      validationAction: 'error',
    });
  }

  const memberships = db.collection(TENANT_MEMBERSHIPS_COLLECTION);
  await memberships.createIndex(
    { tenantId: 1, actorId: 1, status: 1 },
    { name: 'tenant_memberships_tenant_actor_status' },
  );
  await memberships.createIndex(
    { tenantId: 1, membershipId: 1 },
    { name: 'tenant_memberships_tenant_membership_unique', unique: true },
  );
  await memberships.createIndex(
    { tenantId: 1, actorId: 1 },
    {
      name: 'tenant_memberships_one_active_per_actor_unique',
      unique: true,
      partialFilterExpression: { status: 'ACTIVE' },
    },
  );
}
