import { isDeepStrictEqual } from 'node:util';
import { Db, Document } from 'mongodb';
import { GRADING_SCHEME_VALIDATOR } from './academic-grade-schemes-20261130';
export const ACADEMIC_GRADING_SCHEME_LIFECYCLE_MIGRATION_VERSION='202611300005';
const baseSchema=GRADING_SCHEME_VALIDATOR.$jsonSchema as Document;
const baseProperties=baseSchema.properties as Document;
export const GRADING_SCHEME_LIFECYCLE_VALIDATOR:Document={$jsonSchema:{...baseSchema,properties:{
 ...baseProperties,
 status:{enum:['DRAFT','ACTIVE','RETIRED']},
 activatedBy:{bsonType:'string',minLength:1,maxLength:256},activatedAt:{bsonType:'date'},
 retiredBy:{bsonType:'string',minLength:1,maxLength:256},retiredAt:{bsonType:'date'}
}}};
export async function applyAcademicGradingSchemeLifecycleMigration(db:Db):Promise<void>{
 const existing=await db.listCollections({name:'tenant_grading_schemes'},{nameOnly:false}).next();
 if(!existing)throw new Error('Grading scheme lifecycle migration requires the Phase 50 grading scheme collection');
 const current=existing.options?.validator as Document|undefined;
 if(isDeepStrictEqual(current,GRADING_SCHEME_LIFECYCLE_VALIDATOR)&&existing.options?.validationLevel==='strict'&&existing.options?.validationAction==='error'){
  // The validator upgrade may have succeeded before migration history was committed.
 }else if(isDeepStrictEqual(current,GRADING_SCHEME_VALIDATOR)&&existing.options?.validationLevel==='strict'&&existing.options?.validationAction==='error'){
  await db.command({collMod:'tenant_grading_schemes',validator:GRADING_SCHEME_LIFECYCLE_VALIDATOR,validationLevel:'strict',validationAction:'error'});
 }else throw new Error('Grading scheme lifecycle migration requires the exact Phase 50 strict validator');
 await db.collection('tenant_grading_schemes').createIndex({tenantId:1,courseOfferingId:1},{name:'tenant_grading_scheme_single_active',unique:true,partialFilterExpression:{status:'ACTIVE'}});
}
