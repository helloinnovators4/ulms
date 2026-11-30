import { Db } from 'mongodb';
import { applyAcademicSnapshotStudentProvenanceMigration, ACADEMIC_SNAPSHOT_STUDENT_PROVENANCE_MIGRATION_VERSION, STUDENT_LINKED_COURSE_RESULT_SNAPSHOT_VALIDATOR } from './academic-snapshot-student-provenance-20261130';
import { COURSE_RESULT_SNAPSHOT_VALIDATOR } from './academic-course-result-snapshots-20261130';
describe('academic snapshot student provenance migration',()=>{
 it('extends the exact strict validator without requiring identity on historical snapshots',async()=>{
  const command=jest.fn().mockResolvedValue({ok:1});
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:COURSE_RESULT_SNAPSHOT_VALIDATOR,validationLevel:'strict',validationAction:'error'}})})),command} as unknown as Db;
  await applyAcademicSnapshotStudentProvenanceMigration(db);
  expect(ACADEMIC_SNAPSHOT_STUDENT_PROVENANCE_MIGRATION_VERSION).toBe('202611300007');
  expect(command).toHaveBeenCalledWith({collMod:'tenant_course_result_snapshots',validator:STUDENT_LINKED_COURSE_RESULT_SNAPSHOT_VALIDATOR,validationLevel:'strict',validationAction:'error'});
 });
 it('is idempotent when the exact extended strict validator exists',async()=>{
  const command=jest.fn();
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:STUDENT_LINKED_COURSE_RESULT_SNAPSHOT_VALIDATOR,validationLevel:'strict',validationAction:'error'}})})),command} as unknown as Db;
  await applyAcademicSnapshotStudentProvenanceMigration(db);
  expect(command).not.toHaveBeenCalled();
 });
 it('rejects weakened or unexpected existing validators',async()=>{
  const command=jest.fn();
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:{$jsonSchema:{bsonType:'object'}},validationLevel:'strict',validationAction:'error'}})})),command} as unknown as Db;
  await expect(applyAcademicSnapshotStudentProvenanceMigration(db)).rejects.toThrow('exact previous strict snapshot validator');
  expect(command).not.toHaveBeenCalled();
 });
});
