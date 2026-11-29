import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantMembershipService } from './tenant-membership.service';

describe('TenantMembershipService', () => {
  const now = Date.now();
  const makeService = (membership: unknown) => {
    const matches = membership === null || membership === undefined ? [] : Array.isArray(membership) ? membership : [membership];
    const database = { findTenantMembershipCandidates: jest.fn().mockResolvedValue(matches) } as unknown as MongoDatabaseService;
    return { service: new TenantMembershipService(database), database };
  };
  const valid = { tenantId: 'tenant-a', actorId: 'actor-1', membershipId: 'membership-1', status: 'ACTIVE', roleIds: ['student'] };

  it('queries active candidates using both verified actor and requested tenant', async () => {
    const { service, database } = makeService(valid);
    await expect(service.findActiveMembership('actor-1', 'tenant-a')).resolves.toEqual({ membershipId: 'membership-1', roleIds: ['student'] });
    expect(database.findTenantMembershipCandidates).toHaveBeenCalledWith('actor-1', 'tenant-a');
  });
  it.each([null, undefined, { ...valid, membershipId: '' }, { ...valid, roleIds: 'student' },
    { ...valid, roleIds: [42] }, { ...valid, status: 'SUSPENDED' }, { ...valid, tenantId: 'tenant-b' }, { ...valid, actorId: 'actor-2' }])(
    'rejects absent, malformed, or mismatched memberships: %p', async (membership) => {
      const { service } = makeService(membership);
      await expect(service.findActiveMembership('actor-1', 'tenant-a')).resolves.toBeNull();
    });
  it('classifies missing memberships without including the tenant identifier', async () => {
    const { service, database } = makeService(null);
    await expect(service.findActiveMembershipResult('actor-1', 'tenant-a')).resolves.toEqual({ ok: false, reasonCode: 'NO_ACTIVE_MEMBERSHIP' });
    expect(database.findTenantMembershipCandidates).toHaveBeenCalledWith('actor-1', 'tenant-a');
  });
  it('classifies duplicate active memberships as ambiguous and fails closed', async () => {
    const { service } = makeService([valid, { ...valid, membershipId: 'membership-2' }]);
    await expect(service.findActiveMembershipResult('actor-1', 'tenant-a')).resolves.toEqual({ ok: false, reasonCode: 'AMBIGUOUS_OR_INVALID_MEMBERSHIP' });
    await expect(service.findActiveMembership('actor-1', 'tenant-a')).resolves.toBeNull();
  });
  it('classifies malformed, future-dated, expired, and invalid-date records', async () => {
    for (const membership of [
      { ...valid, membershipId: '' }, { ...valid, validFrom: new Date(now + 60_000) },
      { ...valid, validUntil: new Date(now - 60_000) }, { ...valid, validUntil: 'not-a-date' },
    ]) {
      const { service } = makeService(membership);
      await expect(service.findActiveMembershipResult('actor-1', 'tenant-a')).resolves.toEqual({
        ok: false, reasonCode: 'AMBIGUOUS_OR_INVALID_MEMBERSHIP',
      });
    }
  });
  it('classifies malformed actor or tenant input before querying', async () => {
    const { service, database } = makeService(valid);
    await expect(service.findActiveMembershipResult(' ', 'tenant-a')).resolves.toEqual({ ok: false, reasonCode: 'REQUEST_INVALID' });
    await expect(service.findActiveMembershipResult('actor-1', ' ')).resolves.toEqual({ ok: false, reasonCode: 'REQUEST_INVALID' });
    expect(database.findTenantMembershipCandidates).not.toHaveBeenCalled();
  });
});
