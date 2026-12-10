import { randomUUID } from 'node:crypto';
import { createServer, connect } from 'node:net';
import { MongoClient, MongoClientOptions } from 'mongodb';
import * as os from 'node:os';
import { MongoDatabaseService } from './mongo-database.service';
import { GradebookService } from '../academic/gradebook.service';
import { AuditEventService } from '../security/audit-event.service';
import { TenantDocument } from './tenant-scoped-collection';
import { TenantRequestContext } from '../security/tenant-request-context';
import { createAuditIntegrityHash } from '../security/audit-event-integrity';
import { TenantAuditEvent, TenantAuditEventPayload } from '../security/audit-event.types';

const replicaSetUri = process.env.MONGODB_REPLICA_SET_URI?.trim();
const replicaSetDescribe = replicaSetUri ? describe : describe.skip;

function createTestMongoClient(uri: string, options: MongoClientOptions = {}): MongoClient {
  return new MongoClient(uri, { ...options, runtimeAdapters: { os } });
}

async function waitForReplicaSetPrimary(uri: string): Promise<void> {
  const client = createTestMongoClient(uri, { serverSelectionTimeoutMS: 2000 });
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

  it('recovers tenant transactions after a three-node replica-set primary election', async () => {
    const client = createTestMongoClient(replicaSetUri!, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    try {
      const admin = client.db('admin');
      const before = await admin.command({ hello: 1 });
      expect(before.isWritablePrimary).toBe(true);
      const initialStatus = await admin.command({ replSetGetStatus: 1 });
      expect(initialStatus.members).toHaveLength(3);
      expect(initialStatus.members.every((member: { health: number }) => member.health === 1)).toBe(true);
      const previousPrimary = before.primary as string;
      expect(previousPrimary).toBeTruthy();

      // Target the advertised primary directly so driver topology selection cannot
      // redirect the stepdown command to a different member.
      const directPrimary = createTestMongoClient(`mongodb://${previousPrimary}/?directConnection=true`, {
        serverSelectionTimeoutMS: 3000,
      });
      await directPrimary.connect();
      try {
        await directPrimary.db('admin').command({ replSetStepDown: 60, force: true }).catch(() => undefined);
      } finally {
        await directPrimary.close().catch(() => undefined);
      }

      // Connect directly to a surviving member. A replica-set URI cannot complete
      // initial server selection while the set temporarily has no writable primary.
      const survivingMember = initialStatus.members.find(
        (member: { name: string }) => member.name !== previousPrimary,
      ) as { name: string } | undefined;
      expect(survivingMember).toBeDefined();
      const recoveryClient = createTestMongoClient(
        `mongodb://${survivingMember!.name}/?directConnection=true`,
        { serverSelectionTimeoutMS: 5000 },
      );
      await recoveryClient.connect();
      const recoveryAdmin = recoveryClient.db('admin');
      let electedPrimary: string | undefined;
      const deadline = Date.now() + 30000;
      while (Date.now() < deadline) {
        try {
          const hello = await recoveryAdmin.command({ hello: 1 });
          if (hello.primary && hello.primary !== previousPrimary) {
            electedPrimary = hello.primary as string;
            break;
          }
        } catch {
          // The selected surviving member may be restarting during the election.
        }
        await new Promise(resolve => setTimeout(resolve, 250));
      }
      await recoveryClient.close();
      expect(electedPrimary).toBeDefined();

      const entryId = randomUUID();
      const auditId = randomUUID();
      const scores = database.tenantCollection<IntegrationGradeEntry>('tenant_grade_entries', tenant);
      const event = buildAuditEvent(tenant, 'integration.primary_election_recovery', entryId, auditId);

      await database.withTenantTransaction(async session => {
        await scores.updateOne(
          { entryId },
          {
            $setOnInsert: {
              entryId,
              assessmentId: randomUUID(),
              enrollmentId: randomUUID(),
              score: 91,
              status: 'DRAFT',
            },
          },
          { upsert: true, session },
        );
        await database.appendTenantAuditEvent(event, tenant, session);
      });

      expect(await scores.findOne({ entryId })).not.toBeNull();
      const audit = database.tenantCollection<TenantDocument & TenantAuditEvent>('tenant_audit_events', tenant);
      expect(await audit.findOne({ eventId: event.eventId })).not.toBeNull();
      const finalStatus = await admin.command({ replSetGetStatus: 1 });
      expect(finalStatus.members.filter((member: { health: number }) => member.health === 1)).toHaveLength(3);
    } finally {
      await client.close();
    }
  }, 60000);

  it('retries an in-flight score-and-audit transaction after its primary steps down', async () => {
    const topologyClient = createTestMongoClient(replicaSetUri!, { serverSelectionTimeoutMS: 5000 });
    await topologyClient.connect();
    const admin = topologyClient.db('admin');
    const initialHello = await admin.command({ hello: 1 });
    const previousPrimary = initialHello.primary as string;
    expect(previousPrimary).toBeTruthy();
    const status = await admin.command({ replSetGetStatus: 1 });
    expect(status.members).toHaveLength(3);
    expect(status.members.every((member: { health: number }) => member.health === 1)).toBe(true);
    const survivor = status.members.find((member: { name: string }) => member.name !== previousPrimary) as
      { name: string } | undefined;
    expect(survivor).toBeDefined();

    const directPrimary = createTestMongoClient(`mongodb://${previousPrimary}/?directConnection=true`, {
      serverSelectionTimeoutMS: 5000,
    });
    const directSurvivor = createTestMongoClient(`mongodb://${survivor!.name}/?directConnection=true`, {
      serverSelectionTimeoutMS: 5000,
    });
    await Promise.all([directPrimary.connect(), directSurvivor.connect()]);
    const entryId = randomUUID();
    const assessmentId = randomUUID();
    const enrollmentId = randomUUID();
    const scores = database.tenantCollection<IntegrationGradeEntry>('tenant_grade_entries', tenant);
    const audits = database.tenantCollection<TenantDocument & TenantAuditEvent>('tenant_audit_events', tenant);
    const event = buildAuditEvent(tenant, 'integration.inflight_primary_stepdown_retry', entryId, randomUUID());
    let callbackAttempts = 0;
    let stepdownStarted = false;

    try {
      await database.withTenantTransaction(async session => {
        callbackAttempts += 1;
        await scores.updateOne(
          { entryId },
          {
            $setOnInsert: {
              entryId,
              assessmentId,
              enrollmentId,
              score: 96,
              status: 'DRAFT',
            },
          },
          { upsert: true, session },
        );

        if (!stepdownStarted) {
          stepdownStarted = true;
          // Step down the exact primary that owns this in-flight transaction.
          // The transaction's next operation must encounter the interrupted
          // primary; the driver's withTransaction implementation must retry it.
          void directPrimary.db('admin')
            .command({ replSetStepDown: 60, force: true })
            .catch(() => undefined);

          const deadline = Date.now() + 30000;
          let electedPrimary: string | undefined;
          while (Date.now() < deadline) {
            try {
              const hello = await directSurvivor.db('admin').command({ hello: 1 });
              if (hello.primary && hello.primary !== previousPrimary) {
                electedPrimary = hello.primary as string;
                break;
              }
            } catch {
              // The selected secondary may briefly be unavailable during election.
            }
            await new Promise(resolve => setTimeout(resolve, 250));
          }
          expect(electedPrimary).toBeDefined();
        }

        await database.appendTenantAuditEvent(event, tenant, session);
      });

      expect(callbackAttempts).toBeGreaterThanOrEqual(2);
      expect(await scores.findOne({ entryId })).toMatchObject({
        entryId,
        assessmentId,
        enrollmentId,
        score: 96,
        status: 'DRAFT',
      });
      expect(await audits.countDocuments({ eventId: event.eventId })).toBe(1);
      const finalStatus = await admin.command({ replSetGetStatus: 1 });
      expect(finalStatus.members.filter((member: { health: number }) => member.health === 1)).toHaveLength(3);
    } finally {
      await Promise.all([
        topologyClient.close().catch(() => undefined),
        directPrimary.close().catch(() => undefined),
        directSurvivor.close().catch(() => undefined),
      ]);
    }
  }, 90000);

  it('retries commit after the connection is dropped during commitTransaction', async () => {
    const client = createTestMongoClient(replicaSetUri!, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    const admin = client.db('admin');
    const entryId = randomUUID();
    const assessmentId = randomUUID();
    const enrollmentId = randomUUID();
    const scores = database.tenantCollection<IntegrationGradeEntry>('tenant_grade_entries', tenant);
    const audits = database.tenantCollection<TenantDocument & TenantAuditEvent>('tenant_audit_events', tenant);
    const event = buildAuditEvent(tenant, 'integration.commit_connection_loss_retry', entryId, randomUUID());
    let callbackAttempts = 0;
    let failpointEnabled = false;

    try {
      // Drop the server connection for exactly one commitTransaction command.
      // The client receives a network error with an unknown commit outcome and
      // must retry commit rather than replay the transaction callback.
      await admin.command({
        configureFailPoint: 'failCommand',
        mode: { times: 1 },
        data: {
          failCommands: ['commitTransaction'],
          closeConnection: true,
        },
      });
      failpointEnabled = true;

      await database.withTenantTransaction(async session => {
        callbackAttempts += 1;
        await scores.updateOne(
          { entryId },
          {
            $setOnInsert: {
              entryId,
              assessmentId,
              enrollmentId,
              score: 98,
              status: 'DRAFT',
            },
          },
          { upsert: true, session },
        );
        await database.appendTenantAuditEvent(event, tenant, session);
      });

      expect(callbackAttempts).toBe(1);
      expect(await scores.findOne({ entryId })).toMatchObject({
        entryId,
        assessmentId,
        enrollmentId,
        score: 98,
        status: 'DRAFT',
      });
      expect(await audits.countDocuments({ eventId: event.eventId })).toBe(1);
    } finally {
      if (failpointEnabled) {
        await admin.command({ configureFailPoint: 'failCommand', mode: 'off' }).catch(() => undefined);
      }
      await client.close();
    }
  }, 60000);

  it('retries an unknown transaction commit result without rerunning the transaction callback', async () => {
    const client = createTestMongoClient(replicaSetUri!, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    const admin = client.db('admin');
    const entryId = randomUUID();
    const assessmentId = randomUUID();
    const enrollmentId = randomUUID();
    const scores = database.tenantCollection<IntegrationGradeEntry>('tenant_grade_entries', tenant);
    const audits = database.tenantCollection<TenantDocument & TenantAuditEvent>('tenant_audit_events', tenant);
    const event = buildAuditEvent(tenant, 'integration.unknown_commit_result_retry', entryId, randomUUID());
    let callbackAttempts = 0;
    let failpointEnabled = false;

    try {
      // Inject one server-labelled ambiguous commit response. The driver should
      // retry commitTransaction, not replay the transaction callback.
      await admin.command({
        configureFailPoint: 'failCommand',
        mode: { times: 1 },
        data: {
          failCommands: ['commitTransaction'],
          errorCode: 2,
          errorLabels: ['UnknownTransactionCommitResult'],
        },
      });
      failpointEnabled = true;

      await database.withTenantTransaction(async session => {
        callbackAttempts += 1;
        await scores.updateOne(
          { entryId },
          {
            $setOnInsert: {
              entryId,
              assessmentId,
              enrollmentId,
              score: 97,
              status: 'DRAFT',
            },
          },
          { upsert: true, session },
        );
        await database.appendTenantAuditEvent(event, tenant, session);
      });

      expect(callbackAttempts).toBe(1);
      expect(await scores.findOne({ entryId })).toMatchObject({
        entryId,
        assessmentId,
        enrollmentId,
        score: 97,
        status: 'DRAFT',
      });
      expect(await audits.countDocuments({ eventId: event.eventId })).toBe(1);
    } finally {
      if (failpointEnabled) {
        await admin.command({ configureFailPoint: 'failCommand', mode: 'off' }).catch(() => undefined);
      }
      await client.close();
    }
  }, 60000);

  it('retries the complete score-and-audit transaction after a transient write conflict', async () => {
    const client = createTestMongoClient(replicaSetUri!, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    const admin = client.db('admin');
    const entryId = randomUUID();
    const auditId = randomUUID();
    const assessmentId = randomUUID();
    const enrollmentId = randomUUID();
    const scores = database.tenantCollection<IntegrationGradeEntry>('tenant_grade_entries', tenant);
    const audits = database.tenantCollection<TenantDocument & TenantAuditEvent>('tenant_audit_events', tenant);
    const event = buildAuditEvent(tenant, 'integration.transient_transaction_retry', entryId, auditId);
    let callbackAttempts = 0;
    let failpointEnabled = false;

    try {
      // MongoDB's test-only failCommand failpoint injects one labelled transient
      // write conflict into the audit insert, after the score update has run.
      await admin.command({
        configureFailPoint: 'failCommand',
        mode: { times: 1 },
        data: {
          failCommands: ['insert'],
          errorCode: 112,
          errorLabels: ['TransientTransactionError'],
        },
      });
      failpointEnabled = true;

      await database.withTenantTransaction(async session => {
        callbackAttempts += 1;
        await scores.updateOne(
          { entryId },
          {
            $setOnInsert: {
              entryId,
              assessmentId,
              enrollmentId,
              score: 94,
              status: 'DRAFT',
            },
          },
          { upsert: true, session },
        );
        await database.appendTenantAuditEvent(event, tenant, session);
      });

      expect(callbackAttempts).toBeGreaterThanOrEqual(2);
      expect(await scores.findOne({ entryId })).toMatchObject({
        entryId,
        assessmentId,
        enrollmentId,
        score: 94,
        status: 'DRAFT',
      });
      expect(await audits.countDocuments({ eventId: event.eventId })).toBe(1);
    } finally {
      if (failpointEnabled) {
        await admin.command({ configureFailPoint: 'failCommand', mode: 'off' }).catch(() => undefined);
      }
      await client.close();
    }
  }, 60000);

  it('retries commit after the server commits but the client loses the commit acknowledgement', async () => {
    const topologyClient = createTestMongoClient(replicaSetUri!, { serverSelectionTimeoutMS: 5000 });
    await topologyClient.connect();
    const primary = (await topologyClient.db('admin').command({ hello: 1 })).primary as string;
    expect(primary).toBeTruthy();
    const [targetHost, targetPortText] = primary.split(':');
    const targetPort = Number(targetPortText);
    expect(Number.isInteger(targetPort)).toBe(true);

    let droppedCommitReply = false;
    const proxy = createServer(clientSocket => {
      const upstream = connect(targetPort, targetHost);
      const pendingCommitIds = new Set<number>();
      let requestBuffer = Buffer.alloc(0);
      let responseBuffer = Buffer.alloc(0);

      const closePair = () => {
        clientSocket.destroy();
        upstream.destroy();
      };
      clientSocket.on('error', closePair);
      upstream.on('error', closePair);
      clientSocket.on('close', closePair);
      upstream.on('close', closePair);

      clientSocket.on('data', chunk => {
        requestBuffer = Buffer.concat([requestBuffer, chunk]);
        while (requestBuffer.length >= 16) {
          const length = requestBuffer.readInt32LE(0);
          if (length < 16 || requestBuffer.length < length) break;
          const frame = requestBuffer.subarray(0, length);
          requestBuffer = requestBuffer.subarray(length);
          const opcode = frame.readInt32LE(12);
          if (opcode === 2013 && frame.length >= 27 && frame.readUInt8(20) === 0) {
            const documentStart = 21;
            const firstKeyStart = documentStart + 5;
            const keyEnd = frame.indexOf(0, firstKeyStart);
            if (keyEnd > firstKeyStart &&
                frame.toString('utf8', firstKeyStart, keyEnd) === 'commitTransaction') {
              pendingCommitIds.add(frame.readInt32LE(4));
            }
          }
          upstream.write(frame);
        }
      });

      upstream.on('data', chunk => {
        responseBuffer = Buffer.concat([responseBuffer, chunk]);
        while (responseBuffer.length >= 16) {
          const length = responseBuffer.readInt32LE(0);
          if (length < 16 || responseBuffer.length < length) break;
          const frame = responseBuffer.subarray(0, length);
          responseBuffer = responseBuffer.subarray(length);
          const responseTo = frame.readInt32LE(8);
          if (!droppedCommitReply && pendingCommitIds.has(responseTo)) {
            // The backend response exists: MongoDB has completed the command.
            // Drop only this reply and sever this socket pair so the driver
            // observes a network error with an unknown commit outcome.
            droppedCommitReply = true;
            closePair();
            return;
          }
          clientSocket.write(frame);
        }
      });
    });

    await new Promise<void>((resolve, reject) => {
      proxy.once('error', reject);
      proxy.listen(0, '127.0.0.1', resolve);
    });
    const address = proxy.address() as { port: number };
    const proxyUri = `mongodb://127.0.0.1:${address.port}/?directConnection=true&serverSelectionTimeoutMS=5000`;
    const originalUri = process.env.MONGODB_URI;
    const originalDatabase = process.env.MONGODB_DATABASE;
    const proxyDatabase = new MongoDatabaseService();
    const entryId = randomUUID();
    const assessmentId = randomUUID();
    const enrollmentId = randomUUID();
    const event = buildAuditEvent(tenant, 'integration.post_commit_ack_loss_retry', entryId, randomUUID());
    let callbackAttempts = 0;

    try {
      process.env.MONGODB_URI = proxyUri;
      await proxyDatabase.onModuleInit();
      const scores = proxyDatabase.tenantCollection<IntegrationGradeEntry>('tenant_grade_entries', tenant);
      await proxyDatabase.withTenantTransaction(async session => {
        callbackAttempts += 1;
        await scores.updateOne(
          { entryId },
          {
            $setOnInsert: {
              entryId,
              assessmentId,
              enrollmentId,
              score: 99,
              status: 'DRAFT',
            },
          },
          { upsert: true, session },
        );
        await proxyDatabase.appendTenantAuditEvent(event, tenant, session);
      });

      expect(droppedCommitReply).toBe(true);
      expect(callbackAttempts).toBe(1);
      expect(await database.tenantCollection<IntegrationGradeEntry>('tenant_grade_entries', tenant)
        .findOne({ entryId })).toMatchObject({
          entryId,
          assessmentId,
          enrollmentId,
          score: 99,
          status: 'DRAFT',
        });
      expect(await database.tenantCollection<TenantDocument & TenantAuditEvent>('tenant_audit_events', tenant)
        .countDocuments({ eventId: event.eventId })).toBe(1);
    } finally {
      await proxyDatabase.onModuleDestroy().catch(() => undefined);
      if (originalUri === undefined) delete process.env.MONGODB_URI;
      else process.env.MONGODB_URI = originalUri;
      if (originalDatabase === undefined) delete process.env.MONGODB_DATABASE;
      else process.env.MONGODB_DATABASE = originalDatabase;
      await new Promise<void>(resolve => proxy.close(() => resolve()));
      await topologyClient.close();
    }
  }, 90000);

  it('never commits a draft score after a concurrent assessment submission', async () => {
    const resources = database.tenantCollection<TenantDocument & {
      resourceId: string;
      resourceType: 'course_offering' | 'enrollment';
      status: 'ACTIVE';
      attributes: Record<string, string | number | boolean | null>;
    }>('tenant_resource_registry', tenant);
    const assessments = database.tenantCollection<TenantDocument & {
      assessmentId: string;
      courseOfferingId: string;
      name: string;
      maxScore: number;
      weightPercentage: number;
      status: 'OPEN' | 'SUBMITTED';
      createdBy: string;
      createdAt: Date;
      updatedAt: Date;
      submittedBy?: string;
      submittedAt?: Date;
    }>('tenant_grade_assessments', tenant);
    const entries = database.tenantCollection<TenantDocument & {
      entryId: string;
      assessmentId: string;
      courseOfferingId: string;
      enrollmentId: string;
      score: number;
      status: 'DRAFT';
    }>('tenant_grade_entries', tenant);
    const authorization = {
      evaluate: async () => ({ allowed: true, outcome: 'SUCCESS' }),
    };
    const gradebook = new GradebookService(
      database,
      authorization as never,
      tenant,
      new AuditEventService(database, tenant),
    );

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const courseOfferingId = randomUUID();
      const enrollmentId = randomUUID();
      const assessmentId = randomUUID();
      const now = new Date();

      await resources.insertOne({
        tenantId: tenant.tenantId,
        resourceId: courseOfferingId,
        resourceType: 'course_offering',
        status: 'ACTIVE',
        attributes: { code: `RACE-${attempt}` },
      });
      await resources.insertOne({
        tenantId: tenant.tenantId,
        resourceId: enrollmentId,
        resourceType: 'enrollment',
        status: 'ACTIVE',
        attributes: { parentResourceId: courseOfferingId },
      });
      await assessments.insertOne({
        tenantId: tenant.tenantId,
        assessmentId,
        courseOfferingId,
        name: 'Concurrent submission acceptance',
        maxScore: 100,
        weightPercentage: 100,
        status: 'OPEN',
        createdBy: tenant.actorId,
        createdAt: now,
        updatedAt: now,
      });

      const [scoreResult, submissionResult] = await Promise.allSettled([
        gradebook.recordDraftScore(courseOfferingId, assessmentId, enrollmentId, 82),
        gradebook.submitAssessment(courseOfferingId, assessmentId),
      ]);

      const persistedAssessment = await assessments.findOne({ assessmentId });
      const persistedEntry = await entries.findOne({ assessmentId, enrollmentId });

      expect(persistedAssessment).not.toBeNull();
      // Submission may win only if the score transaction committed first.
      if (persistedAssessment?.status === 'SUBMITTED') {
        expect(persistedEntry).not.toBeNull();
        expect(persistedEntry?.status).toBe('DRAFT');
      }
      if (scoreResult.status === 'fulfilled') expect(persistedEntry).not.toBeNull();
      if (submissionResult.status === 'fulfilled') {
        expect(persistedAssessment?.status).toBe('SUBMITTED');
        expect(persistedEntry).not.toBeNull();
      }
      // A rejected submission must leave the assessment OPEN; the score may then commit.
      if (submissionResult.status === 'rejected') {
        expect(persistedAssessment?.status).toBe('OPEN');
      }
    }
  }, 60000);

});
