import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { PlatformAuditEventService } from './platform-audit-event.service';

type DashboardCounts = Awaited<ReturnType<MongoDatabaseService['getMasterAdminDashboardCounts']>>;

/** Fail closed if aggregate subtotals are incomplete or internally inconsistent. */
function hasValidDashboardCounts(counts: DashboardCounts): boolean {
  if (!counts || typeof counts !== 'object' || !counts.demoDatasets || !counts.platformAdminActions) return false;
  const scalarCounts = [
    counts.activePlatformGrants, counts.pendingPlatformApprovals, counts.activeTenantMemberships,
    ...Object.values(counts.demoDatasets), ...Object.values(counts.platformAdminActions),
  ];
  if (scalarCounts.some(value => !Number.isSafeInteger(value) || value < 0)) return false;
  if (counts.activePlatformGrants > 100_000 || counts.pendingPlatformApprovals > 100_000 ||
      counts.activeTenantMemberships > 1_000_000 ||
      Object.values(counts.demoDatasets).some(value => value > 100_000) ||
      Object.values(counts.platformAdminActions).some(value => value > 100_000)) return false;
  const datasets = counts.demoDatasets;
  return datasets.enabled + datasets.disabled === datasets.total &&
    datasets.hidden + datasets.visible === datasets.total &&
    datasets.test + datasets.sandbox === datasets.total;
}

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
      if (!hasValidDashboardCounts(counts)) {
        throw new Error('Master Admin Dashboard aggregate integrity validation failed');
      }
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
