import { ServiceUnavailableException } from '@nestjs/common';
import { TenantAuthorizationTargetLoader } from './tenant-authorization-target-loader';
import { AuthorizationService } from './authorization.service';
import { TenantRequestContext } from './tenant-request-context';
import { AuditEventService } from './audit-event.service';
import { TenantDemoFixtureService } from './tenant-demo-fixture.service';

describe('TenantDemoFixtureService', () => {
  const datasetId = '123e4567-e89b-42d3-a456-426614174000';
  const dataset = {
    datasetId, name: 'ULMS autonomous test fixtures', description: 'Fictional data',
    environment: 'TEST' as const,
    records: [{ fixtureId: 'demo-student-001', entityType: 'student' as const, demoOnly: true as const,
      displayName: 'Avery Example', attributes: { studentNumber: 'DEMO-STU-001' } }],
  };
  const targets = { loadDemoDatasetTarget: jest.fn() };
  const authorization = { isAllowed: jest.fn() };
  const audit = { append: jest.fn() };
  const context = new TenantRequestContext();
  const oldNodeEnv = process.env.NODE_ENV;
  const service = () => new TenantDemoFixtureService(
    targets as unknown as TenantAuthorizationTargetLoader,
    authorization as unknown as AuthorizationService,
    context,
    audit as unknown as AuditEventService,
  );

  beforeEach(() => {
    process.env.NODE_ENV = 'test';
    context.clear();
    context.establishVerifiedMembership({ actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'] });
    targets.loadDemoDatasetTarget.mockReset().mockResolvedValue({
      dataset,
      resource: { tenantId: 'tenant-a', type: 'demo_dataset', id: datasetId,
        attributes: { environment: 'TEST', enabled: true, hidden: false, demoOnly: true } },
    });
    authorization.isAllowed.mockReset().mockResolvedValue(true);
    audit.append.mockReset().mockResolvedValue(undefined);
  });

  afterAll(() => {
    if (oldNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = oldNodeEnv;
  });

  it('returns only an enabled, visible fixture after tenant-scoped policy authorization and audit', async () => {
    await expect(service().consume(datasetId, 'request-1')).resolves.toEqual(dataset);
    expect(authorization.isAllowed).toHaveBeenCalledWith(expect.objectContaining({
      action: 'demo_data.consume',
      subject: { actorId: 'actor-1', membershipId: 'membership-1', roleIds: ['student'] },
      context: { tenantId: 'tenant-a', requestId: 'request-1' },
      resource: expect.objectContaining({
        tenantId: 'tenant-a', type: 'demo_dataset', id: datasetId,
        attributes: { environment: 'TEST', enabled: true, hidden: false, demoOnly: true },
      }),
    }));
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      action: 'demo_data.consume', resourceType: 'demo_dataset', resourceId: datasetId, outcome: 'SUCCESS',
    }));
  });

  it('denies hidden, disabled or absent datasets without exposing their contents', async () => {
    targets.loadDemoDatasetTarget.mockResolvedValue(null);
    await expect(service().consume(datasetId)).resolves.toBeNull();
    expect(authorization.isAllowed).not.toHaveBeenCalled();
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'DENIED' }));
  });


  it('fails closed and records a failure when trusted target loading is unavailable', async () => {
    targets.loadDemoDatasetTarget.mockRejectedValue(new Error('database unavailable'));
    await expect(service().consume(datasetId, 'request-failure')).rejects.toThrow(ServiceUnavailableException);
    expect(authorization.isAllowed).not.toHaveBeenCalled();
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      resourceId: datasetId, outcome: 'FAILURE', requestId: 'request-failure',
    }));
  });

  it('denies when tenant policy does not grant fixture consumption', async () => {
    authorization.isAllowed.mockResolvedValue(false);
    await expect(service().consume(datasetId)).resolves.toBeNull();
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'DENIED' }));
  });

  it('fails closed when audit evidence cannot be persisted', async () => {
    audit.append.mockRejectedValue(new Error('audit unavailable'));
    await expect(service().consume(datasetId)).rejects.toThrow(ServiceUnavailableException);
  });

  it('refuses production consumption and does not read fixture records', async () => {
    process.env.NODE_ENV = 'production';
    await expect(service().consume(datasetId)).resolves.toBeNull();
    expect(targets.loadDemoDatasetTarget).not.toHaveBeenCalled();
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'DENIED' }));
  });

  it('requires an established verified tenant context and a valid dataset identifier', async () => {
    context.clear();
    await expect(service().consume(datasetId)).resolves.toBeNull();
    context.establishVerifiedMembership({ actorId: 'actor-1', tenantId: 'tenant-a', membershipId: 'membership-1', roleIds: ['student'] });
    await expect(service().consume('not-a-uuid', 'request-invalid')).resolves.toBeNull();
    expect(targets.loadDemoDatasetTarget).not.toHaveBeenCalled();
    expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
      resourceId: 'invalid-dataset-id', outcome: 'DENIED', requestId: 'request-invalid',
    }));
  });
});
