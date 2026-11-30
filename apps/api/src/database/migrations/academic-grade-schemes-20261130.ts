import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';
export const ACADEMIC_GRADING_SCHEME_MIGRATION_VERSION='202611300004';
export const GRADING_SCHEME_VALIDATOR:Document={$jsonSchema:{bsonType:'object',required:['tenantId','gradingSchemeId','courseOfferingId','version','name','bands','status','createdBy','createdAt','updatedAt'],additionalProperties:false,properties:{
 _id:{bsonType:'objectId'},tenantId:{bsonType:'string',minLength:1,maxLength:128},
 gradingSchemeId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
 courseOfferingId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
 version:{bsonType:['int','long','double','decimal'],minimum:1,multipleOf:1},name:{bsonType:'string',minLength:1,maxLength:120},
 bands:{bsonType:'array',minItems:2,maxItems:20,items:{bsonType:'object',required:['grade','minimumPercentage','gradePoint'],additionalProperties:false,properties:{grade:{bsonType:'string',minLength:1,maxLength:16},minimumPercentage:{bsonType:['double','int','long','decimal'],minimum:0,maximum:100},gradePoint:{bsonType:['double','int','long','decimal'],minimum:0,maximum:10}}}},
 status:{enum:['DRAFT']},createdBy:{bsonType:'string',minLength:1,maxLength:256},createdAt:{bsonType:'date'},updatedAt:{bsonType:'date'}
}}};
export async function applyAcademicGradingSchemeMigration(db:Db):Promise<void>{
 const existing=await db.listCollections({name:'tenant_grading_schemes'},{nameOnly:false}).next();
 if(!existing)await db.createCollection('tenant_grading_schemes',{validator:GRADING_SCHEME_VALIDATOR,validationLevel:'strict',validationAction:'error'});
 else if(!existing.options?.validator||!isDeepStrictEqual(existing.options.validator,GRADING_SCHEME_VALIDATOR)||existing.options.validationLevel!=='strict'||existing.options.validationAction!=='error')
  throw new Error('Academic grading scheme migration requires the exact strict validator');
 await db.collection('tenant_grading_schemes').createIndex({tenantId:1,courseOfferingId:1,version:1},{name:'tenant_grading_scheme_version_unique',unique:true});
 await db.collection('tenant_grading_schemes').createIndex({tenantId:1,courseOfferingId:1,createdAt:-1},{name:'tenant_grading_scheme_history'});
 await db.collection('tenant_grading_schemes').createIndex({tenantId:1,gradingSchemeId:1},{name:'tenant_grading_scheme_id_unique',unique:true});
}
