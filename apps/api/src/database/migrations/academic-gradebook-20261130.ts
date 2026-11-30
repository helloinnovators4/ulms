import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';
export const ACADEMIC_GRADEBOOK_MIGRATION_VERSION = '202611300001';
export const GRADE_ASSESSMENT_VALIDATOR: Document = { $jsonSchema: { bsonType: 'object', required: ['tenantId','assessmentId','courseOfferingId','name','maxScore','weightPercentage','status','createdBy','createdAt','updatedAt'], additionalProperties: false, properties: {
 _id:{bsonType:'objectId'}, tenantId:{bsonType:'string',minLength:1,maxLength:128}, assessmentId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}, courseOfferingId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}, name:{bsonType:'string',minLength:1,maxLength:160}, description:{bsonType:'string',maxLength:2000}, maxScore:{bsonType:['double','int','long','decimal'],minimum:0.000001}, weightPercentage:{bsonType:['double','int','long','decimal'],minimum:0,maximum:100}, dueAt:{bsonType:'date'}, status:{enum:['DRAFT','OPEN','CLOSED']}, createdBy:{bsonType:'string',minLength:1,maxLength:256}, createdAt:{bsonType:'date'}, updatedAt:{bsonType:'date'}
} } };
export const GRADE_ENTRY_VALIDATOR: Document = { $jsonSchema: { bsonType:'object', required:['tenantId','entryId','assessmentId','courseOfferingId','enrollmentId','score','status','updatedBy','createdAt','updatedAt'], additionalProperties:false, properties:{
 _id:{bsonType:'objectId'}, tenantId:{bsonType:'string',minLength:1,maxLength:128}, entryId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}, assessmentId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}, courseOfferingId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}, enrollmentId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}, score:{bsonType:['double','int','long','decimal'],minimum:0}, status:{enum:['DRAFT']}, updatedBy:{bsonType:'string',minLength:1,maxLength:256}, createdAt:{bsonType:'date'}, updatedAt:{bsonType:'date'}
} } };
async function ensureCollection(db:Db,name:string,validator:Document):Promise<void>{
 const existing=await db.listCollections({name},{nameOnly:false}).next();
 if(!existing){await db.createCollection(name,{validator,validationLevel:'strict',validationAction:'error'});return;}
 if(!existing.options?.validator||!isDeepStrictEqual(existing.options.validator,validator)||existing.options.validationLevel!=='strict'||existing.options.validationAction!=='error') throw new Error('Academic gradebook migration requires the exact strict validator for '+name);
}
export async function applyAcademicGradebookMigration(db:Db):Promise<void>{
 await ensureCollection(db,'tenant_grade_assessments',GRADE_ASSESSMENT_VALIDATOR);
 await ensureCollection(db,'tenant_grade_entries',GRADE_ENTRY_VALIDATOR);
 await db.collection('tenant_grade_assessments').createIndex({tenantId:1,courseOfferingId:1,assessmentId:1},{name:'tenant_grade_assessment_id_unique',unique:true});
 await db.collection('tenant_grade_assessments').createIndex({tenantId:1,courseOfferingId:1,status:1,updatedAt:-1},{name:'tenant_grade_assessment_list'});
 await db.collection('tenant_grade_entries').createIndex({tenantId:1,assessmentId:1,enrollmentId:1},{name:'tenant_grade_entry_enrollment_unique',unique:true});
 await db.collection('tenant_grade_entries').createIndex({tenantId:1,courseOfferingId:1,assessmentId:1,updatedAt:-1},{name:'tenant_grade_entry_assessment_list'});
}
