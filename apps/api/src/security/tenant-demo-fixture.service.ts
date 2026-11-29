import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { TenantAuthorizationTargetLoader } from './tenant-authorization-target-loader';
import type { ConsumedDemoFixtureDataset } from './tenant-authorization-target-loader';
export type { ConsumedDemoFixtureDataset } from './tenant-authorization-target-loader';
import { AuthorizationService } from './authorization.service';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';

/**
 * Read-only tenant consumer for MAC-governed synthetic fixtures.
 * It never copies fixture rows into institutional collections.
 */
@Injectable()
export class TenantDemoFixtureService {
  constructor(
    private readonly targets: TenantAuthorizationTargetLoader,
    private readonly authorization: AuthorizationService,
    private readonly tenantContext: TenantRequestContext,
    private readonly audit: AuditEventService,
  ) {}

  async consume(datasetId: string, requestId?: string): Promise<ConsumedDemoFixtureDataset | null> {
    if (!this.tenantContext.isEstablished) return null;
    if (typeof datasetId !== 'string' || !/^[0-9a-f-]{36}$/i.test(datasetId)) {
      await this.record('invalid-dataset-id', 'DENIED', requestId);
      return null;
    }
    const actorId = this.tenantContext.actorId;
    const tenantId = this.tenantContext.tenantId;
    const membershipId = this.tenantContext.membershipId;
    const roleIds = [...this.tenantContext.roleIds];

    if (process.env.NODE_ENV === 'production') {
      await this.record(datasetId, 'DENIED', requestId);
      return null;
    }

    let target: Awaited<ReturnType<TenantAuthorizationTargetLoader['loadDemoDatasetTarget']>>;
    try {
      target = await this.targets.loadDemoDatasetTarget(datasetId);
    } catch {
      await this.record(datasetId, 'FAILURE', requestId);
      throw new ServiceUnavailableException('Demo fixture availability could not be verified');
    }
    if (!target) {
      await this.record(datasetId, 'DENIED', requestId);
      return null;
    }

    const { dataset, resource } = target;
    const allowed = await this.authorization.isAllowed({
      action: 'demo_data.consume',
      subject: { actorId, membershipId, roleIds },
      context: { tenantId, requestId },
      resource,
    });
    if (!allowed) {
      await this.record(datasetId, 'DENIED', requestId);
      return null;
    }

    await this.record(datasetId, 'SUCCESS', requestId);
    return dataset;
  }

  private async record(datasetId: string, outcome: 'SUCCESS' | 'DENIED' | 'FAILURE', requestId?: string): Promise<void> {
    try {
      await this.audit.append({
        action: 'demo_data.consume',
        resourceType: 'demo_dataset',
        resourceId: datasetId,
        outcome,
        ...(requestId ? { requestId } : {}),
      });
    } catch {
      throw new ServiceUnavailableException('Demo fixture audit evidence could not be persisted');
    }
  }
}
