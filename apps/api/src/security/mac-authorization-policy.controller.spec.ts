import { ForbiddenException } from '@nestjs/common';
import { MacAuthorizationPolicyController } from './mac-authorization-policy.controller';

describe('MacAuthorizationPolicyController', () => {
  const policy = {
    tenantId: 'tenant-a', id: 'course-read-v1', effect: 'ALLOW' as const,
    action: 'course.read', resourceType: 'course', status: 'ACTIVE' as const,
    validFrom: '2026-11-01T00:00:00.000Z', validUntil: '2027-01-01T00:00:00.000Z',
  };
  const request = { user: { sub: 'mac-admin', acr: 'urn:ulms:admin:mfa', amr: ['pwd', 'otp'], auth_time: 1_795_943_000 } };
  const setup = () => {
    const policies = {
      requestChangeApproval: jest.fn().mockResolvedValue('123e4567-e89b-42d3-a456-426614174000'),
      applyApprovedChange: jest.fn().mockResolvedValue(true),
    };
    const approvals = { decidePolicyChange: jest.fn().mockResolvedValue(true) };
    return { controller: new MacAuthorizationPolicyController(policies as never, approvals as never), policies, approvals };
  };

  it('requests approval for a valid UTC-bounded policy using the verified requester', async () => {
    const { controller, policies } = setup();
    await expect(controller.requestChangeApproval(request as never, { policy })).resolves.toEqual({
      approvalId: '123e4567-e89b-42d3-a456-426614174000',
    });
    expect(policies.requestChangeApproval).toHaveBeenCalledWith(expect.objectContaining({
      requester: expect.objectContaining({ actorId: 'mac-admin', acr: 'urn:ulms:admin:mfa' }),
      policy: expect.objectContaining({ validFrom: new Date(policy.validFrom), validUntil: new Date(policy.validUntil) }),
    }));
  });

  it('rejects non-canonical or impossible dates before requesting approval', async () => {
    const { controller, policies } = setup();
    await expect(controller.requestChangeApproval(request as never, {
      policy: { ...policy, validFrom: '2026-02-30T00:00:00.000Z' },
    })).rejects.toBeInstanceOf(ForbiddenException);
    expect(policies.requestChangeApproval).not.toHaveBeenCalled();
  });

  it('routes decisions through policy-scoped approval verification', async () => {
    const { controller, approvals } = setup();
    await expect(controller.decideChangeApproval(request as never, '123e4567-e89b-42d3-a456-426614174000', {
      decision: 'APPROVED',
    })).resolves.toEqual({ decided: true });
    expect(approvals.decidePolicyChange).toHaveBeenCalledWith(expect.objectContaining({
      approver: expect.objectContaining({ actorId: 'mac-admin' }),
      approvalId: '123e4567-e89b-42d3-a456-426614174000', decision: 'APPROVED',
    }));
  });

  it('applies only an approved change with an approval reference', async () => {
    const { controller, policies } = setup();
    await expect(controller.applyApprovedChange(request as never, {
      policy, approvalId: '123e4567-e89b-42d3-a456-426614174000',
    })).resolves.toEqual({ applied: true });
    expect(policies.applyApprovedChange).toHaveBeenCalledWith(expect.objectContaining({
      administrator: expect.objectContaining({ actorId: 'mac-admin' }),
      approvalId: '123e4567-e89b-42d3-a456-426614174000',
    }));
  });

  it('rejects absent approval identifiers and failed policy operations', async () => {
    const { controller, policies } = setup();
    await expect(controller.applyApprovedChange(request as never, { policy })).rejects.toBeInstanceOf(ForbiddenException);
    policies.requestChangeApproval.mockResolvedValue(null);
    await expect(controller.requestChangeApproval(request as never, { policy })).rejects.toBeInstanceOf(ForbiddenException);
  });
});
