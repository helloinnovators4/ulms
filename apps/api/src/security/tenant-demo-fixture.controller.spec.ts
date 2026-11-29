import { ForbiddenException } from '@nestjs/common';
import { TenantDemoFixtureController } from './tenant-demo-fixture.controller';
import { TenantDemoFixtureService } from './tenant-demo-fixture.service';

describe('TenantDemoFixtureController', () => {
  const fixtures = { consume: jest.fn() };
  const controller = () => new TenantDemoFixtureController(fixtures as unknown as TenantDemoFixtureService);
  beforeEach(() => { jest.clearAllMocks(); fixtures.consume.mockResolvedValue({ datasetId: '123e4567-e89b-42d3-a456-426614174000' }); });

  it('forwards the requested dataset and request ID to the tenant-scoped consumer', async () => {
    const request = { id: 'request-1', user: { sub: 'verified-actor', exp: 2_000_000_000 }, headers: { 'x-tenant-id': 'tenant-a' } };
    await expect(controller().consume('123e4567-e89b-42d3-a456-426614174000', request)).resolves.toEqual({
      datasetId: '123e4567-e89b-42d3-a456-426614174000',
    });
    expect(fixtures.consume).toHaveBeenCalledWith('123e4567-e89b-42d3-a456-426614174000', 'request-1');
  });

  it('does not disclose datasets rejected by the consumer authorization boundary', async () => {
    fixtures.consume.mockResolvedValue(null);
    await expect(controller().consume('123e4567-e89b-42d3-a456-426614174000', { headers: {} }))
      .rejects.toBeInstanceOf(ForbiddenException);
  });
});
