import { Injectable } from '@nestjs/common';
import { TenantDocument } from '../database/tenant-scoped-collection';
import { MongoDatabaseService } from '../database/mongo-database.service';

interface TenantMembershipDocument extends TenantDocument {
  actorId: string;
  membershipId: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  roleIds: string[];
  validFrom?: Date;
  validUntil?: Date;
}

export interface ActiveTenantMembership {
  membershipId: string;
  roleIds: string[];
}

@Injectable()
export class TenantMembershipService {
  constructor(private readonly database: MongoDatabaseService) {}

  async findActiveMembership(
    actorId: string,
    tenantId: string,
  ): Promise<ActiveTenantMembership | null> {
    const normalizedActorId = actorId.trim();
    const normalizedTenantId = tenantId.trim();
    if (!normalizedActorId || !normalizedTenantId) return null;

    const matches = await this.database
      .tenantCollection<TenantMembershipDocument>('tenant_memberships', normalizedTenantId)
      .find({ actorId: normalizedActorId, status: 'ACTIVE' })
      .limit(2)
      .toArray();

    // Multiple active rows are an integrity violation; deny rather than choose arbitrarily.
    if (matches.length !== 1) return null;
    const membership = matches[0];

    if (
      !membership ||
      typeof membership.membershipId !== 'string' ||
      !membership.membershipId.trim() ||
      !Array.isArray(membership.roleIds)
    ) {
      return null;
    }
    if (membership.roleIds.some((roleId) => typeof roleId !== 'string' || !roleId.trim())) {
      return null;
    }

    const now = Date.now();
    if (membership.validFrom !== undefined) {
      if (!(membership.validFrom instanceof Date) || membership.validFrom.getTime() > now) return null;
    }
    if (membership.validUntil !== undefined) {
      if (!(membership.validUntil instanceof Date) || membership.validUntil.getTime() <= now) return null;
    }

    return {
      membershipId: membership.membershipId.trim(),
      roleIds: [...new Set(membership.roleIds.map((roleId) => roleId.trim()))],
    };
  }
}
