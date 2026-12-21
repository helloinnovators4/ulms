import { Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService, VerifiedPlatformStepUpIdentity } from './platform-admin-approval.service';
import { PlatformAdminPermission } from './platform-admin-authorization.types';
import { PlatformAdminOperation } from './platform-audit-event.types';
import { createPlatformAuditIntegrityHash } from './platform-audit-event-integrity';

const GRANTABLE_PERMISSIONS: readonly PlatformAdminPermission[] = [
  'tenant.lifecycle.manage', 'tenant.configuration.manage', 'platform.policy.manage',
  'platform.configuration.manage', 'identity.platform_access.manage', 'platform.demo_data.manage',
  'platform.integration.manage', 'platform.infrastructure.manage', 'audit.read', 'audit.export',
];

const MAX_GRANT_LIFETIME_MS = 365 * 24 * 60 * 60 * 1000;

export interface PlatformGrantChangeInput {
  readonly administrator: VerifiedPlatformStepUpIdentity;
  readonly subjectActorId: string;
  readonly permission: PlatformAdminPermission;
  readonly grantReference: string;
  readonly approvalId: string;
  readonly now?: Date;
}

@Injectable()
export class PlatformAdminGrantService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly authorization: PlatformAdminAuthorizationService,
    private readonly approvals: PlatformAdminApprovalService,
  ) {}

  createGrantReference(): string {
    return randomUUID();
  }

  async requestIssueApproval(input: {
    requester: VerifiedPlatformStepUpIdentity; subjectActorId: string;
    permission: PlatformAdminPermission; grantReference: string; validUntil: Date; now?: Date;
  }): Promise<string | null> {
    const now = input.now ?? new Date();
    const requester = this.actor(input.requester);
    if (!requester || !this.approvals.hasRecentMfa(input.requester, now) ||
      !this.validGrantRequest(input.subjectActorId, input.permission, input.grantReference, input.validUntil, now) ||
      input.subjectActorId.trim() === requester) return null;
    return this.approvals.request({
      requester: input.requester, operation: 'platform.grant.issue', targetType: 'identity',
      targetId: this.issueTarget(input.subjectActorId, input.permission, input.grantReference, input.validUntil),
      now,
    });
  }

  async issue(input: {
    administrator: VerifiedPlatformStepUpIdentity; subjectActorId: string;
    permission: PlatformAdminPermission; grantReference: string; validUntil: Date;
    approvalId: string; now?: Date;
  }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.actor(input.administrator);
    if (!actor || !this.approvals.hasRecentMfa(input.administrator, now) || !this.validGrantRequest(input.subjectActorId, input.permission, input.grantReference, input.validUntil, now) ||
      input.subjectActorId.trim() === actor) return false;
    const targetId = this.issueTarget(input.subjectActorId, input.permission, input.grantReference, input.validUntil);
    if (!(await this.authorization.authorize({
      actorId: actor, operation: 'platform.grant.issue', targetType: 'identity', targetId,
      approvalId: input.approvalId, now,
    }))) return false;

    const grant = {
      actorId: input.subjectActorId.trim(), permission: input.permission, status: 'ACTIVE' as const,
      validFrom: now, validUntil: input.validUntil, grantedBy: actor, grantReference: input.grantReference,
    };
    const event = this.auditEvent({
      actorId: actor, subjectActorId: grant.actorId, permission: grant.permission,
      grantReference: grant.grantReference, operation: 'platform.grant.issue', now,
    });
    try {
      await this.database.createPlatformAdminGrantWithAudit({ grant, event });
      return true;
    } catch (error) {
      if (this.isDuplicateKey(error)) return false;
      throw error;
    }
  }

  async requestStatusChangeApproval(input: {
    requester: VerifiedPlatformStepUpIdentity; subjectActorId: string;
    permission: PlatformAdminPermission; grantReference: string;
    action: 'suspend' | 'revoke'; now?: Date;
  }): Promise<string | null> {
    const now = input.now ?? new Date();
    const requester = this.actor(input.requester);
    if (!requester || !this.validGrantIdentity(input.subjectActorId, input.permission, input.grantReference, input.requester, now) ||
      requester === input.subjectActorId.trim() || (input.action !== 'suspend' && input.action !== 'revoke')) return null;
    const operation = input.action === 'suspend' ? 'platform.grant.suspend' : 'platform.grant.revoke';
    return this.approvals.request({
      requester: input.requester, operation, targetType: 'identity', targetId: input.grantReference, now,
    });
  }

  async changeStatus(input: PlatformGrantChangeInput & { action: 'suspend' | 'revoke' }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.actor(input.administrator);
    if (!actor || !this.validGrantIdentity(input.subjectActorId, input.permission, input.grantReference, input.administrator, now) ||
      actor === input.subjectActorId.trim() || !this.approvals.hasRecentMfa(input.administrator, now) ||
      (input.action !== 'suspend' && input.action !== 'revoke')) return false;
    const operation: PlatformAdminOperation = input.action === 'suspend' ? 'platform.grant.suspend' : 'platform.grant.revoke';
    if (!(await this.authorization.authorize({
      actorId: actor, operation, targetType: 'identity', targetId: input.grantReference,
      approvalId: input.approvalId, now,
    }))) return false;
    const event = this.auditEvent({
      actorId: actor, subjectActorId: input.subjectActorId.trim(), permission: input.permission,
      grantReference: input.grantReference, operation, now,
    });
    return this.database.transitionPlatformAdminGrantWithAudit({
      actorId: input.subjectActorId.trim(), permission: input.permission, grantReference: input.grantReference,
      nextStatus: input.action === 'suspend' ? 'SUSPENDED' : 'REVOKED',
      changedBy: actor, now, event,
    });
  }

  async requestRenewalApproval(input: {
    requester: VerifiedPlatformStepUpIdentity; subjectActorId: string; permission: PlatformAdminPermission;
    grantReference: string; newValidUntil: Date; now?: Date;
  }): Promise<string | null> {
    const now = input.now ?? new Date();
    const requester = this.actor(input.requester);
    if (!requester || !this.validGrantIdentity(input.subjectActorId, input.permission, input.grantReference, input.requester, now) ||
      requester === input.subjectActorId.trim() ||
      !(input.newValidUntil instanceof Date) || !Number.isFinite(input.newValidUntil.getTime()) || input.newValidUntil <= now ||
      input.newValidUntil.getTime() > now.getTime() + MAX_GRANT_LIFETIME_MS) return null;
    return this.approvals.request({
      requester: input.requester, operation: 'platform.grant.renew', targetType: 'identity',
      targetId: this.renewTarget(input.grantReference, input.newValidUntil), now,
    });
  }

  async renew(input: {
    administrator: VerifiedPlatformStepUpIdentity; subjectActorId: string; permission: PlatformAdminPermission;
    grantReference: string; newValidUntil: Date; approvalId: string; now?: Date;
  }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.actor(input.administrator);
    if (!actor || !this.validGrantIdentity(input.subjectActorId, input.permission, input.grantReference, input.administrator, now) ||
      actor === input.subjectActorId.trim() || !this.approvals.hasRecentMfa(input.administrator, now) ||
      !(input.newValidUntil instanceof Date) || !Number.isFinite(input.newValidUntil.getTime()) || input.newValidUntil <= now ||
      input.newValidUntil.getTime() > now.getTime() + MAX_GRANT_LIFETIME_MS) return false;
    if (!(await this.authorization.authorize({
      actorId: actor, operation: 'platform.grant.renew', targetType: 'identity',
      targetId: this.renewTarget(input.grantReference, input.newValidUntil), approvalId: input.approvalId, now,
    }))) return false;
    const event = this.auditEvent({
      actorId: actor, subjectActorId: input.subjectActorId.trim(), permission: input.permission,
      grantReference: input.grantReference, operation: 'platform.grant.renew', now,
    });
    return this.database.renewPlatformAdminGrantWithAudit({
      actorId: input.subjectActorId.trim(), permission: input.permission, grantReference: input.grantReference,
      changedBy: actor, now, newValidUntil: input.newValidUntil, event,
    });
  }

  private validGrantRequest(
    subjectActorId: string, permission: PlatformAdminPermission, grantReference: string, validUntil: Date, now: Date,
  ): boolean {
    return this.validGrantIdentity(subjectActorId, permission, grantReference, { actorId: 'request-validation' }, now) &&
      validUntil instanceof Date && Number.isFinite(validUntil.getTime()) && validUntil > now &&
      validUntil.getTime() <= now.getTime() + MAX_GRANT_LIFETIME_MS;
  }

  private validGrantIdentity(
    subjectActorId: string, permission: PlatformAdminPermission, grantReference: string,
    administrator: VerifiedPlatformStepUpIdentity, now: Date,
  ): boolean {
    return typeof subjectActorId === 'string' && !!subjectActorId.trim() && subjectActorId.length <= 256 &&
      GRANTABLE_PERMISSIONS.includes(permission) && /^[0-9a-f-]{36}$/i.test(grantReference) &&
      !!this.actor(administrator) && now instanceof Date && Number.isFinite(now.getTime());
  }

  private actor(identity: VerifiedPlatformStepUpIdentity | undefined): string | null {
    return identity && typeof identity.actorId === 'string' && !!identity.actorId.trim() &&
      identity.actorId.length <= 256 ? identity.actorId.trim() : null;
  }

  private issueTarget(subjectActorId: string, permission: PlatformAdminPermission, reference: string, validUntil: Date): string {
    return createHash('sha256').update(JSON.stringify([
      subjectActorId.trim(), permission, reference, validUntil.toISOString(),
    ])).digest('hex');
  }

  private renewTarget(reference: string, validUntil: Date): string {
    return createHash('sha256').update(JSON.stringify([reference, validUntil.toISOString()])).digest('hex');
  }

  private auditEvent(input: {
    actorId: string; subjectActorId: string; permission: PlatformAdminPermission;
    grantReference: string; operation: PlatformAdminOperation; now: Date;
  }) {
    const payload = {
      schemaVersion: 1 as const, eventId: randomUUID(), occurredAt: input.now,
      action: 'platform.admin_action' as const, outcome: 'SUCCESS' as const,
      actorId: input.actorId, operation: input.operation, targetType: 'identity' as const,
      targetId: input.grantReference, subjectActorId: input.subjectActorId,
      permission: input.permission, grantReference: input.grantReference,
    };
    return { ...payload, integrityHash: createPlatformAuditIntegrityHash(payload) };
  }

  private isDuplicateKey(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
  }
}
