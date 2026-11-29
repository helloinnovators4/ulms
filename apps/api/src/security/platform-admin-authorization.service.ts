import { Injectable } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { PlatformAdminOperation, PlatformAdminTargetType, isPlatformAdminTargetValid } from './platform-audit-event.types';
import {
  isHighImpactPlatformOperation,
  PLATFORM_ADMIN_PERMISSION_BY_OPERATION,
} from './platform-admin-authorization.types';

export interface PlatformAdminAuthorizationInput {
  actorId: string;
  operation: PlatformAdminOperation;
  targetType: PlatformAdminTargetType;
  targetId: string;
  approvalId?: string;
  now?: Date;
}

@Injectable()
export class PlatformAdminAuthorizationService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly auditEvents: PlatformAuditEventService,
  ) {}

  async evaluate(input: PlatformAdminAuthorizationInput): Promise<{
    allowed: boolean;
    outcome: 'SUCCESS' | 'DENIED' | 'FAILURE';
  }> {
    const now = input?.now ?? new Date();
    if (typeof input?.actorId !== 'string' || !input.actorId.trim() || input.actorId.length > 256 ||
      typeof input.targetId !== 'string' || !input.targetId.trim() || input.targetId.length > 256 ||
      typeof input.operation !== 'string' || typeof input.targetType !== 'string' ||
      !isPlatformAdminTargetValid(input.operation, input.targetType) ||
      !(now instanceof Date) || !Number.isFinite(now.getTime())) {
      return { allowed: false, outcome: 'DENIED' };
    }

    try {
      const permission = PLATFORM_ADMIN_PERMISSION_BY_OPERATION[input.operation];
      if (!permission || !(await this.database.hasActivePlatformAdminGrant(input.actorId, permission, now))) {
        return { allowed: false, outcome: 'DENIED' };
      }

      if (!isHighImpactPlatformOperation(input.operation)) return { allowed: true, outcome: 'SUCCESS' };
      if (typeof input.approvalId !== 'string' || !/^[0-9a-f-]{36}$/i.test(input.approvalId)) {
        return { allowed: false, outcome: 'DENIED' };
      }

      const consumed = await this.database.consumePlatformAdminApproval({
        approvalId: input.approvalId.trim(),
        requestedBy: input.actorId,
        operation: input.operation,
        targetType: input.targetType,
        targetId: input.targetId,
        now,
        event: this.auditEvents.createPlatformApprovalEvent({ verifiedActorId: input.actorId,
          operation: 'platform.approval.consume', approvalId: input.approvalId.trim(), occurredAt: now }),
      });
      return consumed ? { allowed: true, outcome: 'SUCCESS' } : { allowed: false, outcome: 'DENIED' };
    } catch {
      return { allowed: false, outcome: 'FAILURE' };
    }
  }

  async authorize(input: PlatformAdminAuthorizationInput): Promise<boolean> {
    return (await this.evaluate(input)).allowed;
  }
}
