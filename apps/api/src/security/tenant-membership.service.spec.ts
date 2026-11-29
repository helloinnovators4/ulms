import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantMembershipService } from './tenant-membership.service';

describe('TenantMembershipService', () => {
  const now = Date.now();
  const makeService = (membership: unknown) => {
    const toArray = jest.fn().mockResolvedValue(
      membership === null || membership === undefined ? [] : Array.isArray(membership) ? membership : [membership],
    );
    const cursor = { limit: jest.fn().mockReturnThis(), toArray };
    const find = jest.fn().mockReturnValue(cursor);
    const database = {
      tenantCollection: jest.fn().mockReturnValue({ find }),
    } as unknown as MongoDatabaseService;
    return { service: new TenantMembershipService(database), database, find, cursor, toArray };
  };

  it('queries membership inside the requested tenant scope', async () => {
    const { service, database, find, cursor } = makeService({
      tenantId: 'tenant-a',
      actorId: 'actor-1',
      membershipId: 'membership-1',
      status: 'ACTIVE',
      roleIds: ['student'],
    });
    await expect(service.findActiveMembership('actor-1', 'tenant-a')).resolves.toEqual({
      membershipId: 'membership-1',
      roleIds: ['student'],
    });
    expect(database.tenantCollection).toHaveBeenCalledWith('tenant_memberships', 'tenant-a');
    expect(find).toHaveBeenCalledWith({ actorId: 'actor-1', status: 'ACTIVE' });
    expect(cursor.limit).toHaveBeenCalledWith(2);
  });

  it.each([
    null,
    undefined,
    { membershipId: '', roleIds: [] },
    { membershipId: 'm', roleIds: 'student' },
    { membershipId: 'm', roleIds: [42] },
  ])('rejects absent or malformed memberships: %p', async (membership) => {
    const { service } = makeService(membership);
    await expect(service.findActiveMembership('actor-1', 'tenant-a')).resolves.toBeNull();
  });

  it('rejects duplicate active memberships instead of selecting an arbitrary record', async () => {
    const { service, cursor } = makeService([
      { membershipId: 'm1', roleIds: ['student'] },
      { membershipId: 'm2', roleIds: ['administrator'] },
    ]);
    await expect(service.findActiveMembership('actor-1', 'tenant-a')).resolves.toBeNull();
    expect(cursor.limit).toHaveBeenCalledWith(2);
  });

  it('rejects memberships that have not started or have expired', async () => {
    const futureService = makeService({
      membershipId: 'm1',
      roleIds: [],
      validFrom: new Date(now + 60_000),
    }).service;
    const expiredService = makeService({
      membershipId: 'm2',
      roleIds: [],
      validUntil: new Date(now - 60_000),
    }).service;
    await expect(futureService.findActiveMembership('actor-1', 'tenant-a')).resolves.toBeNull();
    await expect(expiredService.findActiveMembership('actor-1', 'tenant-a')).resolves.toBeNull();
  });

  it('rejects invalid date fields and blank identity or tenant values', async () => {
    const { service, find } = makeService({
      membershipId: 'm1',
      roleIds: [],
      validUntil: 'not-a-date',
    });
    await expect(service.findActiveMembership('actor-1', 'tenant-a')).resolves.toBeNull();
    await expect(service.findActiveMembership(' ', 'tenant-a')).resolves.toBeNull();
    await expect(service.findActiveMembership('actor-1', ' ')).resolves.toBeNull();
    expect(find).toHaveBeenCalledTimes(1);
  });
});
