import { Db } from 'mongodb';
import { applyAcademicRosterLookupMigration, ACADEMIC_ROSTER_LOOKUP_MIGRATION_VERSION } from './academic-roster-lookup-20261130';
describe('academic roster lookup migration',()=>{
 it('adds a tenant, parent-offering and stable-resource index for bounded roster reads',async()=>{
  const createIndex=jest.fn().mockResolvedValue('roster-index');
  const db={collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicRosterLookupMigration(db);
  expect(ACADEMIC_ROSTER_LOOKUP_MIGRATION_VERSION).toBe('202611300002');
  expect(createIndex).toHaveBeenCalledWith(
   {tenantId:1,resourceType:1,status:1,'attributes.parentResourceId':1,resourceId:1},
   {name:'tenant_resource_registry_parent_lookup'},
  );
 });
});
