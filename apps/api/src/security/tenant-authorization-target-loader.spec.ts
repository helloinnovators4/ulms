import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantRequestContext } from './tenant-request-context';
import { TenantAuthorizationTargetLoader } from './tenant-authorization-target-loader';

describe('TenantAuthorizationTargetLoader', () => {
  const datasetId = '123e4567-e89b-42d3-a456-426614174000';
  const dataset = {
    datasetId, name: 'ULMS autonomous test fixtures', description: 'Fictional data',
    environment: 'SANDBOX' as const,
    records: [{ fixtureId: 'demo-student-001', entityType: 'student' as const,
      demoOnly: true as const, displayName: 'Avery Example', attributes: { studentNumber: 'DEMO-STU-001' } }],
  };
  let context: TenantRequestContext;
  let findDataset: jest.Mock;
  let loader: TenantAuthorizationTargetLoader;

  beforeEach(() => {
    context = new TenantRequestContext();
    findDataset = jest.fn().mockResolvedValue(dataset);
    loader = new TenantAuthorizationTargetLoader(
      { findConsumableDemoDataDataset: findDataset } as unknown as MongoDatabaseService,
      context,
    );
  });

  it('derives tenant and authorization attributes only from verified context and persisted dataset state', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-trusted', membershipId: 'membership-1', roleIds: ['student'],
    });
    await expect(loader.loadDemoDatasetTarget(datasetId)).resolves.toEqual({
      dataset,
      resource: {
        tenantId: 'tenant-trusted',
        type: 'demo_dataset',
        id: datasetId,
        attributes: { environment: 'SANDBOX', enabled: true, hidden: false, demoOnly: true },
      },
    });
    expect(findDataset).toHaveBeenCalledWith(datasetId);
  });

  it('does not query storage without verified tenant context', async () => {
    await expect(loader.loadDemoDatasetTarget(datasetId)).resolves.toBeNull();
    expect(findDataset).not.toHaveBeenCalled();
  });

  it('rejects malformed identifiers before querying storage', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'],
    });
    await expect(loader.loadDemoDatasetTarget('../tenant-b')).resolves.toBeNull();
    expect(findDataset).not.toHaveBeenCalled();
  });

  it('does not create an authorization target for missing, disabled or hidden datasets', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'],
    });
    findDataset.mockResolvedValue(null);
    await expect(loader.loadDemoDatasetTarget(datasetId)).resolves.toBeNull();
  });
});
