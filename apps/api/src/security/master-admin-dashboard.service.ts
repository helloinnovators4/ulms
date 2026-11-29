import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

@Injectable()
export class MasterAdminDashboardService {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly audit: PlatformAuditEventService,
  ) {}

  async getOverview(actorId: string, now = new Date()) {
    if (typeof actorId !== 'string' || !actorId.trim() || actorId.length > 256) {
      throw new BadRequestException('A verified platform administrator identity is required');
    }
    if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
      throw new BadRequestException('A valid dashboard evaluation time is required');
    }

    try {
      if (!(await this.database.checkReady())) {
        throw new Error('Database readiness check failed');
      }
      const counts = await this.database.getMasterAdminDashboardCounts(now);
      await this.recordAccess(actorId.trim(), 'SUCCESS');
      return {
        status: 'ready' as const,
        generatedAt: now.toISOString(),
        ...counts,
      };
    } catch {
      await this.recordAccess(actorId.trim(), 'FAILURE');
      throw new ServiceUnavailableException('Master Admin Dashboard overview is unavailable');
    }
  }

  private async recordAccess(actorId: string, outcome: 'SUCCESS' | 'FAILURE'): Promise<void> {
    try {
      await this.audit.recordPlatformAdminAction({
        verifiedActorId: actorId,
        operation: 'audit.read',
        targetType: 'audit',
        targetId: 'master-admin-dashboard',
        outcome,
      });
    } catch {
      throw new ServiceUnavailableException('Master Admin Dashboard audit evidence could not be persisted');
    }
  }
}
