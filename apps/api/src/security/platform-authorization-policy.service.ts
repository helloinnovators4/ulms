import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { AuthorizationPolicyRule } from './authorization.types';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService, VerifiedPlatformStepUpIdentity } from './platform-admin-approval.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { normalizeTenantAuthorizationPolicy } from './tenant-authorization-policy-input';

export interface TenantAuthorizationPolicyInput extends AuthorizationPolicyRule {
  readonly tenantId: string;
  readonly status: 'ACTIVE' | 'DISABLED';
  readonly validFrom: Date;
  readonly validUntil: Date;
}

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
    const policy = normalizeTenantAuthorizationPolicy(input.policy);
    if (!Number.isFinite(now.getTime()) || !policy || !this.approvals.hasRecentMfa(input.requester, now)) return null;
    const targetId = this.target(policy);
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
    const policy = normalizeTenantAuthorizationPolicy(input.policy);
    if (!Number.isFinite(now.getTime()) || !actorId || !policy ||
      !this.approvals.hasRecentMfa(input.administrator, now) ||
      typeof input.approvalId !== 'string' || !/^[0-9a-f-]{36}$/i.test(input.approvalId)) return false;
    const targetId = this.target(policy);
    if (!(await this.authorization.authorize({
      actorId, operation: 'platform.policy.update', targetType: 'platform_policy',
      targetId, approvalId: input.approvalId, now,
    }))) return false;
    const event = this.platformAudit.createPlatformPolicyEvent({
      verifiedActorId: actorId, targetId, occurredAt: now,
    });
    await this.database.replaceTenantAuthorizationPolicyWithAudit({
      policy,
      event,
    });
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
