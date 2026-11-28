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
    if (!actorId.trim() || !tenantId.trim()) return null;

    const membership = await this.database
      .tenantCollection<TenantMembershipDocument>('tenant_memberships', tenantId)
      .findOne({ actorId, status: 'ACTIVE' });

    if (!membership || !membership.membershipId || !Array.isArray(membership.roleIds)) {
      return null;
    }
    if (membership.roleIds.some((roleId) => typeof roleId !== 'string' || !roleId.trim())) {
      return null;
    }

    const now = new Date();
    if (membership.validFrom && membership.validFrom.getTime() > now.getTime()) return null;
    if (membership.validUntil && membership.validUntil.getTime() <= now.getTime()) return null;

    return {
      membershipId: membership.membershipId,
      roleIds: [...new Set(membership.roleIds.map((roleId) => roleId.trim()))],
    };
  }
}
