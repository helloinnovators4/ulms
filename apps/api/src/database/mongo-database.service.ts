import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ClientSession, Collection, Db, MongoClient } from 'mongodb';
import { randomUUID } from 'node:crypto';
import * as os from 'node:os';
import { TenantDocument, TenantScopedCollection } from './tenant-scoped-collection';
import { TenantRequestContext } from '../security/tenant-request-context';
import { resolveMongoDatabaseName } from './mongo-database-config';
import { TenantAuditEvent } from '../security/audit-event.types';
import { PlatformAuditEvent, isPlatformAdminTargetValid } from '../security/platform-audit-event.types';
import { createAuditIntegrityHash, verifyAuditIntegrity } from '../security/audit-event-integrity';
import { CourseResultReleaseEvent, CourseResultReleaseState, createCourseResultReleaseIntegrityHash } from '../academic/course-result-release.types';
import { verifyPlatformAuditIntegrity } from '../security/platform-audit-event-integrity';
import { PlatformAdminPermission, isHighImpactPlatformOperation } from '../security/platform-admin-authorization.types';
import { PlatformAdminOperation, PlatformAdminTargetType } from '../security/platform-audit-event.types';
import { AuthorizationDecisionInput, AuthorizationPolicyRule } from '../security/authorization.types';
import { isSafeDemoDataAttributeKey } from '../security/platform-demo-data.types';

export type TenantInstitutionalResourceType = 'institution' | 'campus' | 'faculty' | 'department' | 'program' | 'academic_year' | 'term' | 'course' | 'course_offering' | 'enrollment' | 'student';
export interface TenantInstitutionalResourceRecord extends TenantDocument {
  resourceId: string;
  resourceType: TenantInstitutionalResourceType;
  status: 'ACTIVE' | 'ARCHIVED';
  attributes: Record<string, string | number | boolean | null>;
}

export interface TenantMembershipRecord extends TenantDocument {
  actorId: string; membershipId: string; status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  roleIds: string[]; validFrom?: Date; validUntil?: Date;
}

/**
 * Recognise duplicate-key failures at the persistence boundary so domain services
 * do not need a runtime dependency on the MongoDB driver.
 */
export function isMongoDuplicateKeyError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const code = Object.getOwnPropertyDescriptor(error, 'code')?.value;
  return typeof code === 'number' && code === 11000;
}

@Injectable()
export class MongoDatabaseService implements OnModuleInit, OnModuleDestroy {
  #client?: MongoClient;
  #database?: Db;

  // Unit tests may supply in-memory MongoDB doubles through these setters.
  // They deliberately have no getters, and reject use outside NODE_ENV=test.
  private set client(value: MongoClient | undefined) {
    if (process.env.NODE_ENV !== 'test') {
      throw new Error('MongoDB client test injection is disabled outside the test environment');
    }
    this.#client = value;
  }

  private set database(value: Db | undefined) {
    if (process.env.NODE_ENV !== 'test') {
      throw new Error('MongoDB database test injection is disabled outside the test environment');
    }
    this.#database = value;
  }

