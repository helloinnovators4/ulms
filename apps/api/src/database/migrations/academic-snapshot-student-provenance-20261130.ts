import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';
import { COURSE_RESULT_SNAPSHOT_VALIDATOR } from './academic-course-result-snapshots-20261130';
export const ACADEMIC_SNAPSHOT_STUDENT_PROVENANCE_MIGRATION_VERSION='202611300007';
type MutableSnapshotValidator={ $jsonSchema:{ properties:{ items:{ items:{ properties:Record<string,unknown> } } } } };
const nextValidator=JSON.parse(JSON.stringify(COURSE_RESULT_SNAPSHOT_VALIDATOR)) as MutableSnapshotValidator;
nextValidator.$jsonSchema.properties.items.items.properties.studentResourceId={bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'};
export const STUDENT_LINKED_COURSE_RESULT_SNAPSHOT_VALIDATOR=nextValidator as Document;
export async function applyAcademicSnapshotStudentProvenanceMigration(db:Db):Promise<void>{
 const existing=await db.listCollections({name:'tenant_course_result_snapshots'},{nameOnly:false}).next();
 if(!existing)throw new Error('Student snapshot provenance requires the course-result snapshot migration first');
 const current=existing.options?.validator;
 if(isDeepStrictEqual(current,STUDENT_LINKED_COURSE_RESULT_SNAPSHOT_VALIDATOR)){
  if(existing.options?.validationLevel!=='strict'||existing.options?.validationAction!=='error')throw new Error('Student snapshot provenance requires strict validation');
 }else if(isDeepStrictEqual(current,COURSE_RESULT_SNAPSHOT_VALIDATOR)&&existing.options?.validationLevel==='strict'&&existing.options?.validationAction==='error'){
  await db.command({collMod:'tenant_course_result_snapshots',validator:STUDENT_LINKED_COURSE_RESULT_SNAPSHOT_VALIDATOR,validationLevel:'strict',validationAction:'error'});
 }else throw new Error('Student snapshot provenance requires the exact previous strict snapshot validator');
}
