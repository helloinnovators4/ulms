import { Db } from 'mongodb';
import { applyAcademicStudentResultHistoryIndexMigration, ACADEMIC_STUDENT_RESULT_HISTORY_INDEX_MIGRATION_VERSION } from './academic-student-result-history-index-20261130';
describe('academic student result-history index migration',()=>{
 it('creates a tenant-scoped multikey history index after snapshot storage exists',async()=>{
  const createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({name:'tenant_course_result_snapshots'})})),collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicStudentResultHistoryIndexMigration(db);
  expect(ACADEMIC_STUDENT_RESULT_HISTORY_INDEX_MIGRATION_VERSION).toBe('202611300008');
  expect(createIndex).toHaveBeenCalledWith({tenantId:1,'items.studentResourceId':1,createdAt:-1,snapshotId:-1},{name:'tenant_student_result_history'});
 });
 it('fails closed if the immutable snapshot collection does not exist',async()=>{
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue(null)})),collection:jest.fn()} as unknown as Db;
  await expect(applyAcademicStudentResultHistoryIndexMigration(db)).rejects.toThrow('snapshot storage first');
  expect(db.collection).not.toHaveBeenCalled();
 });
});
