import { Db } from 'mongodb';
export const ACADEMIC_STUDENT_RESULT_HISTORY_INDEX_MIGRATION_VERSION='202611300008';
export async function applyAcademicStudentResultHistoryIndexMigration(db:Db):Promise<void>{
 const existing=await db.listCollections({name:'tenant_course_result_snapshots'},{nameOnly:false}).next();
 if(!existing)throw new Error('Student result-history index requires course-result snapshot storage first');
 await db.collection('tenant_course_result_snapshots').createIndex(
  {tenantId:1,'items.studentResourceId':1,createdAt:-1,snapshotId:-1},
  {name:'tenant_student_result_history'}
 );
}