  get isReady(): boolean { return this.#database !== undefined; }

  async checkReady(): Promise<boolean> {
    if (!this.#database) return false;
    try { await this.#database.command({ ping: 1 }); return true; } catch { return false; }
  }

  async onModuleInit(): Promise<void> {
    const uri = process.env.MONGODB_URI?.trim();
    if (!uri) {
      if (process.env.NODE_ENV === 'production') throw new Error('MONGODB_URI is required in production');
      return;
    }
    if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
      throw new Error('MONGODB_URI must use mongodb:// or mongodb+srv://');
    }
    const databaseName = resolveMongoDatabaseName(uri, process.env.MONGODB_DATABASE);
    let client: MongoClient | undefined;
    try {
      client = new MongoClient(uri, {
        appName: 'ulms-api', retryWrites: true, serverSelectionTimeoutMS: 5000,
        // Jest's CommonJS runtime does not expose the driver's dynamic-import callback.
        // Inject node:os explicitly so driver 7.6+ can construct valid handshake metadata.
        runtimeAdapters: { os },
      });
      await client.connect();
      this.#client = client;
      this.#database = client.db(databaseName);
    } catch {
      if (client) await client.close().catch(() => undefined);
      // Do not attach driver errors: connection diagnostics can contain URI credentials.
      throw new Error('ULMS could not connect to MongoDB; verify database availability and configuration');
    }
  }

  private requireDatabase(): Db {
    if (!this.#database) throw new ServiceUnavailableException('Database is not configured or ready');
    return this.#database;
  }

  async replaceTenantAuthorizationPolicyWithAudit(input: {
    policy: AuthorizationPolicyRule & {
      tenantId: string; status: 'ACTIVE' | 'DISABLED'; validFrom: Date; validUntil: Date;
    };
    event: PlatformAuditEvent;
  }): Promise<void> {
    const policy = input.policy;
    if (!policy || typeof policy.tenantId !== 'string' || !policy.tenantId.trim() || policy.tenantId.length > 128 ||
      typeof policy.id !== 'string' || !policy.id.trim() || policy.id.length > 128 ||
      (policy.effect !== 'ALLOW' && policy.effect !== 'DENY') ||
      typeof policy.action !== 'string' || !policy.action.trim() || policy.action.length > 128 ||
      typeof policy.resourceType !== 'string' || !policy.resourceType.trim() || policy.resourceType.length > 128 ||
      !['ACTIVE', 'DISABLED'].includes(policy.status) ||
      !(policy.validFrom instanceof Date) || !Number.isFinite(policy.validFrom.getTime()) ||
      !(policy.validUntil instanceof Date) || !Number.isFinite(policy.validUntil.getTime()) ||
      policy.validUntil <= policy.validFrom ||
      (policy.roleIds !== undefined && (!Array.isArray(policy.roleIds) || policy.roleIds.length > 100 ||
        policy.roleIds.some(role => typeof role !== 'string' || !role.trim() || role.length > 128) ||
        new Set(policy.roleIds).size !== policy.roleIds.length)) ||
      (policy.conditions !== undefined && (!policy.conditions || typeof policy.conditions !== 'object' ||
        Array.isArray(policy.conditions) || Object.keys(policy.conditions).length > 50 ||
        Object.entries(policy.conditions).some(([path, condition]) => {
          const segments = path.split('.');
          if (!path.trim() || path.length > 256 || segments.length < 2 ||
            !['subject', 'resource', 'context'].includes(segments[0]) ||
            segments.some(segment => !/^[A-Za-z0-9_-]{1,64}$/.test(segment) ||
              ['__proto__', 'prototype', 'constructor'].includes(segment)) ||
            !condition || typeof condition !== 'object' || Array.isArray(condition)) return true;
          const candidate = condition as Record<string, unknown>;
          const keys = Object.keys(candidate);
          const isScalar = (value: unknown) => value === null || typeof value === 'string' ||
            typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value));
          return keys.length === 0 || keys.some(key => !['equals', 'oneOf', 'exists'].includes(key)) ||
            ('equals' in candidate && !isScalar(candidate.equals)) ||
            ('oneOf' in candidate && (!Array.isArray(candidate.oneOf) || candidate.oneOf.length < 1 ||
              candidate.oneOf.length > 100 || candidate.oneOf.some(value => !isScalar(value)))) ||
            ('exists' in candidate && typeof candidate.exists !== 'boolean');
        }))) ||
      !input.event || input.event.action !== 'platform.admin_action' || input.event.outcome !== 'SUCCESS' ||
      input.event.operation !== 'platform.policy.update' || input.event.targetType !== 'platform_policy' ||
      !/^[a-f0-9]{64}$/.test(input.event.targetId) ||
      !(input.event.occurredAt instanceof Date) || !Number.isFinite(input.event.occurredAt.getTime()) ||
      !verifyPlatformAuditIntegrity(input.event)) {
      throw new Error('Tenant policy replacement violates the approved policy and audit contract');
    }
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional policy persistence is unavailable');
    const session = client.startSession();
    try {
      await session.withTransaction(async () => {
        await this.requireDatabase().collection('tenant_authorization_policies').replaceOne(
          { tenantId: policy.tenantId, id: policy.id },
          { ...policy },
          { upsert: true, session },
        );
        await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne(
          { ...input.event }, { session },
        );
      });
    } finally {
      await session.endSession();
    }
  }

  async findAuthorizationPolicies(input: AuthorizationDecisionInput, now = new Date()): Promise<AuthorizationPolicyRule[]> {
    if (!input?.context?.tenantId?.trim() || input.context.tenantId.length > 128 ||
      !input.action?.trim() || input.action.length > 128 || !input.resource?.type?.trim() ||
      input.resource.type.length > 128 || !Number.isFinite(now.getTime())) return [];
    const rows = await this.requireDatabase().collection<AuthorizationPolicyRule & {
      tenantId: string; status: 'ACTIVE' | 'DISABLED'; validFrom: Date; validUntil: Date;
    }>('tenant_authorization_policies').find({
      tenantId: input.context.tenantId, status: 'ACTIVE', action: input.action,
      resourceType: input.resource.type, validFrom: { $lte: now }, validUntil: { $gt: now },
    }, { projection: { _id: 0, id: 1, effect: 1, action: 1, resourceType: 1, roleIds: 1, conditions: 1 } })
      // DENY sorts before ALLOW so the bounded result cannot omit a deny behind 100 allows.
      .sort({ effect: -1, id: 1 }).limit(100).toArray();
    return rows;
  }

  async findTenantInstitutionalResource(
    resourceId: string,
    tenantContext: TenantRequestContext,
    session?: ClientSession,
  ): Promise<TenantInstitutionalResourceRecord | null> {
    if (!tenantContext?.isEstablished || typeof resourceId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(resourceId)) return null;
    const registry = this.tenantCollection<TenantInstitutionalResourceRecord>(
      'tenant_resource_registry',
      tenantContext,
    );
    return registry.findOne(
      { resourceId, status: 'ACTIVE' },
      { projection: { _id: 0, tenantId: 1, resourceId: 1, resourceType: 1, status: 1, attributes: 1 }, ...(session ? { session } : {}) },
    );
  }

  async listTenantInstitutionalResources(
    resourceType: TenantInstitutionalResourceType,
    parentResourceId: string,
    tenantContext: TenantRequestContext,
    limit = 200,
    session?: ClientSession,
  ): Promise<TenantInstitutionalResourceRecord[]> {
    if (!tenantContext?.isEstablished || resourceType !== 'enrollment' ||
      typeof parentResourceId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(parentResourceId) ||
      !Number.isInteger(limit) || limit < 1 || limit > 201) return [];
    return this.tenantCollection<TenantInstitutionalResourceRecord>('tenant_resource_registry', tenantContext)
      .find(
        { resourceType: 'enrollment', status: 'ACTIVE', 'attributes.parentResourceId': parentResourceId },
        { projection: { _id: 0, tenantId: 1, resourceId: 1, resourceType: 1, status: 1, attributes: 1 }, ...(session ? { session } : {}) },
      )
      .sort({ resourceId: 1 })
      .limit(limit)
      .toArray();
  }

  async findTenantMembershipCandidates(actorId: string, requestedTenantId: string): Promise<TenantMembershipRecord[]> {
    const actor = typeof actorId === 'string' ? actorId.trim() : '';
    const tenant = typeof requestedTenantId === 'string' ? requestedTenantId.trim() : '';
    if (!actor || !tenant || actor.length > 256 || tenant.length > 128) return [];
    const collection: Collection<TenantMembershipRecord> = this.requireDatabase().collection<TenantMembershipRecord>('tenant_memberships');
    return collection.find({ tenantId: tenant, actorId: actor, status: 'ACTIVE' }).limit(2).toArray();
  }

  async listPlatformAdminGrants(input: {
    actorId?: string; permission?: PlatformAdminPermission;
    status?: 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'EXPIRED';
    afterGrantReference?: string; limit: number; now: Date;
  }): Promise<{
    items: Array<{
      actorId: string; permission: PlatformAdminPermission; status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
      validFrom: Date; validUntil: Date; grantedBy: string; grantReference: string;
    }>;
    nextCursor: string | null;
  }> {
    if (!Number.isInteger(input.limit) || input.limit < 1 || input.limit > 100 ||
      !Number.isFinite(input.now.getTime()) ||
      (input.actorId !== undefined && (!input.actorId.trim() || input.actorId.length > 256)) ||
      (input.afterGrantReference !== undefined && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.afterGrantReference))) {
      throw new Error('Platform grant inventory query violates pagination or filter bounds');
    }
    const query: Record<string, unknown> = {};
    if (input.actorId !== undefined) query.actorId = input.actorId.trim();
    if (input.permission !== undefined) query.permission = input.permission;
    if (input.afterGrantReference !== undefined) query.grantReference = { $gt: input.afterGrantReference };
    if (input.status === 'ACTIVE') {
      query.status = 'ACTIVE'; query.validFrom = { $lte: input.now }; query.validUntil = { $gt: input.now };
    } else if (input.status === 'EXPIRED') {
      query.status = 'ACTIVE'; query.validUntil = { $lte: input.now };
    } else if (input.status === 'SUSPENDED' || input.status === 'REVOKED') {
      query.status = input.status;
    } else if (input.status !== undefined) {
      throw new Error('Unsupported platform grant inventory status');
    }
    const rows = await this.requireDatabase().collection<{
      actorId: string; permission: PlatformAdminPermission; status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
      validFrom: Date; validUntil: Date; grantedBy: string; grantReference: string;
    }>('platform_admin_grants').find(query, {
      projection: { _id: 0, actorId: 1, permission: 1, status: 1, validFrom: 1, validUntil: 1, grantedBy: 1, grantReference: 1 },
    }).sort({ grantReference: 1 }).limit(input.limit + 1).toArray();
    const hasMore = rows.length > input.limit;
    const items = hasMore ? rows.slice(0, input.limit) : rows;
    return { items, nextCursor: hasMore ? items[items.length - 1].grantReference : null };
  }

