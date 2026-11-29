import { Injectable } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminOperation, PlatformAdminTargetType } from './platform-audit-event.types';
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
  constructor(private readonly database: MongoDatabaseService) {}

  async authorize(input: PlatformAdminAuthorizationInput): Promise<boolean> {
    const now = input.now ?? new Date();
    if (!input.actorId.trim() || !input.targetId.trim() ||
      !Number.isFinite(now.getTime())) return false;

    const permission = PLATFORM_ADMIN_PERMISSION_BY_OPERATION[input.operation];
    if (!permission || !(await this.database.hasActivePlatformAdminGrant(input.actorId, permission, now))) {
      return false;
    }

    if (!isHighImpactPlatformOperation(input.operation)) return true;
    if (!input.approvalId || !input.approvalId.trim()) return false;

    return this.database.consumePlatformAdminApproval({
      approvalId: input.approvalId.trim(),
      requestedBy: input.actorId,
      operation: input.operation,
      targetType: input.targetType,
      targetId: input.targetId,
      now,
    });
  }
}
