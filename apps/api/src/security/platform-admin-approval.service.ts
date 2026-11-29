import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { PlatformAdminOperation, PlatformAdminTargetType, isPlatformAdminTargetValid } from './platform-audit-event.types';
import { PLATFORM_ADMIN_PERMISSION_BY_OPERATION, isHighImpactPlatformOperation } from './platform-admin-authorization.types';

export interface VerifiedPlatformStepUpIdentity {
  readonly actorId: string;
  readonly acr?: string;
  readonly amr?: readonly string[];
  readonly auth_time?: number;
}

@Injectable()
export class PlatformAdminApprovalService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly auditEvents: PlatformAuditEventService,
  ) {}

  async request(input: {
    requester: VerifiedPlatformStepUpIdentity;
    operation: PlatformAdminOperation;
    targetType: PlatformAdminTargetType;
    targetId: string;
    now?: Date;
  }): Promise<string | null> {
    const now = input.now ?? new Date();
    const actor = this.validActor(input.requester);
    if (!actor || !this.hasRecentMfa(input.requester, now) ||
      !isHighImpactPlatformOperation(input.operation) ||
      !isPlatformAdminTargetValid(input.operation, input.targetType) ||
      typeof input.targetId !== 'string' || !input.targetId.trim() || input.targetId.length > 256 ||
      !Number.isFinite(now.getTime())) return null;

    const permission = PLATFORM_ADMIN_PERMISSION_BY_OPERATION[input.operation];
    if (!permission || !(await this.database.hasActivePlatformAdminGrant(actor, permission, now))) return null;

    const approvalId = randomUUID();
    await this.database.createPlatformAdminApprovalRequest({
      approvalId, requestedBy: actor, operation: input.operation, targetType: input.targetType,
      targetId: input.targetId.trim(), now, expiresAt: new Date(now.getTime() + 10 * 60 * 1000),
      event: this.auditEvents.createPlatformApprovalEvent({ verifiedActorId: actor, operation: 'platform.approval.request', approvalId, occurredAt: now }),
    });
    return approvalId;
  }

  async decidePolicyChange(input: {
    approver: VerifiedPlatformStepUpIdentity;
    approvalId: string;
    decision: 'APPROVED' | 'REJECTED';
    now?: Date;
  }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.validActor(input.approver);
    if (!actor || !this.hasRecentMfa(input.approver, now) ||
      (input.decision !== 'APPROVED' && input.decision !== 'REJECTED') ||
      !Number.isFinite(now.getTime()) ||
      !(await this.database.hasActivePlatformAdminGrant(actor, 'platform.action.approve', now)) ||
      typeof input.approvalId !== 'string' || !/^[0-9a-f-]{36}$/i.test(input.approvalId)) return false;
    const scope = await this.database.getPlatformAdminApprovalScope(input.approvalId);
    if (!scope || scope.targetType !== 'platform_policy' || scope.operation !== 'platform.policy.update') return false;
    return this.decide(input);
  }

  async decideDemoData(input: {
    approver: VerifiedPlatformStepUpIdentity;
    approvalId: string;
    decision: 'APPROVED' | 'REJECTED';
    now?: Date;
  }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.validActor(input.approver);
    if (!actor || !this.hasRecentMfa(input.approver, now) ||
      (input.decision !== 'APPROVED' && input.decision !== 'REJECTED') ||
      !Number.isFinite(now.getTime()) ||
      !(await this.database.hasActivePlatformAdminGrant(actor, 'platform.action.approve', now)) ||
      typeof input.approvalId !== 'string' || !/^[0-9a-f-]{36}$/i.test(input.approvalId)) return false;
    const scope = await this.database.getPlatformAdminApprovalScope(input.approvalId);
    const demoOperations: readonly PlatformAdminOperation[] = [
      'platform.demo_data.create', 'platform.demo_data.enable', 'platform.demo_data.disable',
      'platform.demo_data.hide', 'platform.demo_data.unhide', 'platform.demo_data.remove',
    ];
    if (!scope || scope.targetType !== 'demo_dataset' || !demoOperations.includes(scope.operation)) return false;
    return this.decide(input);
  }

  async decide(input: {
    approver: VerifiedPlatformStepUpIdentity;
    approvalId: string;
    decision: 'APPROVED' | 'REJECTED';
    now?: Date;
  }): Promise<boolean> {
    const now = input.now ?? new Date();
    const actor = this.validActor(input.approver);
    if (!actor || !this.hasRecentMfa(input.approver, now) ||
      !/^[0-9a-f-]{36}$/i.test(input.approvalId) ||
      (input.decision !== 'APPROVED' && input.decision !== 'REJECTED') ||
      !Number.isFinite(now.getTime())) return false;

    if (!(await this.database.hasActivePlatformAdminGrant(actor, 'platform.action.approve', now))) return false;
    return this.database.decidePlatformAdminApproval({
      approvalId: input.approvalId, approverId: actor, decision: input.decision, now,
      event: this.auditEvents.createPlatformApprovalEvent({ verifiedActorId: actor,
        operation: input.decision === 'APPROVED' ? 'platform.approval.approve' : 'platform.approval.reject',
        approvalId: input.approvalId, occurredAt: now }),
    });
  }

  private validActor(identity: VerifiedPlatformStepUpIdentity | undefined): string | null {
    return identity && typeof identity.actorId === 'string' && !!identity.actorId.trim() &&
      identity.actorId.length <= 256 ? identity.actorId.trim() : null;
  }

  hasRecentMfa(identity: VerifiedPlatformStepUpIdentity, now: Date): boolean {
    const requiredAcr = process.env.OIDC_PLATFORM_ADMIN_ACR?.trim();
    const maxAgeSeconds = Number(process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS ?? '300');
    if (!requiredAcr || !Number.isInteger(maxAgeSeconds) || maxAgeSeconds < 60 || maxAgeSeconds > 900) return false;
    const methods = Array.isArray(identity.amr) ? identity.amr.map((method) => String(method).toLowerCase()) : [];
    const strongMfa = methods.includes('mfa') ||
      (methods.includes('pwd') && (methods.includes('otp') || methods.includes('hwk')));
    const current = Math.floor(now.getTime() / 1000);
    return identity.acr === requiredAcr && strongMfa &&
      typeof identity.auth_time === 'number' && Number.isFinite(identity.auth_time) &&
      identity.auth_time <= current && current - identity.auth_time <= maxAgeSeconds;
  }
}