  async hasActivePlatformAdminGrant(actorId: string, permission: PlatformAdminPermission, now: Date): Promise<boolean> {
    const actor = typeof actorId === 'string' ? actorId.trim() : '';
    if (!actor || actor.length > 256 || !Number.isFinite(now.getTime())) return false;
    const grant = await this.requireDatabase().collection('platform_admin_grants').findOne({
      actorId: actor, permission, status: 'ACTIVE', validFrom: { $lte: now }, validUntil: { $gt: now },
    }, { projection: { _id: 1 } });
    return grant !== null;
  }

  async getPlatformAdminApprovalScope(approvalId: string): Promise<{
    operation: PlatformAdminOperation; targetType: PlatformAdminTargetType;
  } | null> {
    if (typeof approvalId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(approvalId)) return null;
    const approval = await this.requireDatabase().collection<{
      operation: PlatformAdminOperation; targetType: PlatformAdminTargetType;
    }>('platform_admin_approvals').findOne({ approvalId }, {
      projection: { _id: 0, operation: 1, targetType: 1 },
    });
    return approval ? { operation: approval.operation, targetType: approval.targetType } : null;
  }

  async createPlatformAdminApprovalRequest(input: {
    approvalId: string; requestedBy: string; operation: PlatformAdminOperation;
    targetType: PlatformAdminTargetType; targetId: string; expiresAt: Date; now: Date;
    event: PlatformAuditEvent;
  }): Promise<void> {
    const lifetime = input.expiresAt.getTime() - input.now.getTime();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.approvalId) ||
      !input.requestedBy.trim() || input.requestedBy.length > 256 ||
      !input.targetId.trim() || input.targetId.length > 256 ||
      !isHighImpactPlatformOperation(input.operation) || !isPlatformAdminTargetValid(input.operation, input.targetType) ||
      !Number.isFinite(input.now.getTime()) || !Number.isFinite(input.expiresAt.getTime()) ||
      lifetime <= 0 || lifetime > 15 * 60 * 1000 ||
      !this.isPlatformApprovalLifecycleEvent(input.event, 'platform.approval.request', input.requestedBy, input.approvalId, input.now)) {
      throw new Error('Platform approval request violates the bounded transactional evidence contract');
    }
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional platform approval persistence is unavailable');
    const session = client.startSession();
    try {
      await session.withTransaction(async () => {
        await this.requireDatabase().collection('platform_admin_approvals').insertOne({
          approvalId: input.approvalId, requestedBy: input.requestedBy, operation: input.operation,
          targetType: input.targetType, targetId: input.targetId, status: 'PENDING', expiresAt: input.expiresAt,
        }, { session });
        await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne(
          { ...input.event }, { session },
        );
      });
    } finally {
      await session.endSession();
    }
  }

  async decidePlatformAdminApproval(input: {
    approvalId: string; approverId: string; decision: 'APPROVED' | 'REJECTED'; now: Date;
    event: PlatformAuditEvent;
  }): Promise<boolean> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.approvalId) || !input.approverId.trim() ||
      input.approverId.length > 256 || (input.decision !== 'APPROVED' && input.decision !== 'REJECTED') ||
      !Number.isFinite(input.now.getTime())) return false;
    const operation = input.decision === 'APPROVED' ? 'platform.approval.approve' : 'platform.approval.reject';
    if (!this.isPlatformApprovalLifecycleEvent(input.event, operation, input.approverId, input.approvalId, input.now)) return false;
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional platform approval persistence is unavailable');
    const session = client.startSession();
    try {
      let decided = false;
      await session.withTransaction(async () => {
        const result = await this.requireDatabase().collection('platform_admin_approvals').updateOne({
          approvalId: input.approvalId, requestedBy: { $ne: input.approverId },
          status: 'PENDING', expiresAt: { $gt: input.now }, approvedBy: { $exists: false },
        }, { $set: { status: input.decision, ...(input.decision === 'APPROVED' ? { approvedBy: input.approverId } : {}) } }, { session });
        decided = result.modifiedCount === 1;
        if (decided) {
          await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne(
            { ...input.event }, { session },
          );
        }
      });
      return decided;
    } finally {
      await session.endSession();
    }
  }

  async consumePlatformAdminApproval(input: {
    approvalId: string; requestedBy: string; operation: PlatformAdminOperation;
    targetType: PlatformAdminTargetType; targetId: string; now: Date; event: PlatformAuditEvent;
  }): Promise<boolean> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.approvalId) || !input.requestedBy.trim() || input.requestedBy.length > 256 ||
      !input.targetId.trim() || input.targetId.length > 256 || !isHighImpactPlatformOperation(input.operation) ||
      !isPlatformAdminTargetValid(input.operation, input.targetType) || !Number.isFinite(input.now.getTime()) ||
      !this.isPlatformApprovalLifecycleEvent(input.event, 'platform.approval.consume', input.requestedBy, input.approvalId, input.now)) return false;
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional platform approval persistence is unavailable');
    const session = client.startSession();
    try {
      let consumed = false;
      await session.withTransaction(async () => {
        const result = await this.requireDatabase().collection('platform_admin_approvals').updateOne({
          approvalId: input.approvalId, requestedBy: input.requestedBy, approvedBy: { $ne: input.requestedBy },
          operation: input.operation, targetType: input.targetType, targetId: input.targetId,
          status: 'APPROVED', expiresAt: { $gt: input.now }, consumedAt: { $exists: false },
        }, { $set: { status: 'CONSUMED', consumedAt: input.now } }, { session });
        consumed = result.modifiedCount === 1;
        if (consumed) {
          await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne(
            { ...input.event }, { session },
          );
        }
      });
      return consumed;
    } finally {
      await session.endSession();
    }
  }

  async createPlatformAdminGrantWithAudit(input: {
    grant: { actorId: string; permission: PlatformAdminPermission; status: 'ACTIVE'; validFrom: Date; validUntil: Date; grantedBy: string; grantReference: string };
    event: PlatformAuditEvent;
  }): Promise<void> {
    const { grant, event } = input;
    if (!['tenant.lifecycle.manage', 'tenant.configuration.manage', 'platform.policy.manage',
      'platform.configuration.manage', 'identity.platform_access.manage', 'platform.demo_data.manage',
      'platform.integration.manage', 'platform.infrastructure.manage', 'audit.read', 'audit.export'].includes(grant.permission) ||
      grant.status !== 'ACTIVE' || !grant.actorId.trim() || grant.actorId.length > 256 || !grant.grantedBy.trim() ||
      grant.grantedBy.length > 256 || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(grant.grantReference) ||
      !Number.isFinite(grant.validFrom.getTime()) || !Number.isFinite(grant.validUntil.getTime()) ||
      grant.validUntil <= grant.validFrom ||
      !this.isPlatformGrantLifecycleEvent(event, 'platform.grant.issue', grant.grantedBy, grant.actorId, grant.permission, grant.grantReference)) {
      throw new Error('Platform grant issuance violates the persistence contract');
    }
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional platform grant persistence is unavailable');
    const session = client.startSession();
    try {
      await session.withTransaction(async () => {
        await this.requireDatabase().collection('platform_admin_grants').insertOne({ ...grant }, { session });
        await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne({ ...event }, { session });
      });
    } finally {
      await session.endSession();
    }
  }

  async transitionPlatformAdminGrantWithAudit(input: {
    actorId: string; permission: PlatformAdminPermission; grantReference: string;
    nextStatus: 'SUSPENDED' | 'REVOKED'; changedBy: string; now: Date; event: PlatformAuditEvent;
  }): Promise<boolean> {
    if (!input.actorId.trim() || input.actorId.length > 256 || !input.changedBy.trim() ||
      input.changedBy.length > 256 || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.grantReference) ||
      !Number.isFinite(input.now.getTime())) return false;
    const operation = input.nextStatus === 'SUSPENDED' ? 'platform.grant.suspend' : 'platform.grant.revoke';
    if (!this.isPlatformGrantLifecycleEvent(
      input.event, operation, input.changedBy, input.actorId, input.permission, input.grantReference,
    )) return false;
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional platform grant persistence is unavailable');
    const session = client.startSession();
    try {
      let changed = false;
      await session.withTransaction(async () => {
        const result = await this.requireDatabase().collection('platform_admin_grants').updateOne({
          actorId: input.actorId, permission: input.permission, grantReference: input.grantReference,
          status: input.nextStatus === 'REVOKED' ? { $in: ['ACTIVE', 'SUSPENDED'] } : 'ACTIVE',
        }, { $set: { status: input.nextStatus } }, { session });
        if (result.modifiedCount !== 1) return;
        await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne({ ...input.event }, { session });
        changed = true;
      });
      return changed;
    } finally {
      await session.endSession();
    }
  }

  async renewPlatformAdminGrantWithAudit(input: {
    actorId: string; permission: PlatformAdminPermission; grantReference: string;
    changedBy: string; now: Date; newValidUntil: Date; event: PlatformAuditEvent;
  }): Promise<boolean> {
    if (!input.actorId.trim() || input.actorId.length > 256 || !input.changedBy.trim() ||
      input.changedBy.length > 256 || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.grantReference) ||
      !Number.isFinite(input.now.getTime()) || !Number.isFinite(input.newValidUntil.getTime()) ||
      input.newValidUntil <= input.now || input.newValidUntil.getTime() > input.now.getTime() + 365 * 24 * 60 * 60 * 1000 ||
      !this.isPlatformGrantLifecycleEvent(
        input.event, 'platform.grant.renew', input.changedBy, input.actorId, input.permission, input.grantReference,
      )) return false;
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional platform grant persistence is unavailable');
    const session = client.startSession();
    try {
      let changed = false;
      await session.withTransaction(async () => {
        const result = await this.requireDatabase().collection('platform_admin_grants').updateOne({
          actorId: input.actorId, permission: input.permission, grantReference: input.grantReference,
          status: 'ACTIVE', validFrom: { $lte: input.now }, validUntil: { $gt: input.now, $lt: input.newValidUntil },
        }, { $set: { validUntil: input.newValidUntil } }, { session });
        if (result.modifiedCount !== 1) return;
        await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne({ ...input.event }, { session });
        changed = true;
      });
      return changed;
    } finally {
      await session.endSession();
    }
  }

  async getMasterAdminDashboardCounts(now: Date): Promise<{
    activePlatformGrants: number;
    pendingPlatformApprovals: number;
    activeTenantMemberships: number;
    demoDatasets: {
      total: number; enabled: number; disabled: number; hidden: number; visible: number;
      test: number; sandbox: number;
    };
    platformAdminActions: { success: number; denied: number; failure: number };
  }> {
    if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
      throw new Error('Master Admin Dashboard query requires a valid evaluation time');
    }
    const database = this.requireDatabase();
    const grants = database.collection('platform_admin_grants');
    const approvals = database.collection('platform_admin_approvals');
    const memberships = database.collection('tenant_memberships');
    const datasets = database.collection('platform_demo_datasets');
    const audit = database.collection('platform_audit_events');
    const [
      activePlatformGrants, pendingPlatformApprovals, activeTenantMemberships,
      totalDatasets, enabledDatasets, disabledDatasets, hiddenDatasets, visibleDatasets,
      testDatasets, sandboxDatasets, successfulActions, deniedActions, failedActions,
    ] = await Promise.all([
      grants.countDocuments({ status: 'ACTIVE', validFrom: { $lte: now }, validUntil: { $gt: now } }, { maxTimeMS: 5_000, limit: 100_001 }),
      approvals.countDocuments({ status: 'PENDING', expiresAt: { $gt: now } }, { maxTimeMS: 5_000, limit: 100_001 }),
      memberships.countDocuments({ status: 'ACTIVE', validFrom: { $lte: now }, validUntil: { $gt: now } }, { maxTimeMS: 5_000, limit: 1_000_001 }),
      datasets.countDocuments({}, { maxTimeMS: 5_000, limit: 100_001 }),
      datasets.countDocuments({ enabled: true }, { maxTimeMS: 5_000, limit: 100_001 }),
      datasets.countDocuments({ enabled: false }, { maxTimeMS: 5_000, limit: 100_001 }),
      datasets.countDocuments({ hidden: true }, { maxTimeMS: 5_000, limit: 100_001 }),
      datasets.countDocuments({ hidden: false }, { maxTimeMS: 5_000, limit: 100_001 }),
      datasets.countDocuments({ environment: 'TEST' }, { maxTimeMS: 5_000, limit: 100_001 }),
      datasets.countDocuments({ environment: 'SANDBOX' }, { maxTimeMS: 5_000, limit: 100_001 }),
      audit.countDocuments({ action: 'platform.admin_action', outcome: 'SUCCESS' }, { maxTimeMS: 5_000, limit: 100_001 }),
      audit.countDocuments({ action: 'platform.admin_action', outcome: 'DENIED' }, { maxTimeMS: 5_000, limit: 100_001 }),
      audit.countDocuments({ action: 'platform.admin_action', outcome: 'FAILURE' }, { maxTimeMS: 5_000, limit: 100_001 }),
    ]);
    const boundedCounts = [
      activePlatformGrants, pendingPlatformApprovals, totalDatasets, enabledDatasets, disabledDatasets,
      hiddenDatasets, visibleDatasets, testDatasets, sandboxDatasets, successfulActions, deniedActions, failedActions,
    ];
    if (boundedCounts.some(count => !Number.isSafeInteger(count) || count < 0 || count > 100_000) ||
        !Number.isSafeInteger(activeTenantMemberships) || activeTenantMemberships < 0 || activeTenantMemberships > 1_000_000) {
      throw new Error('Master Admin Dashboard aggregate exceeds its verified result bounds');
    }
    return {
      activePlatformGrants,
      pendingPlatformApprovals,
      activeTenantMemberships,
      demoDatasets: {
        total: totalDatasets, enabled: enabledDatasets, disabled: disabledDatasets,
        hidden: hiddenDatasets, visible: visibleDatasets, test: testDatasets, sandbox: sandboxDatasets,
      },
      platformAdminActions: { success: successfulActions, denied: deniedActions, failure: failedActions },
    };
  }

  async listDemoDataDatasets(): Promise<Array<{
    datasetId: string; name: string; description: string; environment: 'TEST' | 'SANDBOX';
    enabled: boolean; hidden: boolean; createdBy: string; createdAt: Date; updatedAt: Date; recordCount: number;
  }>> {
    const records = await this.requireDatabase().collection('platform_demo_datasets')
      .aggregate([
        { $project: { _id: 0, records: 0, recordCount: { $size: { $ifNull: ['$records', []] } } } },
        { $sort: { createdAt: -1 } },
      ])
      .toArray();
    return records as Array<{
      datasetId: string; name: string; description: string; environment: 'TEST' | 'SANDBOX';
      enabled: boolean; hidden: boolean; createdBy: string; createdAt: Date; updatedAt: Date; recordCount: number;
    }>;
  }

  /** Returns only enabled, visible synthetic fixtures; never exposes disabled/hidden datasets to tenants. */
  async findConsumableDemoDataDataset(datasetId: string): Promise<{
    datasetId: string; name: string; description: string; environment: 'TEST' | 'SANDBOX';
    records: Array<{ fixtureId: string; entityType: 'institution' | 'student' | 'course' | 'enrolment';
      demoOnly: true; displayName: string; attributes: Record<string, string | number | boolean> }>;
  } | null> {
    if (typeof datasetId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(datasetId)) return null;
    const dataset = await this.requireDatabase().collection('platform_demo_datasets').findOne({
      datasetId, enabled: true, hidden: false, environment: { $in: ['TEST', 'SANDBOX'] },
    }, {
      projection: { _id: 0, datasetId: 1, name: 1, description: 1, environment: 1, records: 1 },
    }) as {
      datasetId?: string; name?: string; description?: string; environment?: string;
      records?: Array<{ fixtureId?: string; entityType?: string; demoOnly?: boolean; displayName?: string; attributes?: Record<string, unknown> }>;
    } | null;
    if (!dataset || dataset.datasetId !== datasetId || typeof dataset.name !== 'string' || !dataset.name.trim() || dataset.name.length > 120 ||
        typeof dataset.description !== 'string' || dataset.description.length > 500 || !['TEST', 'SANDBOX'].includes(dataset.environment ?? '') ||
        !Array.isArray(dataset.records) || dataset.records.length < 1 || dataset.records.length > 500) return null;
    const records = dataset.records;
    const valid = records.every(record => record && typeof record.fixtureId === 'string' &&
      /^demo-[a-z0-9-]{2,59}$/.test(record.fixtureId) &&
      ['institution', 'student', 'course', 'enrolment'].includes(record.entityType ?? '') &&
      record.demoOnly === true && typeof record.displayName === 'string' && !!record.displayName.trim() &&
      record.displayName.length <= 160 && !!record.attributes && typeof record.attributes === 'object' &&
      !Array.isArray(record.attributes) &&
      Object.keys(record.attributes).every(isSafeDemoDataAttributeKey) &&
      Object.entries(record.attributes).every(([key, value]) =>
        (!/email/i.test(key) || (typeof value === 'string' && /@example\.(invalid|test)$/.test(value))) &&
        (typeof value === 'string' ? value.length <= 256 :
          typeof value === 'number' ? Number.isFinite(value) : typeof value === 'boolean')));
    if (!valid || new Set(records.map(record => record.fixtureId)).size !== records.length ||
        JSON.stringify(records).length > 1024 * 1024) return null;
    return {
      datasetId, name: dataset.name, description: dataset.description,
      environment: dataset.environment as 'TEST' | 'SANDBOX',
      records: records as Array<{ fixtureId: string; entityType: 'institution' | 'student' | 'course' | 'enrolment';
        demoOnly: true; displayName: string; attributes: Record<string, string | number | boolean> }>,
    };
  }

  async createDemoDataDatasetWithAudit(input: {
    dataset: {
      datasetId: string; name: string; description: string; environment: 'TEST' | 'SANDBOX';
      records: Array<{ fixtureId: string; entityType: 'institution' | 'student' | 'course' | 'enrolment'; demoOnly: true; displayName: string; attributes: Record<string, string | number | boolean> }>;
      enabled: false; hidden: true; createdBy: string; createdAt: Date; updatedAt: Date;
    };
    event: PlatformAuditEvent;
  }): Promise<void> {
    const dataset = input.dataset;
    if (process.env.NODE_ENV === 'production' || !dataset ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(dataset.datasetId) || typeof dataset.name !== 'string' || !dataset.name.trim() || dataset.name.length > 120 ||
      typeof dataset.description !== 'string' || dataset.description.length > 500 || !['TEST', 'SANDBOX'].includes(dataset.environment) ||
      dataset.enabled !== false || dataset.hidden !== true || typeof dataset.createdBy !== 'string' || !dataset.createdBy.trim() ||
      !(dataset.createdAt instanceof Date) || !Number.isFinite(dataset.createdAt.getTime()) ||
      !(dataset.updatedAt instanceof Date) || !Number.isFinite(dataset.updatedAt.getTime()) ||
      !Array.isArray(dataset.records) || dataset.records.length < 1 || dataset.records.length > 500 ||
      new Set(dataset.records.map(record => record?.fixtureId)).size !== dataset.records.length ||
      JSON.stringify(dataset.records).length > 1024 * 1024 ||
      dataset.records.some(record => !record || record.demoOnly !== true || !/^demo-[a-z0-9-]{2,59}$/.test(record.fixtureId) ||
        !['institution', 'student', 'course', 'enrolment'].includes(record.entityType) ||
        typeof record.displayName !== 'string' || !record.displayName.trim() || !record.attributes ||
        typeof record.attributes !== 'object' || Array.isArray(record.attributes) ||
        Object.keys(record.attributes).some(key => !isSafeDemoDataAttributeKey(key)) ||
        Object.entries(record.attributes).some(([key, value]) => /^email$/i.test(key) &&
          !(typeof value === 'string' && /@example\.(invalid|test)$/.test(value)))) ||
      !this.isDemoDataAuditEvent(input.event, 'platform.demo_data.create', dataset.createdBy, dataset.datasetId, dataset.createdAt)) {
      throw new Error('Demo dataset creation violates the isolated fixture persistence contract');
    }
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional demo-data persistence is unavailable');
    const session = client.startSession();
    try {
      await session.withTransaction(async () => {
        await this.requireDatabase().collection('platform_demo_datasets').insertOne({ ...dataset }, { session });
        await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne({ ...input.event }, { session });
      });
    } finally {
      await session.endSession();
    }
  }

  async updateDemoDataDatasetWithAudit(input: {
    datasetId: string; actorId: string; now: Date;
    patch: { enabled?: boolean; hidden?: boolean };
    event: PlatformAuditEvent;
  }): Promise<boolean> {
    const keys = Object.keys(input.patch);
    if (process.env.NODE_ENV === 'production' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.datasetId) ||
      !input.actorId.trim() || !Number.isFinite(input.now.getTime()) || keys.length !== 1 ||
      !keys.every(key => key === 'enabled' || key === 'hidden') ||
      Object.values(input.patch).some(value => typeof value !== 'boolean')) return false;
    const operation = input.patch.enabled === true ? 'platform.demo_data.enable'
      : input.patch.enabled === false ? 'platform.demo_data.disable'
      : input.patch.hidden === true ? 'platform.demo_data.hide' : 'platform.demo_data.unhide';
    if (!this.isDemoDataAuditEvent(input.event, operation, input.actorId, input.datasetId, input.now)) return false;
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional demo-data persistence is unavailable');
    const session = client.startSession();
    try {
      let changed = false;
      await session.withTransaction(async () => {
        const result = await this.requireDatabase().collection('platform_demo_datasets').updateOne(
          { datasetId: input.datasetId },
          { $set: { ...input.patch, updatedAt: input.now } },
          { session },
        );
        if (result.modifiedCount !== 1) return;
        await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne({ ...input.event }, { session });
        changed = true;
      });
      return changed;
    } finally {
      await session.endSession();
    }
  }

  async removeDemoDataDatasetWithAudit(input: {
    datasetId: string; actorId: string; now: Date; event: PlatformAuditEvent;
  }): Promise<boolean> {
    if (process.env.NODE_ENV === 'production' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.datasetId) ||
      !input.actorId.trim() || !Number.isFinite(input.now.getTime()) ||
      !this.isDemoDataAuditEvent(input.event, 'platform.demo_data.remove', input.actorId, input.datasetId, input.now)) return false;
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional demo-data persistence is unavailable');
    const session = client.startSession();
    try {
      let removed = false;
      await session.withTransaction(async () => {
        const result = await this.requireDatabase().collection('platform_demo_datasets').deleteOne(
          { datasetId: input.datasetId, enabled: false, hidden: true },
          { session },
        );
        if (result.deletedCount !== 1) return;
        await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events').insertOne({ ...input.event }, { session });
        removed = true;
      });
      return removed;
    } finally {
      await session.endSession();
    }
  }

  private isDemoDataAuditEvent(
    event: PlatformAuditEvent,
    operation: 'platform.demo_data.create' | 'platform.demo_data.enable' | 'platform.demo_data.disable' |
      'platform.demo_data.hide' | 'platform.demo_data.unhide' | 'platform.demo_data.remove',
    actorId: string,
    datasetId: string,
    occurredAt: Date,
  ): boolean {
    return !!event && event.action === 'platform.admin_action' && event.outcome === 'SUCCESS' &&
      event.actorId === actorId && event.operation === operation && event.targetType === 'demo_dataset' &&
      event.targetId === datasetId && event.occurredAt instanceof Date && Number.isFinite(event.occurredAt.getTime()) &&
      occurredAt instanceof Date && Number.isFinite(occurredAt.getTime()) &&
      event.occurredAt.getTime() === occurredAt.getTime() && verifyPlatformAuditIntegrity(event);
  }

  private isPlatformApprovalLifecycleEvent(
    event: PlatformAuditEvent,
    operation: 'platform.approval.request' | 'platform.approval.approve' |
      'platform.approval.reject' | 'platform.approval.consume',
    actorId: string,
    approvalId: string,
    occurredAt: Date,
  ): boolean {
    return !!event && event.action === 'platform.admin_action' && event.outcome === 'SUCCESS' &&
      event.actorId === actorId && event.operation === operation && event.targetType === 'audit' &&
      event.targetId === approvalId && event.occurredAt instanceof Date &&
      Number.isFinite(event.occurredAt.getTime()) && event.occurredAt.getTime() === occurredAt.getTime() &&
      verifyPlatformAuditIntegrity(event);
  }

  private isPlatformGrantLifecycleEvent(
    event: PlatformAuditEvent, operation: 'platform.grant.issue' | 'platform.grant.suspend' | 'platform.grant.revoke' | 'platform.grant.renew',
    actorId: string, subjectActorId: string, permission: PlatformAdminPermission, grantReference: string,
  ): boolean {
    return !!event && event.action === 'platform.admin_action' && event.outcome === 'SUCCESS' &&
      event.actorId === actorId && event.operation === operation && event.targetType === 'identity' &&
      event.targetId === grantReference && event.subjectActorId === subjectActorId &&
      event.permission === permission && event.grantReference === grantReference &&
      verifyPlatformAuditIntegrity(event);
  }

  async listPlatformAuditEvents(input: {
    from: Date; to: Date; afterEventId?: string; limit: number;
  }): Promise<{ items: PlatformAuditEvent[]; nextCursor: string | null }> {
    if (!(input.from instanceof Date) || !Number.isFinite(input.from.getTime()) ||
      !(input.to instanceof Date) || !Number.isFinite(input.to.getTime()) ||
      input.to <= input.from || input.to.getTime() - input.from.getTime() > 31 * 24 * 60 * 60 * 1000 ||
      !Number.isInteger(input.limit) || input.limit < 1 || input.limit > 100 ||
      (input.afterEventId !== undefined &&
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.afterEventId))) {
      throw new Error('Platform audit query violates date, cursor or page-size bounds');
    }
    const query: Record<string, unknown> = {
      occurredAt: { $gte: input.from, $lt: input.to },
      ...(input.afterEventId ? { eventId: { $gt: input.afterEventId } } : {}),
    };
    const rows = await this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events')
      .find(query, { projection: { _id: 0 } })
      .sort({ eventId: 1 }).limit(input.limit + 1).toArray();
    const hasMore = rows.length > input.limit;
    const items = rows.slice(0, input.limit);
    if (items.some(event => !verifyPlatformAuditIntegrity(event))) {
      throw new Error('Platform audit integrity verification failed');
    }
    return { items, nextCursor: hasMore ? items[items.length - 1].eventId : null };
  }

  async appendPlatformAuditEvent(event: PlatformAuditEvent): Promise<void> {
    const authenticationSuccess = event?.action === 'authentication.succeeded' && event.outcome === 'SUCCESS' &&
      typeof event.actorId === 'string' && !!event.actorId.trim() && event.actorId.length <= 256 && event.reasonCode === undefined;
    const authenticationFailure = event?.action === 'authentication.failed' && event.outcome === 'FAILURE' &&
      event.actorId === undefined &&
      ['MISSING_BEARER_TOKEN', 'MALFORMED_AUTHORIZATION_HEADER', 'INVALID_OR_EXPIRED_TOKEN'].includes(event.reasonCode);
    const grantEvent = event?.action === 'platform.admin_action' ? event : undefined;
    const grantLifecycleOperation = !!grantEvent &&
      ['platform.grant.issue', 'platform.grant.suspend', 'platform.grant.revoke', 'platform.grant.renew'].includes(grantEvent.operation);
    const grantLifecycleAttribution = grantLifecycleOperation && grantEvent
      ? typeof grantEvent.subjectActorId === 'string' && !!grantEvent.subjectActorId.trim() && grantEvent.subjectActorId.length <= 256 &&
        typeof grantEvent.grantReference === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(grantEvent.grantReference) &&
        typeof grantEvent.permission === 'string' && ['tenant.lifecycle.manage', 'tenant.configuration.manage', 'platform.policy.manage',
          'platform.configuration.manage', 'identity.platform_access.manage', 'platform.action.approve', 'platform.grant.manage', 'platform.demo_data.manage',
          'platform.integration.manage', 'platform.infrastructure.manage', 'audit.read', 'audit.export'].includes(grantEvent.permission) &&
        grantEvent.targetId === grantEvent.grantReference && grantEvent.targetType === 'identity'
      : !(event && 'subjectActorId' in event && event.subjectActorId !== undefined) &&
        !(event && 'grantReference' in event && event.grantReference !== undefined) &&
        !(event && 'permission' in event && event.permission !== undefined);
    const approvalLifecycleOperation = event?.action === 'platform.admin_action' &&
      ['platform.approval.request', 'platform.approval.approve', 'platform.approval.reject', 'platform.approval.consume'].includes(event.operation);
    const demoDataOperation = event?.action === 'platform.admin_action' &&
      ['platform.demo_data.create', 'platform.demo_data.enable', 'platform.demo_data.disable',
        'platform.demo_data.hide', 'platform.demo_data.unhide', 'platform.demo_data.remove'].includes(event.operation);
    const platformAdminAction = event?.action === 'platform.admin_action' &&
      (event.outcome === 'SUCCESS' || event.outcome === 'FAILURE') &&
      typeof event.actorId === 'string' && !!event.actorId.trim() && event.actorId.length <= 256 &&
      typeof event.targetId === 'string' && !!event.targetId.trim() && event.targetId.length <= 256 &&
      ['tenant.provision', 'tenant.suspend', 'tenant.reactivate', 'tenant.configuration.update', 'platform.policy.update',
        'platform.configuration.update', 'identity.role.assign', 'identity.role.revoke', 'audit.read', 'audit.export', 'platform.grant.issue', 'platform.grant.suspend', 'platform.grant.revoke', 'platform.grant.renew', 'platform.grant.read', 'platform.demo_data.create', 'platform.demo_data.enable', 'platform.demo_data.disable', 'platform.demo_data.hide', 'platform.demo_data.unhide', 'platform.demo_data.remove', 'platform.demo_data.read', 'platform.integration.register', 'platform.integration.activate', 'platform.integration.suspend', 'platform.integration.retire', 'platform.integration.read', 'platform.infrastructure.configure', 'platform.infrastructure.deploy', 'platform.infrastructure.suspend', 'platform.infrastructure.read', 'platform.approval.request', 'platform.approval.approve', 'platform.approval.reject', 'platform.approval.consume'].includes(event.operation) &&
      ['tenant', 'platform_policy', 'platform_configuration', 'identity', 'audit', 'demo_dataset', 'integration_provider', 'infrastructure_service'].includes(event.targetType) &&
      isPlatformAdminTargetValid(event.operation, event.targetType) && grantLifecycleAttribution && !demoDataOperation && !approvalLifecycleOperation;
    const membershipFailure = event?.action === 'tenant.membership_selection.failed' && event.outcome === 'FAILURE' &&
      ['REQUEST_INVALID', 'NO_ACTIVE_MEMBERSHIP', 'AMBIGUOUS_OR_INVALID_MEMBERSHIP', 'MEMBERSHIP_LOOKUP_UNAVAILABLE'].includes(event.reasonCode) &&
      (event.actorId === undefined || (typeof event.actorId === 'string' && !!event.actorId.trim() && event.actorId.length <= 256));
    if (!event || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(event.eventId) ||
      !(event.occurredAt instanceof Date) || !Number.isFinite(event.occurredAt.getTime()) ||
      !/^[a-f0-9]{64}$/.test(event.integrityHash) ||
      !(authenticationSuccess || authenticationFailure || membershipFailure || platformAdminAction) ||
      !verifyPlatformAuditIntegrity(event) ||
      (event.requestId !== undefined && (typeof event.requestId !== 'string' || !event.requestId.trim() || event.requestId.length > 128))) {
      throw new Error('Platform audit event violates the platform evidence contract');
    }
    const collection: Collection<PlatformAuditEvent> = this.requireDatabase().collection<PlatformAuditEvent>('platform_audit_events');
    await collection.insertOne({ ...event });
  }

  async appendTenantAuditEvent(event: TenantAuditEvent, tenantContext: TenantRequestContext, session?: ClientSession): Promise<void> {
    if (!event || !tenantContext.isEstablished || event.tenantId !== tenantContext.tenantId ||
      event.actorId !== tenantContext.actorId || event.membershipId !== tenantContext.membershipId ||
      !verifyAuditIntegrity(event)) {
      throw new Error('Audit event attribution must match the verified request context');
    }
    const collection: Collection<TenantAuditEvent> = this.requireDatabase().collection<TenantAuditEvent>('tenant_audit_events');
    if (session) await collection.insertOne({ ...event }, { session });
    else await collection.insertOne({ ...event });
  }

  async transitionCourseResultReleaseWithAudit(input: {
    tenantContext: TenantRequestContext;
    eventType: 'RELEASE' | 'SUPERSEDE' | 'REVOKE';
    courseOfferingId: string;
    snapshotId: string;
    sourceHash: string;
    idempotencyKey: string;
    reason: string;
    requestId?: string;
    occurredAt: Date;
  }): Promise<CourseResultReleaseEvent | null> {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const context = input?.tenantContext;
    if (!context?.isEstablished || !uuid.test(input.courseOfferingId) || !uuid.test(input.snapshotId) ||
      !uuid.test(input.idempotencyKey) || !/^[a-f0-9]{64}$/.test(input.sourceHash) ||
      !['RELEASE', 'SUPERSEDE', 'REVOKE'].includes(input.eventType) ||
      typeof input.reason !== 'string' || input.reason.trim().length < 5 || input.reason.trim().length > 2000 ||
      !(input.occurredAt instanceof Date) || !Number.isFinite(input.occurredAt.getTime()) ||
      (input.requestId !== undefined && (!input.requestId.trim() || input.requestId.length > 128))) {
      throw new Error('Course result release transition violates its validated input contract');
    }
    const tenantId = context.tenantId;
    const actorId = context.actorId;
    const membershipId = context.membershipId;
    let committedEvent: CourseResultReleaseEvent | null = null;
    await this.withTenantTransaction(async (session) => {
      committedEvent = null;
      const database = this.requireDatabase();
      const events = database.collection<CourseResultReleaseEvent>('tenant_course_result_release_events');
      const states = database.collection<CourseResultReleaseState>('tenant_course_result_release_state');
      const existing = await events.findOne({
        tenantId, courseOfferingId: input.courseOfferingId, idempotencyKey: input.idempotencyKey,
      }, { session });
      if (existing) {
        const sameRequest = existing.eventType === input.eventType && existing.snapshotId === input.snapshotId &&
          existing.sourceHash === input.sourceHash && existing.actorId === actorId &&
          existing.membershipId === membershipId && existing.reason === input.reason.trim();
        if (!sameRequest) throw new Error('COURSE_RESULT_RELEASE_IDEMPOTENCY_CONFLICT');
        committedEvent = existing;
        return;
      }

      const state = await states.findOne({ tenantId, courseOfferingId: input.courseOfferingId }, { session });
      if (input.eventType === 'RELEASE' && state?.status === 'RELEASED') return;
      if (input.eventType === 'SUPERSEDE' &&
        (!state || state.status !== 'RELEASED' || state.snapshotId === input.snapshotId)) return;
      if (input.eventType === 'REVOKE' &&
        (!state || state.status !== 'RELEASED' || state.snapshotId !== input.snapshotId)) return;

      if (state && (!(state.updatedAt instanceof Date) || !Number.isFinite(state.updatedAt.getTime()))) {
        throw new Error('COURSE_RESULT_RELEASE_STATE_TIMESTAMP_INVALID');
      }
      // The release ledger is a linked history. Keep its server-generated ordering strictly monotonic
      // even when a retried/concurrent transaction carries an older request-start timestamp.
      const occurredAt = state
        ? new Date(Math.max(input.occurredAt.getTime(), state.updatedAt.getTime() + 1))
        : input.occurredAt;
      const eventPayload = {
        schemaVersion: 1 as const,
        releaseEventId: randomUUID(),
        tenantId,
        courseOfferingId: input.courseOfferingId,
        snapshotId: input.snapshotId,
        sourceHash: input.sourceHash,
        eventType: input.eventType,
        ...(state ? { previousReleaseEventId: state.latestEventId } : {}),
        idempotencyKey: input.idempotencyKey,
        actorId,
        membershipId,
        reason: input.reason.trim(),
        occurredAt,
        ...(input.requestId ? { requestId: input.requestId } : {}),
      };
      const event: CourseResultReleaseEvent = {
        ...eventPayload,
        integrityHash: createCourseResultReleaseIntegrityHash(eventPayload),
      };
      const nextState: CourseResultReleaseState = {
        tenantId,
        courseOfferingId: input.courseOfferingId,
        status: input.eventType === 'REVOKE' ? 'REVOKED' : 'RELEASED',
        latestEventId: event.releaseEventId,
        snapshotId: input.snapshotId,
        sourceHash: input.sourceHash,
        version: (state?.version ?? 0) + 1,
        updatedAt: occurredAt,
      };
      if (state) {
        const changed = await states.updateOne({
          tenantId, courseOfferingId: input.courseOfferingId,
          version: state.version, latestEventId: state.latestEventId,
        }, { $set: {
          status: nextState.status, latestEventId: nextState.latestEventId,
          snapshotId: nextState.snapshotId, sourceHash: nextState.sourceHash,
          version: nextState.version, updatedAt: nextState.updatedAt,
        } }, { session });
        if (changed.modifiedCount !== 1) throw new Error('COURSE_RESULT_RELEASE_CONFLICT');
      } else {
        await states.insertOne(nextState, { session });
      }
      await events.insertOne(event, { session });
      const auditPayload = {
        schemaVersion: 1 as const,
        eventId: randomUUID(),
        occurredAt,
        tenantId,
        actorId,
        membershipId,
        action: `academic.gradebook.course-results.${input.eventType.toLowerCase()}`,
        resourceType: 'course_result_release_event',
        resourceId: event.releaseEventId,
        outcome: 'SUCCESS' as const,
        ...(input.requestId ? { requestId: input.requestId } : {}),
      };
      const auditEvent: TenantAuditEvent = {
        ...auditPayload,
        integrityHash: createAuditIntegrityHash(auditPayload),
      };
      await database.collection<TenantAuditEvent>('tenant_audit_events').insertOne(auditEvent, { session });
      committedEvent = event;
    });
    return committedEvent;
  }

  async withTenantTransaction<T>(operation: (session: ClientSession) => Promise<T>): Promise<T> {
    const client = this.#client;
    if (!client) throw new ServiceUnavailableException('Transactional MongoDB access is unavailable');
    const session = client.startSession();
    try {
      let result!: T;
      await session.withTransaction(async () => { result = await operation(session); });
      return result;
    } finally {
      await session.endSession();
    }
  }

  tenantCollection<T extends TenantDocument>(collectionName: string, tenantContext: TenantRequestContext): TenantScopedCollection<T> {
    if (!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(collectionName)) throw new Error('Invalid tenant collection name');
    if (!tenantContext.isEstablished) throw new Error('A verified tenant request context is required');
    const collection: Collection<T> = this.requireDatabase().collection<T>(collectionName);
    return new TenantScopedCollection(collection, tenantContext);
  }

  async onModuleDestroy(): Promise<void> {
    const client = this.#client;
    this.#client = undefined;
    this.#database = undefined;
    if (client) await client.close();
  }
}
