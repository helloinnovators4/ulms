import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminApprovalService, VerifiedPlatformStepUpIdentity } from './platform-admin-approval.service';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { PlatformAdminPermission } from './platform-admin-authorization.types';

export type PlatformGrantInventoryStatus = 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'EXPIRED';

export interface PlatformGrantInventoryItem {
  readonly actorId: string;
  readonly permission: PlatformAdminPermission;
  readonly status: PlatformGrantInventoryStatus;
  readonly validFrom: Date;
  readonly validUntil: Date;
  readonly grantedBy: string;
  readonly grantReference: string;
}

export interface PlatformGrantInventoryPage {
  readonly items: readonly PlatformGrantInventoryItem[];
  readonly nextCursor: string | null;
}

@Injectable()
export class PlatformAdminGrantInventoryService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly authorization: PlatformAdminAuthorizationService,
    private readonly approvals: PlatformAdminApprovalService,
    private readonly audit: PlatformAuditEventService,
  ) {}

  async list(input: {
    administrator: VerifiedPlatformStepUpIdentity;
    filter?: {
      actorId?: string;
      permission?: PlatformAdminPermission;
      status?: PlatformGrantInventoryStatus;
    };
    cursor?: string;
    limit?: number;
    now?: Date;
  }): Promise<PlatformGrantInventoryPage | null> {
    const now = input.now ?? new Date();
    const actorId = this.actor(input.administrator);
    const limit = input.limit ?? 25;
    const filter = input.filter ?? {};

    if (!actorId || 
      !Number.isFinite(now.getTime()) || !Number.isInteger(limit) || limit < 1 || limit > 100 ||
      (input.cursor !== undefined && !/^[0-9a-f-]{36}$/i.test(input.cursor)) ||
      (filter.actorId !== undefined && (typeof filter.actorId !== 'string' || !filter.actorId.trim() || filter.actorId.length > 256)) ||
      (filter.permission !== undefined && !this.validPermission(filter.permission)) ||
      (filter.status !== undefined && !['ACTIVE', 'SUSPENDED', 'REVOKED', 'EXPIRED'].includes(filter.status))) {
      return null;
    }

    if (!this.approvals.hasRecentMfa(input.administrator, now)) {
      await this.recordAccess(actorId, 'DENIED');
      return null;
    }
    const decision = await this.authorization.evaluate({
      actorId, operation: 'platform.grant.read', targetType: 'identity', targetId: 'inventory', now,
    });
    if (decision.outcome !== 'SUCCESS' || !decision.allowed) {
      await this.recordAccess(actorId, decision.outcome);
      return null;
    }

    try {
      const page = await this.database.listPlatformAdminGrants({
        ...(filter.actorId === undefined ? {} : { actorId: filter.actorId.trim() }),
        ...(filter.permission === undefined ? {} : { permission: filter.permission }),
        ...(filter.status === undefined ? {} : { status: filter.status }),
        ...(input.cursor === undefined ? {} : { afterGrantReference: input.cursor }),
        limit,
        now,
      });
      await this.recordAccess(actorId, 'SUCCESS');
      return {
        items: page.items.map(item => ({
          ...item,
          status: item.status === 'ACTIVE' && item.validUntil.getTime() <= now.getTime()
            ? 'EXPIRED' as const : item.status,
        })),
        nextCursor: page.nextCursor,
      };
    } catch (error) {
      await this.recordAccess(actorId, 'FAILURE');
      throw error;
    }
  }

  private async recordAccess(actorId: string, outcome: 'SUCCESS' | 'DENIED' | 'FAILURE'): Promise<void> {
    try {
      await this.audit.recordPlatformAdminAction({
        verifiedActorId: actorId, operation: 'platform.grant.read',
        targetType: 'identity', targetId: 'inventory', outcome,
      });
    } catch {
      throw new ServiceUnavailableException('Platform grant inventory audit evidence could not be persisted');
    }
  }

  private actor(identity: VerifiedPlatformStepUpIdentity | undefined): string | null {
    return identity && typeof identity.actorId === 'string' && !!identity.actorId.trim() &&
      identity.actorId.length <= 256 ? identity.actorId.trim() : null;
  }

  private validPermission(value: string): value is PlatformAdminPermission {
    return [
      'tenant.lifecycle.manage', 'tenant.configuration.manage', 'platform.policy.manage',
      'platform.configuration.manage', 'identity.platform_access.manage', 'platform.action.approve',
      'platform.grant.manage', 'platform.demo_data.manage', 'platform.integration.manage',
      'platform.infrastructure.manage', 'audit.read', 'audit.export',
    ].includes(value);
  }
}
