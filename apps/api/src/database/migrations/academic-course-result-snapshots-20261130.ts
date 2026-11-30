import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';
export const ACADEMIC_COURSE_RESULT_SNAPSHOT_MIGRATION_VERSION='202611300006';
export const COURSE_RESULT_SNAPSHOT_VALIDATOR:Document={$jsonSchema:{bsonType:'object',required:[
 'tenantId','snapshotId','courseOfferingId','assessmentIds','assessmentCount','gradingScheme','items','createdBy','createdAt','sourceHash'
],additionalProperties:false,properties:{
 _id:{bsonType:'objectId'},tenantId:{bsonType:'string',minLength:1,maxLength:128},
 snapshotId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
 courseOfferingId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
 assessmentIds:{bsonType:'array',minItems:1,maxItems:200,uniqueItems:true,items:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}},
 assessmentCount:{bsonType:['int','long','double'],minimum:1,maximum:200,multipleOf:1},
 gradingScheme:{bsonType:['object','null'],required:['gradingSchemeId','version','name','bands'],additionalProperties:false,properties:{
  gradingSchemeId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
  version:{bsonType:['int','long','double'],minimum:1,multipleOf:1},name:{bsonType:'string',minLength:1,maxLength:120},
  bands:{bsonType:'array',minItems:2,maxItems:20,items:{bsonType:'object',required:['grade','minimumPercentage','gradePoint'],additionalProperties:false,properties:{
   grade:{bsonType:'string',minLength:1,maxLength:16},minimumPercentage:{bsonType:['double','int','long','decimal'],minimum:0,maximum:100},gradePoint:{bsonType:['double','int','long','decimal'],minimum:0,maximum:10}
  }}}
 }},
 items:{bsonType:'array',minItems:1,maxItems:200,items:{bsonType:'object',required:['enrollmentId','weightedPercentage'],additionalProperties:false,properties:{
  enrollmentId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
  weightedPercentage:{bsonType:['double','int','long','decimal'],minimum:0,maximum:100},
  grade:{bsonType:'string',minLength:1,maxLength:16},gradePoint:{bsonType:['double','int','long','decimal'],minimum:0,maximum:10}
 }}},
 createdBy:{bsonType:'string',minLength:1,maxLength:256},createdAt:{bsonType:'date'},sourceHash:{bsonType:'string',pattern:'^[a-f0-9]{64}$'}
}}};
export async function applyAcademicCourseResultSnapshotMigration(db:Db):Promise<void>{
 const existing=await db.listCollections({name:'tenant_course_result_snapshots'},{nameOnly:false}).next();
 if(!existing)await db.createCollection('tenant_course_result_snapshots',{validator:COURSE_RESULT_SNAPSHOT_VALIDATOR,validationLevel:'strict',validationAction:'error'});
 else if(!existing.options?.validator||!isDeepStrictEqual(existing.options.validator,COURSE_RESULT_SNAPSHOT_VALIDATOR)||existing.options.validationLevel!=='strict'||existing.options.validationAction!=='error')
  throw new Error('Academic course result snapshot migration requires the exact strict validator');
 await db.collection('tenant_course_result_snapshots').createIndex({tenantId:1,snapshotId:1},{name:'tenant_course_result_snapshot_id_unique',unique:true});
 await db.collection('tenant_course_result_snapshots').createIndex({tenantId:1,courseOfferingId:1,createdAt:-1,snapshotId:-1},{name:'tenant_course_result_snapshot_history'});
}
