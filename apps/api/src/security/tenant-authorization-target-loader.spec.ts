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


describe('TenantAuthorizationTargetLoader current membership target', () => {
  const now = new Date('2026-11-29T12:00:00.000Z');
  const membership = {
    tenantId: 'tenant-a', actorId: 'actor-1', membershipId: 'membership-1',
    status: 'ACTIVE' as const, roleIds: ['student', 'registrar'],
    validFrom: new Date('2026-01-01T00:00:00.000Z'),
    validUntil: new Date('2027-01-01T00:00:00.000Z'),
  };
  let context: TenantRequestContext;
  let findMemberships: jest.Mock;
  let loader: TenantAuthorizationTargetLoader;

  beforeEach(() => {
    context = new TenantRequestContext();
    findMemberships = jest.fn().mockResolvedValue([membership]);
    loader = new TenantAuthorizationTargetLoader(
      {
        findConsumableDemoDataDataset: jest.fn(),
        findTenantMembershipCandidates: findMemberships,
      } as unknown as MongoDatabaseService,
      context,
    );
  });

  it('derives the membership target from the verified actor/tenant and current persisted membership', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1',
      roleIds: ['registrar', 'student'],
    });
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toEqual({
      tenantId: 'tenant-a',
      type: 'tenant_membership',
      id: 'membership-1',
      attributes: {
        actorId: 'actor-1', status: 'ACTIVE', roleIds: ['registrar', 'student'],
        validFrom: '2026-01-01T00:00:00.000Z', validUntil: '2027-01-01T00:00:00.000Z',
      },
    });
    expect(findMemberships).toHaveBeenCalledWith('actor-1', 'tenant-a');
  });

  it('does not query membership storage without verified context', async () => {
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toBeNull();
    expect(findMemberships).not.toHaveBeenCalled();
  });

  it('rejects ambiguous active memberships instead of selecting one', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1',
      roleIds: ['student', 'registrar'],
    });
    findMemberships.mockResolvedValue([membership, { ...membership, membershipId: 'membership-2' }]);
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toBeNull();
  });

  it('rejects a membership whose persisted identifier or roles differ from verified context', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'],
    });
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toBeNull();
    findMemberships.mockResolvedValue([{ ...membership, membershipId: 'membership-other' }]);
    context.clear();
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1',
      roleIds: ['student', 'registrar'],
    });
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toBeNull();
  });

  it('rejects expired and not-yet-effective memberships', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1',
      roleIds: ['student', 'registrar'],
    });
    findMemberships.mockResolvedValue([{ ...membership, validUntil: new Date('2026-11-29T11:59:59.000Z') }]);
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toBeNull();
    findMemberships.mockResolvedValue([{ ...membership, validFrom: new Date('2026-11-29T12:00:01.000Z') }]);
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toBeNull();
  });

  it('rejects invalid evaluation times and malformed persisted validity dates', async () => {
    context.establishVerifiedMembership({
      actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1',
      roleIds: ['student', 'registrar'],
    });
    await expect(loader.loadCurrentMembershipTarget(new Date(Number.NaN))).resolves.toBeNull();
    findMemberships.mockResolvedValue([{ ...membership, validFrom: 'not-a-date' as unknown as Date }]);
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toBeNull();
    findMemberships.mockResolvedValue([{ ...membership, validUntil: 'not-a-date' as unknown as Date }]);
    await expect(loader.loadCurrentMembershipTarget(now)).resolves.toBeNull();
  });
});
