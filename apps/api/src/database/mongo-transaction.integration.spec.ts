import { randomUUID } from 'node:crypto';
import { MongoClient } from 'mongodb';
import { MongoDatabaseService } from './mongo-database.service';
import { TenantDocument } from './tenant-scoped-collection';
import { TenantRequestContext } from '../security/tenant-request-context';
import { createAuditIntegrityHash } from '../security/audit-event-integrity';
import { TenantAuditEvent, TenantAuditEventPayload } from '../security/audit-event.types';

const replicaSetUri = process.env.MONGODB_REPLICA_SET_URI?.trim();
const replicaSetDescribe = replicaSetUri ? describe : describe.skip;

async function waitForReplicaSetPrimary(uri: string): Promise<void> {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
  await client.connect();
  try {
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline) {
      try {
        const hello = await client.db('admin').command({ hello: 1 });
        if (hello.isWritablePrimary === true) return;
      } catch {
        // The replica-set election may not have completed yet.
      }
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    throw new Error('MongoDB replica set did not elect a writable primary within 20 seconds');
  } finally {
    await client.close();
  }
}

function buildAuditEvent(
  context: TenantRequestContext,
  action: string,
  resourceId: string,
  documentId: string,
): TenantAuditEvent & { _id: string } {
  const payload: TenantAuditEventPayload = {
    schemaVersion: 1,
    eventId: randomUUID(),
    occurredAt: new Date(),
    tenantId: context.tenantId,
    actorId: context.actorId,
    membershipId: context.membershipId,
    action,
    resourceType: 'grade_entry',
    resourceId,
    outcome: 'SUCCESS',
  };
  return {
    ...payload,
    integrityHash: createAuditIntegrityHash(payload),
    _id: documentId,
  };
}

interface IntegrationGradeEntry extends TenantDocument {
  entryId: string;
  assessmentId: string;
  enrollmentId: string;
  score: number;
  status: 'DRAFT';
}

replicaSetDescribe('MongoDB replica-set transaction acceptance', () => {
  const database = new MongoDatabaseService();
  const tenant = new TenantRequestContext();
  const originalUri = process.env.MONGODB_URI;
  const originalDatabase = process.env.MONGODB_DATABASE;

  beforeAll(async () => {
    await waitForReplicaSetPrimary(replicaSetUri!);
    process.env.MONGODB_URI = replicaSetUri!;
    process.env.MONGODB_DATABASE = `ulms_replica_acceptance_${randomUUID().replace(/-/g, '')}`;
    await database.onModuleInit();
    tenant.establishVerifiedMembership({
      actorId: 'replica-integration-actor',
      tenantId: 'replica-integration-tenant',
      membershipId: 'replica-integration-membership',
      roleIds: ['lecturer'],
    });
  }, 30000);

  afterAll(async () => {
    await database.onModuleDestroy();
    if (originalUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = originalUri;
    if (originalDatabase === undefined) delete process.env.MONGODB_DATABASE;
    else process.env.MONGODB_DATABASE = originalDatabase;
  });

  it('aborts a tenant-scoped score upsert when its transaction-bound audit insert fails', async () => {
    const entryId = randomUUID();
    const duplicateAuditDocumentId = randomUUID();
    const auditCollection = database.tenantCollection<TenantDocument & TenantAuditEvent>(
      'tenant_audit_events',
      tenant,
    );
    const scoreCollection = database.tenantCollection<IntegrationGradeEntry>(
      'tenant_grade_entries',
      tenant,
    );

    const committedAudit = buildAuditEvent(
      tenant,
      'integration.seed',
      entryId,
      duplicateAuditDocumentId,
    );
    await database.appendTenantAuditEvent(committedAudit, tenant);

    const conflictingAudit = buildAuditEvent(
      tenant,
      'integration.conflict',
      entryId,
      duplicateAuditDocumentId,
    );

    await expect(database.withTenantTransaction(async session => {
      await scoreCollection.updateOne(
        { entryId },
        {
          $setOnInsert: {
            entryId,
            assessmentId: randomUUID(),
            enrollmentId: randomUUID(),
            score: 88,
            status: 'DRAFT',
          },
        },
        { upsert: true, session },
      );
      // The duplicate _id forces a real MongoDB insert failure inside the transaction.
      await database.appendTenantAuditEvent(conflictingAudit, tenant, session);
    })).rejects.toThrow();

    expect(await scoreCollection.findOne({ entryId })).toBeNull();
    expect(await auditCollection.findOne({ eventId: committedAudit.eventId })).not.toBeNull();
    expect(await auditCollection.findOne({ eventId: conflictingAudit.eventId })).toBeNull();
  }, 30000);
});
