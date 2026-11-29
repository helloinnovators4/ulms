import { Injectable } from '@nestjs/common';
import { MongoDatabaseService, TenantInstitutionalResourceRecord } from '../database/mongo-database.service';
import { AuthorizationResource } from './authorization.types';
import { TenantRequestContext } from './tenant-request-context';

export type ConsumedDemoFixtureDataset = NonNullable<
  Awaited<ReturnType<MongoDatabaseService['findConsumableDemoDataDataset']>>
>;

export interface LoadedTenantAuthorizationTarget {
  dataset: ConsumedDemoFixtureDataset;
  resource: AuthorizationResource;
}

/**
 * Resolves authorization targets from persisted state and a verified request
 * context. Callers provide only a resource identifier, never policy attributes
 * or a tenant identifier.
 */
@Injectable()
export class TenantAuthorizationTargetLoader {
  constructor(
    private readonly database: MongoDatabaseService,
    private readonly tenantContext: TenantRequestContext,
  ) {}

  async loadDemoDatasetTarget(datasetId: string): Promise<LoadedTenantAuthorizationTarget | null> {
    if (!this.tenantContext.isEstablished || typeof datasetId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(datasetId)) return null;

    const dataset = await this.database.findConsumableDemoDataDataset(datasetId);
    if (!dataset) return null;

    return {
      dataset,
      resource: {
        tenantId: this.tenantContext.tenantId,
        type: 'demo_dataset',
        id: dataset.datasetId,
        attributes: {
          environment: dataset.environment,
          enabled: true,
          hidden: false,
          demoOnly: true,
        },
      },
    };
  }
  /**
   * Resolves an institutional resource exclusively from the verified tenant's
   * persisted registry. The caller cannot select its tenant, type or attributes.
   */
  async loadInstitutionalResourceTarget(resourceId: string): Promise<AuthorizationResource | null> {
    if (!this.tenantContext.isEstablished || typeof resourceId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(resourceId)) return null;

    const record = await this.database.findTenantInstitutionalResource(resourceId, this.tenantContext);
    if (!record || record.tenantId !== this.tenantContext.tenantId ||
      record.resourceId !== resourceId || record.status !== 'ACTIVE' ||
      !['institution', 'campus', 'faculty', 'department', 'program', 'academic_year',
        'term', 'course', 'course_offering', 'enrollment'].includes(record.resourceType) ||
      !this.isSafeInstitutionalAttributes(record.attributes)) return null;

    return {
      tenantId: this.tenantContext.tenantId,
      type: 'institutional_resource',
      id: record.resourceId,
      attributes: { resourceType: record.resourceType, status: record.status, ...record.attributes },
    };
  }

  private isSafeInstitutionalAttributes(
    attributes: TenantInstitutionalResourceRecord['attributes'],
  ): boolean {
    if (!attributes || typeof attributes !== 'object' || Array.isArray(attributes)) return false;
    const allowed = new Set([
      'code', 'visibility', 'level', 'academicYear', 'termCode',
      'deliveryMode', 'published', 'parentResourceId',
    ]);
    return Object.entries(attributes).every(([key, value]) => {
      if (!allowed.has(key)) return false;
      switch (key) {
        case 'code': return typeof value === 'string' && value.length <= 64;
        case 'visibility': return value === 'PUBLIC' || value === 'INTERNAL' || value === 'RESTRICTED';
        case 'level': return typeof value === 'string' && value.length <= 64;
        case 'academicYear': return typeof value === 'string' && value.length <= 32;
        case 'termCode': return typeof value === 'string' && value.length <= 32;
        case 'deliveryMode': return value === 'IN_PERSON' || value === 'ONLINE' || value === 'HYBRID';
        case 'published': return typeof value === 'boolean';
        case 'parentResourceId': return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
        default: return false;
      }
    });
  }

  /**
   * Loads the current verified membership as an authorization resource.
   * The lookup is scoped exclusively by the established actor and tenant;
   * callers cannot select another actor's membership.
   */
  async loadCurrentMembershipTarget(now = new Date()): Promise<AuthorizationResource | null> {
    if (!this.tenantContext.isEstablished || !(now instanceof Date) || !Number.isFinite(now.getTime())) return null;

    const candidates = await this.database.findTenantMembershipCandidates(
      this.tenantContext.actorId,
      this.tenantContext.tenantId,
    );
    if (candidates.length !== 1) return null;

    const membership = candidates[0];
    if (membership.tenantId !== this.tenantContext.tenantId ||
      membership.actorId !== this.tenantContext.actorId ||
      membership.membershipId !== this.tenantContext.membershipId ||
      membership.status !== 'ACTIVE' ||
      !Array.isArray(membership.roleIds) ||
      membership.roleIds.some((role) => typeof role !== 'string' || !role.trim() || role.length > 128)) {
      return null;
    }

    const persistedRoles = [...new Set(membership.roleIds.map((role) => role.trim()))].sort();
    const verifiedRoles = [...this.tenantContext.roleIds].sort();
    if (persistedRoles.length !== verifiedRoles.length ||
      persistedRoles.some((role, index) => role !== verifiedRoles[index])) return null;

    if (membership.validFrom !== undefined &&
      (!(membership.validFrom instanceof Date) || !Number.isFinite(membership.validFrom.getTime()) ||
        membership.validFrom.getTime() > now.getTime())) return null;
    if (membership.validUntil !== undefined &&
      (!(membership.validUntil instanceof Date) || !Number.isFinite(membership.validUntil.getTime()) ||
        membership.validUntil.getTime() <= now.getTime())) return null;

    return {
      tenantId: this.tenantContext.tenantId,
      type: 'tenant_membership',
      id: membership.membershipId,
      attributes: {
        actorId: membership.actorId,
        status: membership.status,
        roleIds: persistedRoles,
        validFrom: membership.validFrom?.toISOString() ?? null,
        validUntil: membership.validUntil?.toISOString() ?? null,
      },
    };
  }

}
