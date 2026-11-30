import { Db } from 'mongodb';
export const ACADEMIC_ROSTER_LOOKUP_MIGRATION_VERSION = '202611300002';
export async function applyAcademicRosterLookupMigration(db: Db): Promise<void> {
  await db.collection('tenant_resource_registry').createIndex(
    { tenantId: 1, resourceType: 1, status: 1, 'attributes.parentResourceId': 1, resourceId: 1 },
    { name: 'tenant_resource_registry_parent_lookup' },
  );
}
