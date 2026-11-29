import { Injectable } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { AuthorizationResource } from './authorization.types';
import { TenantRequestContext } from './tenant-request-context';

export type ConsumedDemoFixtureDataset = NonNullable<
  Awaited<ReturnType<MongoDatabaseService['findConsumableDemoDataDataset']>>
>;

export interface LoadedTenantAuthorizationTarget {
  dataset: ConsumedDemoFixtureDataset;
  resource: AuthorizationResource;
}

/**
 * Resolves authorization targets from persisted state and a verified request
 * context. Callers provide only a resource identifier, never policy attributes
 * or a tenant identifier.
 */
@Injectable()
export class TenantAuthorizationTargetLoader {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenantContext: TenantRequestContext,
  ) {}

  async loadDemoDatasetTarget(datasetId: string): Promise<LoadedTenantAuthorizationTarget | null> {
    if (!this.tenantContext.isEstablished || typeof datasetId !== 'string' ||
      !/^[0-9a-f-]{36}$/i.test(datasetId)) return null;

    const dataset = await this.database.findConsumableDemoDataDataset(datasetId);
    if (!dataset) return null;

    return {
      dataset,
      resource: {
        tenantId: this.tenantContext.tenantId,
        type: 'demo_dataset',
        id: dataset.datasetId,
        attributes: {
          environment: dataset.environment,
          enabled: true,
          hidden: false,
          demoOnly: true,
        },
      },
    };
  }
}
