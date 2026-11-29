import {
  Body, Controller, ForbiddenException, Param, Post, Req, UseGuards,
} from '@nestjs/common';
import { AuthenticatedApiRequest, OidcAuthenticationGuard } from './oidc-authentication.guard';
import { PlatformAdminApprovalService, VerifiedPlatformStepUpIdentity } from './platform-admin-approval.service';
import { PlatformAuthorizationPolicyService, TenantAuthorizationPolicyInput } from './platform-authorization-policy.service';

interface PolicyAdminRequest extends AuthenticatedApiRequest {
  user?: AuthenticatedApiRequest['user'] & { acr?: string; amr?: string[]; auth_time?: number };
}
interface PolicyBody {
  policy?: Omit<TenantAuthorizationPolicyInput, 'validFrom' | 'validUntil'> & {
    validFrom?: string; validUntil?: string;
  };
  approvalId?: string;
}

@Controller('platform/mac/authorization-policies')
@UseGuards(OidcAuthenticationGuard)
export class MacAuthorizationPolicyController {
  constructor(
    private readonly policies: PlatformAuthorizationPolicyService,
    private readonly approvals: PlatformAdminApprovalService,
  ) {}

  @Post('approvals')
  async requestChangeApproval(@Req() request: PolicyAdminRequest, @Body() body: PolicyBody) {
    const policy = this.parsePolicy(body?.policy);
    if (!policy) throw new ForbiddenException('A valid bounded tenant policy is required');
    const approvalId = await this.policies.requestChangeApproval({
      requester: this.identity(request), policy,
    });
    if (!approvalId) throw new ForbiddenException('Policy change approval was not authorized or accepted');
    return { approvalId };
  }

  @Post('approvals/:approvalId/decision')
  async decideChangeApproval(
    @Req() request: PolicyAdminRequest,
    @Param('approvalId') approvalId: string,
    @Body() body: { decision?: 'APPROVED' | 'REJECTED' },
  ) {
    const decided = await this.approvals.decidePolicyChange({
      approver: this.identity(request), approvalId,
      decision: body?.decision as 'APPROVED' | 'REJECTED',
    });
    if (!decided) throw new ForbiddenException('Policy approval decision was not authorized or accepted');
    return { decided: true };
  }

  @Post('apply')
  async applyApprovedChange(@Req() request: PolicyAdminRequest, @Body() body: PolicyBody) {
    const policy = this.parsePolicy(body?.policy);
    if (!policy || typeof body?.approvalId !== 'string') {
      throw new ForbiddenException('A valid policy and approval reference are required');
    }
    const applied = await this.policies.applyApprovedChange({
      administrator: this.identity(request), policy, approvalId: body.approvalId,
    });
    if (!applied) throw new ForbiddenException('Approved policy change was not authorized or accepted');
    return { applied: true };
  }

  private identity(request: PolicyAdminRequest): VerifiedPlatformStepUpIdentity {
    const user = request.user;
    if (!user?.sub) throw new ForbiddenException('A verified MAC administrator identity is required');
    return {
      actorId: user.sub,
      ...(typeof user.acr === 'string' ? { acr: user.acr } : {}),
      ...(Array.isArray(user.amr) ? { amr: user.amr.filter((item): item is string => typeof item === 'string') } : {}),
      ...(typeof user.auth_time === 'number' ? { auth_time: user.auth_time } : {}),
    };
  }

  private parsePolicy(raw: PolicyBody['policy']): TenantAuthorizationPolicyInput | null {
    if (!raw || typeof raw !== 'object' || typeof raw.validFrom !== 'string' ||
      typeof raw.validUntil !== 'string') return null;
    const validFrom = this.parseUtcDate(raw.validFrom);
    const validUntil = this.parseUtcDate(raw.validUntil);
    if (!validFrom || !validUntil) return null;
    const { validFrom: _from, validUntil: _until, ...policy } = raw;
    return { ...policy, validFrom, validUntil } as TenantAuthorizationPolicyInput;
  }

  private parseUtcDate(value: string): Date | null {
    if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$/.test(value)) return null;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString() === value ? date : null;
  }
}
