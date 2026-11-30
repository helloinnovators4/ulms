import { Db } from 'mongodb';
import { applyAcademicCourseResultSnapshotMigration, ACADEMIC_COURSE_RESULT_SNAPSHOT_MIGRATION_VERSION, COURSE_RESULT_SNAPSHOT_VALIDATOR } from './academic-course-result-snapshots-20261130';
describe('academic course result snapshot migration',()=>{
 it('creates strict immutable snapshot storage and tenant-scoped indexes',async()=>{
  const createCollection=jest.fn().mockResolvedValue({}),createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue(null)})),createCollection,collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicCourseResultSnapshotMigration(db);
  expect(ACADEMIC_COURSE_RESULT_SNAPSHOT_MIGRATION_VERSION).toBe('202611300006');
  expect(createCollection).toHaveBeenCalledWith('tenant_course_result_snapshots',{validator:COURSE_RESULT_SNAPSHOT_VALIDATOR,validationLevel:'strict',validationAction:'error'});
  expect(createIndex).toHaveBeenCalledTimes(2);
 });
 it('rejects an unexpected or weakened existing validator',async()=>{
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:{$jsonSchema:{bsonType:'object'}},validationLevel:'strict',validationAction:'error'}})})),createCollection:jest.fn(),collection:jest.fn()} as unknown as Db;
  await expect(applyAcademicCourseResultSnapshotMigration(db)).rejects.toThrow('exact strict validator');
  expect(db.collection).not.toHaveBeenCalled();
 });
});
