import { Injectable } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { MembershipSelectionFailureCode } from './platform-audit-event.types';

export interface ActiveTenantMembership { membershipId: string; roleIds: string[]; }
export type MembershipSelectionResult =
  | { readonly ok: true; readonly membership: ActiveTenantMembership }
  | { readonly ok: false; readonly reasonCode: Exclude<MembershipSelectionFailureCode, 'MEMBERSHIP_LOOKUP_UNAVAILABLE'> };

@Injectable()
export class TenantMembershipService {
  constructor(private readonly database: MongoDatabaseService) {}

  async findActiveMembershipResult(actorId: string, tenantId: string): Promise<MembershipSelectionResult> {
    const normalizedActorId = typeof actorId === 'string' ? actorId.trim() : '';
    const normalizedTenantId = typeof tenantId === 'string' ? tenantId.trim() : '';
    if (!normalizedActorId || normalizedActorId.length > 256 || !normalizedTenantId || normalizedTenantId.length > 128) {
      return { ok: false, reasonCode: 'REQUEST_INVALID' };
    }
    const matches = await this.database.findTenantMembershipCandidates(normalizedActorId, normalizedTenantId);
    if (matches.length === 0) return { ok: false, reasonCode: 'NO_ACTIVE_MEMBERSHIP' };
    if (matches.length !== 1) return { ok: false, reasonCode: 'AMBIGUOUS_OR_INVALID_MEMBERSHIP' };

    const membership = matches[0];
    if (!membership || membership.tenantId !== normalizedTenantId || membership.actorId !== normalizedActorId ||
      membership.status !== 'ACTIVE' || typeof membership.membershipId !== 'string' || !membership.membershipId.trim() ||
      !Array.isArray(membership.roleIds) || membership.roleIds.some((roleId) => typeof roleId !== 'string' || !roleId.trim())) {
      return { ok: false, reasonCode: 'AMBIGUOUS_OR_INVALID_MEMBERSHIP' };
    }
    const now = Date.now();
    if (membership.validFrom !== undefined &&
      (!(membership.validFrom instanceof Date) || !Number.isFinite(membership.validFrom.getTime()) || membership.validFrom.getTime() > now)) {
      return { ok: false, reasonCode: 'AMBIGUOUS_OR_INVALID_MEMBERSHIP' };
    }
    if (membership.validUntil !== undefined &&
      (!(membership.validUntil instanceof Date) || !Number.isFinite(membership.validUntil.getTime()) || membership.validUntil.getTime() <= now)) {
      return { ok: false, reasonCode: 'AMBIGUOUS_OR_INVALID_MEMBERSHIP' };
    }
    return { ok: true, membership: {
      membershipId: membership.membershipId.trim(),
      roleIds: [...new Set(membership.roleIds.map((roleId) => roleId.trim()))],
    } };
  }

  async findActiveMembership(actorId: string, tenantId: string): Promise<ActiveTenantMembership | null> {
    const result = await this.findActiveMembershipResult(actorId, tenantId);
    return result.ok ? result.membership : null;
  }
}
