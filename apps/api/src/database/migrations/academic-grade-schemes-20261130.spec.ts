import { Db } from 'mongodb';
import { applyAcademicGradingSchemeMigration, ACADEMIC_GRADING_SCHEME_MIGRATION_VERSION, GRADING_SCHEME_VALIDATOR } from './academic-grade-schemes-20261130';
describe('academic grading scheme migration',()=>{
 it('creates the strict tenant-scoped scheme collection and unique version indexes',async()=>{
  const createCollection=jest.fn().mockResolvedValue({}),createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue(null)})),createCollection,collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicGradingSchemeMigration(db);
  expect(ACADEMIC_GRADING_SCHEME_MIGRATION_VERSION).toBe('202611300004');
  expect(createCollection).toHaveBeenCalledWith('tenant_grading_schemes',{validator:GRADING_SCHEME_VALIDATOR,validationLevel:'strict',validationAction:'error'});
  expect(createIndex).toHaveBeenCalledTimes(3);
  expect(createIndex).toHaveBeenCalledWith({tenantId:1,courseOfferingId:1,version:1},{name:'tenant_grading_scheme_version_unique',unique:true});
 });
 it('is idempotent when the exact strict validator exists',async()=>{
  const createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:GRADING_SCHEME_VALIDATOR,validationLevel:'strict',validationAction:'error'}})})),createCollection:jest.fn(),collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicGradingSchemeMigration(db);
  expect(db.createCollection).not.toHaveBeenCalled();
 });
 it('rejects an unexpected or weakened existing validator',async()=>{
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:{$jsonSchema:{bsonType:'object'}},validationLevel:'strict',validationAction:'error'}})})),createCollection:jest.fn(),collection:jest.fn()} as unknown as Db;
  await expect(applyAcademicGradingSchemeMigration(db)).rejects.toThrow('exact strict validator');
  expect(db.collection).not.toHaveBeenCalled();
 });
});
