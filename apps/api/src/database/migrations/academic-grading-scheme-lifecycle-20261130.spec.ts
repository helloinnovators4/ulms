import { Db } from 'mongodb';
import { GRADING_SCHEME_VALIDATOR } from './academic-grade-schemes-20261130';
import { applyAcademicGradingSchemeLifecycleMigration, ACADEMIC_GRADING_SCHEME_LIFECYCLE_MIGRATION_VERSION, GRADING_SCHEME_LIFECYCLE_VALIDATOR } from './academic-grading-scheme-lifecycle-20261130';
describe('academic grading scheme lifecycle migration',()=>{
 it('upgrades the exact Phase 50 validator and enforces one active version per course offering',async()=>{
  const command=jest.fn().mockResolvedValue({ok:1}),createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:GRADING_SCHEME_VALIDATOR,validationLevel:'strict',validationAction:'error'}})})),command,collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicGradingSchemeLifecycleMigration(db);
  expect(ACADEMIC_GRADING_SCHEME_LIFECYCLE_MIGRATION_VERSION).toBe('202611300005');
  expect(command).toHaveBeenCalledWith(expect.objectContaining({collMod:'tenant_grading_schemes',validator:GRADING_SCHEME_LIFECYCLE_VALIDATOR,validationLevel:'strict',validationAction:'error'}));
  expect(createIndex).toHaveBeenCalledWith({tenantId:1,courseOfferingId:1},{name:'tenant_grading_scheme_single_active',unique:true,partialFilterExpression:{status:'ACTIVE'}});
 });
 it('is idempotent when the lifecycle validator is already installed',async()=>{
  const command=jest.fn(),createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:GRADING_SCHEME_LIFECYCLE_VALIDATOR,validationLevel:'strict',validationAction:'error'}})})),command,collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicGradingSchemeLifecycleMigration(db);
  expect(command).not.toHaveBeenCalled();
 });
 it('rejects a weakened or unexpected validator',async()=>{
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:{$jsonSchema:{bsonType:'object'}},validationLevel:'strict',validationAction:'error'}})})),command:jest.fn(),collection:jest.fn()} as unknown as Db;
  await expect(applyAcademicGradingSchemeLifecycleMigration(db)).rejects.toThrow('exact Phase 50 strict validator');
  expect(db.command).not.toHaveBeenCalled();
 });
});
