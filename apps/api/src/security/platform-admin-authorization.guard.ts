import {
  CanActivate, ExecutionContext, ForbiddenException,
  Injectable, ServiceUnavailableException, SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticatedApiRequest } from './oidc-authentication.guard';
import { PlatformAdminAuthorizationService } from './platform-admin-authorization.service';
import { PlatformAdminOperation, PlatformAdminTargetType } from './platform-audit-event.types';
import { PlatformAuditEventService } from './platform-audit-event.service';
import { isPlatformAdminTargetValid } from './platform-audit-event.types';

const PLATFORM_REQUIREMENT = 'ulms:platform-admin-requirement';
export interface RequiredPlatformAdminAction {
  operation: PlatformAdminOperation;
  targetType: PlatformAdminTargetType;
  targetId?: string;
}
export const RequirePlatformAdminAction = (
  operation: PlatformAdminOperation, targetType: PlatformAdminTargetType, targetId?: string,
) => SetMetadata(PLATFORM_REQUIREMENT, {
  operation, targetType, ...(targetId === undefined ? {} : { targetId }),
} satisfies RequiredPlatformAdminAction);

export interface PlatformAdminApiRequest extends AuthenticatedApiRequest {
  platformAdminTarget?: { readonly id: string; readonly type: PlatformAdminTargetType };
  headers: Record<string, string | string[] | undefined>;
}

@Injectable()
export class PlatformAdminAuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authorization: PlatformAdminAuthorizationService,
    private readonly platformAudit: PlatformAuditEventService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<PlatformAdminApiRequest>();
    const required = this.reflector.getAllAndOverride<RequiredPlatformAdminAction | undefined>(
      PLATFORM_REQUIREMENT, [context.getHandler(), context.getClass()],
    );
    const actorId = request.user?.sub;
    const targetId = required?.targetId ?? request.platformAdminTarget?.id;
    const targetTypeMatches = required?.targetId !== undefined ||
      request.platformAdminTarget?.type === required?.targetType;
    const trustedTarget = !!required && !!actorId && typeof targetId === 'string' && !!targetId.trim() &&
      isPlatformAdminTargetValid(required.operation, required.targetType) && targetTypeMatches;

    if (!trustedTarget) {
      throw new ForbiddenException('An explicit platform action and trusted target are required');
    }

    if (!this.hasRecentMfa(request.user)) {
      await this.recordOutcome(actorId, required, targetId, 'DENIED', request.id);
      throw new ForbiddenException('Recent multi-factor step-up authentication is required');
    }

    const approvalHeader = request.headers['x-platform-approval-id'];
    const approvalId = typeof approvalHeader === 'string' ? approvalHeader : undefined;
    let decision: { allowed: boolean; outcome: 'SUCCESS' | 'DENIED' | 'FAILURE' };
    try {
      decision = await this.authorization.evaluate({
        actorId, operation: required.operation, targetType: required.targetType,
        targetId, ...(approvalId === undefined ? {} : { approvalId }),
      });
    } catch {
      decision = { allowed: false, outcome: 'FAILURE' };
    }

    await this.recordOutcome(actorId, required, targetId, decision.outcome, request.id);
    if (decision.outcome === 'FAILURE') {
      throw new ServiceUnavailableException('Platform authorization could not be verified');
    }
    if (!decision.allowed) throw new ForbiddenException('The platform action is not authorized');
    return true;
  }

  private hasRecentMfa(identity: AuthenticatedApiRequest['user']): boolean {
    if (!identity) return false;
    const requiredAcr = process.env.OIDC_PLATFORM_ADMIN_ACR?.trim();
    const maxAgeSeconds = Number(process.env.PLATFORM_ADMIN_STEP_UP_MAX_AGE_SECONDS ?? '300');
    if (!requiredAcr || !Number.isInteger(maxAgeSeconds) || maxAgeSeconds < 60 || maxAgeSeconds > 900) return false;
    const amr = identity.amr;
    const authTime = identity.auth_time;
    const methods = Array.isArray(amr) ? amr.map((method) => String(method).toLowerCase()) : [];
    const strongMfa = methods.includes('mfa') || (methods.includes('pwd') && (methods.includes('otp') || methods.includes('hwk')));
    return identity.acr === requiredAcr && strongMfa &&
      typeof authTime === 'number' && Number.isFinite(authTime) &&
      authTime <= Math.floor(Date.now() / 1000) &&
      Math.floor(Date.now() / 1000) - authTime <= maxAgeSeconds;
  }

  private async recordOutcome(
    actorId: string,
    required: RequiredPlatformAdminAction,
    targetId: string,
    outcome: 'SUCCESS' | 'DENIED' | 'FAILURE',
    requestId?: string,
  ): Promise<void> {
    try {
      await this.platformAudit.recordPlatformAdminAction({
        verifiedActorId: actorId, operation: required.operation, targetType: required.targetType,
        targetId, outcome, ...(requestId ? { requestId } : {}),
      });
    } catch {
      throw new ServiceUnavailableException('Platform authorization audit evidence could not be persisted');
    }
  }
}
