import { Injectable } from '@nestjs/common';
import { MongoDatabaseService } from '../database/mongo-database.service';

export interface ActiveTenantMembership { membershipId: string; roleIds: string[]; }

@Injectable()
export class TenantMembershipService {
  constructor(private readonly database: MongoDatabaseService) {}

  async findActiveMembership(actorId: string, tenantId: string): Promise<ActiveTenantMembership | null> {
    const normalizedActorId = actorId.trim();
    const normalizedTenantId = tenantId.trim();
    if (!normalizedActorId || !normalizedTenantId) return null;
    const matches = await this.database.findTenantMembershipCandidates(normalizedActorId, normalizedTenantId);
    if (matches.length !== 1) return null;
    const membership = matches[0];
    if (!membership || membership.tenantId !== normalizedTenantId || membership.actorId !== normalizedActorId ||
      membership.status !== 'ACTIVE' || typeof membership.membershipId !== 'string' ||
      !membership.membershipId.trim() || !Array.isArray(membership.roleIds) ||
      membership.roleIds.some((roleId) => typeof roleId !== 'string' || !roleId.trim())) return null;
    const now = Date.now();
    if (membership.validFrom !== undefined &&
      (!(membership.validFrom instanceof Date) || membership.validFrom.getTime() > now)) return null;
    if (membership.validUntil !== undefined &&
      (!(membership.validUntil instanceof Date) || membership.validUntil.getTime() <= now)) return null;
    return { membershipId: membership.membershipId.trim(),
      roleIds: [...new Set(membership.roleIds.map((roleId) => roleId.trim()))] };
  }
}
