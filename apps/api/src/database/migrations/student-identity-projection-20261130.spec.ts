import { Db } from 'mongodb';
import { applyStudentIdentityProjectionMigration, STUDENT_IDENTITY_PROJECTION_MIGRATION_VERSION, STUDENT_IDENTITY_PROJECTION_VALIDATOR } from './student-identity-projection-20261130';
describe('student identity projection migration',()=>{
 const previous={$jsonSchema:{bsonType:'object',required:['tenantId','resourceId','resourceType','status','attributes'],additionalProperties:false,properties:{
  _id:{bsonType:'objectId'},tenantId:{bsonType:'string',minLength:1,maxLength:128},resourceId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'},
  resourceType:{enum:['institution','campus','faculty','department','program','academic_year','term','course','course_offering','enrollment']},status:{enum:['ACTIVE','ARCHIVED']},
  attributes:{bsonType:'object',additionalProperties:false,properties:{code:{bsonType:'string',maxLength:64},visibility:{enum:['PUBLIC','INTERNAL','RESTRICTED']},level:{bsonType:'string',maxLength:64},academicYear:{bsonType:'string',maxLength:32},termCode:{bsonType:'string',maxLength:32},deliveryMode:{enum:['IN_PERSON','ONLINE','HYBRID']},published:{bsonType:'bool'},parentResourceId:{bsonType:'string',pattern:'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'}}}
 }}};
 it('extends the exact existing strict registry validator and indexes student numbers',async()=>{
  const command=jest.fn().mockResolvedValue({ok:1}),createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:previous,validationLevel:'strict',validationAction:'error'}})})),command,collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyStudentIdentityProjectionMigration(db);
  expect(STUDENT_IDENTITY_PROJECTION_MIGRATION_VERSION).toBe('202611300005');
  expect(command).toHaveBeenCalledWith(expect.objectContaining({collMod:'tenant_resource_registry',validator:STUDENT_IDENTITY_PROJECTION_VALIDATOR,validationLevel:'strict',validationAction:'error'}));
  expect(createIndex).toHaveBeenCalledWith({tenantId:1,resourceType:1,'attributes.studentNumber':1},expect.objectContaining({unique:true}));
 });
 it('is idempotent when the extended strict validator already exists',async()=>{
  const command=jest.fn(),createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:STUDENT_IDENTITY_PROJECTION_VALIDATOR,validationLevel:'strict',validationAction:'error'}})})),command,collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyStudentIdentityProjectionMigration(db);
  expect(command).not.toHaveBeenCalled();
 });
 it('fails closed for missing or unexpected registry validators',async()=>{
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:{$jsonSchema:{bsonType:'object'}},validationLevel:'strict',validationAction:'error'}})})),command:jest.fn(),collection:jest.fn()} as unknown as Db;
  await expect(applyStudentIdentityProjectionMigration(db)).rejects.toThrow('exact previous strict resource validator');
 });
});
