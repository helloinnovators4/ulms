import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { AuthorizationPolicyRule, PolicyScalar } from './authorization.types';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService, VerifiedPlatformStepUpIdentity } from './platform-admin-approval.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

export interface TenantAuthorizationPolicyInput extends AuthorizationPolicyRule {
  readonly tenantId: string;
  readonly status: 'ACTIVE' | 'DISABLED';
  readonly validFrom: Date;
  readonly validUntil: Date;
}

const scalar = (value: unknown): value is PolicyScalar =>
  value === null || typeof value === 'string' || typeof value === 'boolean' ||
  (typeof value === 'number' && Number.isFinite(value));

/** MAC-only policy provisioning foundation. No tenant-facing mutation API is exposed. */
@Injectable()
export class PlatformAuthorizationPolicyService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly authorization: PlatformAdminAuthorizationService,
    private readonly approvals: PlatformAdminApprovalService,
    private readonly platformAudit: PlatformAuditEventService,
  ) {}

  async requestChangeApproval(input: {
    requester: VerifiedPlatformStepUpIdentity;
    policy: TenantAuthorizationPolicyInput;
    now?: Date;
  }): Promise<string | null> {
    const now = input.now ?? new Date();
    if (!this.validPolicy(input.policy, now) || !this.approvals.hasRecentMfa(input.requester, now)) return null;
    const targetId = this.target(input.policy);
    return this.approvals.request({
      requester: input.requester, operation: 'platform.policy.update',
      targetType: 'platform_policy', targetId, now,
    });
  }

  async applyApprovedChange(input: {
    administrator: VerifiedPlatformStepUpIdentity;
    policy: TenantAuthorizationPolicyInput;
    approvalId: string;
    now?: Date;
  }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actorId = this.actor(input.administrator);
    if (!actorId || !this.validPolicy(input.policy, now) ||
      !this.approvals.hasRecentMfa(input.administrator, now) ||
      typeof input.approvalId !== 'string' || !/^[0-9a-f-]{36}$/i.test(input.approvalId)) return false;
    const targetId = this.target(input.policy);
    if (!(await this.authorization.authorize({
      actorId, operation: 'platform.policy.update', targetType: 'platform_policy',
      targetId, approvalId: input.approvalId, now,
    }))) return false;
    const event = this.platformAudit.createPlatformPolicyEvent({
      verifiedActorId: actorId, targetId, occurredAt: now,
    });
    await this.database.replaceTenantAuthorizationPolicyWithAudit({
      policy: {
        tenantId: input.policy.tenantId.trim(), id: input.policy.id.trim(),
        effect: input.policy.effect, action: input.policy.action.trim(),
        resourceType: input.policy.resourceType.trim(), status: input.policy.status,
        validFrom: input.policy.validFrom, validUntil: input.policy.validUntil,
        ...(input.policy.roleIds ? { roleIds: [...input.policy.roleIds] } : {}),
        ...(input.policy.conditions ? { conditions: Object.fromEntries(
          Object.entries(input.policy.conditions).map(([path, condition]) => [path, {
            ...(condition.equals === undefined ? {} : { equals: condition.equals }),
            ...(condition.oneOf === undefined ? {} : { oneOf: [...condition.oneOf] }),
            ...(condition.exists === undefined ? {} : { exists: condition.exists }),
          }]),
        ) } : {}),
      },
      event,
    });
    return true;
  }

  private validPolicy(policy: TenantAuthorizationPolicyInput, now: Date): boolean {
    if (!policy || typeof policy !== 'object' ||
      typeof policy.id !== 'string' || !policy.id.trim() || policy.id.length > 128 ||
      typeof policy.tenantId !== 'string' || !policy.tenantId.trim() || policy.tenantId.length > 128 ||
      (policy.effect !== 'ALLOW' && policy.effect !== 'DENY') ||
      typeof policy.action !== 'string' || !policy.action.trim() || policy.action.length > 128 ||
      typeof policy.resourceType !== 'string' || !policy.resourceType.trim() || policy.resourceType.length > 128 ||
      !['ACTIVE', 'DISABLED'].includes(policy.status) ||
      !(policy.validFrom instanceof Date) || !Number.isFinite(policy.validFrom.getTime()) ||
      !(policy.validUntil instanceof Date) || !Number.isFinite(policy.validUntil.getTime()) ||
      policy.validUntil <= policy.validFrom || !Number.isFinite(now.getTime())) return false;
    if (policy.roleIds !== undefined && (!Array.isArray(policy.roleIds) || policy.roleIds.length > 100 ||
      policy.roleIds.some(role => typeof role !== 'string' || !role.trim() || role.length > 128) ||
      new Set(policy.roleIds).size !== policy.roleIds.length)) return false;
    if (policy.conditions !== undefined) {
      if (!policy.conditions || typeof policy.conditions !== 'object' || Array.isArray(policy.conditions) ||
        Object.keys(policy.conditions).length > 50) return false;
      for (const [path, condition] of Object.entries(policy.conditions)) {
        const segments = path.split('.');
        if (!path.trim() || path.length > 256 || segments.length < 2 ||
          !['subject', 'resource', 'context'].includes(segments[0]) ||
          segments.some(segment => !/^[A-Za-z0-9_-]{1,64}$/.test(segment) ||
            ['__proto__', 'prototype', 'constructor'].includes(segment)) ||
          !condition || typeof condition !== 'object' || Array.isArray(condition)) return false;
        const keys = Object.keys(condition);
        if (!keys.length || keys.some(key => !['equals', 'oneOf', 'exists'].includes(key))) return false;
        if ('equals' in condition && !scalar(condition.equals)) return false;
        if ('oneOf' in condition && (!Array.isArray(condition.oneOf) || !condition.oneOf.length ||
          condition.oneOf.length > 100 || condition.oneOf.some(value => !scalar(value)))) return false;
        if ('exists' in condition && typeof condition.exists !== 'boolean') return false;
      }
    }
    return true;
  }

  private target(policy: TenantAuthorizationPolicyInput): string {
    const conditions = policy.conditions
      ? Object.fromEntries(Object.entries(policy.conditions).sort(([a], [b]) => a.localeCompare(b))
        .map(([path, condition]) => [path, {
          ...(condition.equals === undefined ? {} : { equals: condition.equals }),
          ...(condition.oneOf === undefined ? {} : { oneOf: [...condition.oneOf] }),
          ...(condition.exists === undefined ? {} : { exists: condition.exists }),
        }]))
      : undefined;
    const canonical = {
      tenantId: policy.tenantId.trim(), id: policy.id.trim(), effect: policy.effect,
      action: policy.action.trim(), resourceType: policy.resourceType.trim(),
      roleIds: policy.roleIds ? [...policy.roleIds].sort() : undefined,
      conditions, status: policy.status,
      validFrom: policy.validFrom.toISOString(), validUntil: policy.validUntil.toISOString(),
    };
    return createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
  }

  private actor(identity: VerifiedPlatformStepUpIdentity | undefined): string | null {
    return identity && typeof identity.actorId === 'string' && !!identity.actorId.trim() &&
      identity.actorId.length <= 256 ? identity.actorId.trim() : null;
  }
}
