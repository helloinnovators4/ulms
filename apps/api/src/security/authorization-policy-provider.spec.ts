import { AuthorizationPolicySource } from './authorization.service';
import { AuthorizationDecisionInput, AuthorizationPolicyRule } from './authorization.types';
import { MongoDatabaseService } from '../database/mongo-database.service';

describe('tenant authorization policy provider', () => {
  const input: AuthorizationDecisionInput = {
    action: 'demo_data.consume',
    subject: { actorId: 'actor-1', membershipId: 'membership-1', roleIds: ['student'] },
    context: { tenantId: 'tenant-a', requestId: 'request-1' },
    resource: { tenantId: 'tenant-a', type: 'demo_dataset', id: 'dataset-1', attributes: { enabled: true, hidden: false } },
  };
  it('loads policies through the database boundary using trusted tenant/action/resource context', async () => {
    const rules: AuthorizationPolicyRule[] = [{ id: 'policy-1', effect: 'ALLOW', action: input.action, resourceType: 'demo_dataset', roleIds: ['student'] }];
    const database = { findAuthorizationPolicies: jest.fn().mockResolvedValue(rules) } as unknown as MongoDatabaseService;
    const source = new AuthorizationPolicySource(database);
    await expect(source.getPolicies(input)).resolves.toEqual(rules);
    expect(database.findAuthorizationPolicies).toHaveBeenCalledWith(input);
  });
  it('returns no grants when no database provider is configured', async () => {
    await expect(new AuthorizationPolicySource().getPolicies(input)).resolves.toEqual([]);
  });
});
