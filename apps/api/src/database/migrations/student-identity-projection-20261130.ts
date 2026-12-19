import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';
export const STUDENT_IDENTITY_PROJECTION_MIGRATION_VERSION='202611300005';
const previousValidator:Document={$jsonSchema:{bsonType:'object',required:['tenantId','resourceId','resourceType','status','attributes'],additionalProperties:false,properties:{
 _id:{bsonType:'objectId'},tenantId:{bsonType:'string',minLength:1,maxLength:128},resourceId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
 resourceType:{enum:['institution','campus','faculty','department','program','academic_year','term','course','course_offering','enrollment']},status:{enum:['ACTIVE','ARCHIVED']},
 attributes:{bsonType:'object',additionalProperties:false,properties:{
 code:{bsonType:'string',maxLength:64},visibility:{enum:['PUBLIC','INTERNAL','RESTRICTED']},level:{bsonType:'string',maxLength:64},academicYear:{bsonType:'string',maxLength:32},termCode:{bsonType:'string',maxLength:32},deliveryMode:{enum:['IN_PERSON','ONLINE','HYBRID']},published:{bsonType:'bool'},parentResourceId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}
 }}
}}};
export const STUDENT_IDENTITY_PROJECTION_VALIDATOR:Document={$jsonSchema:{bsonType:'object',required:['tenantId','resourceId','resourceType','status','attributes'],additionalProperties:false,properties:{
 _id:{bsonType:'objectId'},tenantId:{bsonType:'string',minLength:1,maxLength:128},resourceId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
 resourceType:{enum:['institution','campus','faculty','department','program','academic_year','term','course','course_offering','enrollment','student']},status:{enum:['ACTIVE','ARCHIVED']},
 attributes:{bsonType:'object',additionalProperties:false,properties:{
 code:{bsonType:'string',maxLength:64},visibility:{enum:['PUBLIC','INTERNAL','RESTRICTED']},level:{bsonType:'string',maxLength:64},academicYear:{bsonType:'string',maxLength:32},termCode:{bsonType:'string',maxLength:32},deliveryMode:{enum:['IN_PERSON','ONLINE','HYBRID']},published:{bsonType:'bool'},parentResourceId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
 studentResourceId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},displayName:{bsonType:'string',minLength:1,maxLength:160},studentNumber:{bsonType:'string',minLength:1,maxLength:64},revision:{bsonType:['int','long'],minimum:0}
 }}
}}};
const priorStudentIdentityProjectionValidator:Document=structuredClone(STUDENT_IDENTITY_PROJECTION_VALIDATOR);
delete priorStudentIdentityProjectionValidator.$jsonSchema.properties.attributes.properties.revision;
export async function applyStudentIdentityProjectionMigration(db:Db):Promise<void>{
 const existing=await db.listCollections({name:'tenant_resource_registry'},{nameOnly:false}).next();
 if(!existing)throw new Error('Student identity projection requires the tenant resource registry migration first');
 const current=existing.options?.validator;
 if(isDeepStrictEqual(current,STUDENT_IDENTITY_PROJECTION_VALIDATOR)){
  if(existing.options?.validationLevel!=='strict'||existing.options?.validationAction!=='error')throw new Error('Student identity projection requires strict validation');
 }else if((isDeepStrictEqual(current,previousValidator)||isDeepStrictEqual(current,priorStudentIdentityProjectionValidator))&&existing.options?.validationLevel==='strict'&&existing.options?.validationAction==='error'){
  await db.command({collMod:'tenant_resource_registry',validator:STUDENT_IDENTITY_PROJECTION_VALIDATOR,validationLevel:'strict',validationAction:'error'});
 }else throw new Error('Student identity projection requires the exact previous strict resource validator');
 await db.collection('tenant_resource_registry').createIndex({tenantId:1,resourceType:1,'attributes.studentNumber':1},
  {name:'tenant_student_number_unique',unique:true,partialFilterExpression:{resourceType:'student','attributes.studentNumber':{$type:'string'}}});
}
