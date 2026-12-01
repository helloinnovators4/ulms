import { Db } from 'mongodb';
import { GRADE_ASSESSMENT_VALIDATOR } from './academic-gradebook-20261130';
import { GRADE_ASSESSMENT_STATUSES } from '../../academic/gradebook.types';
import { applyAcademicGradeWorkflowMigration, ACADEMIC_GRADE_WORKFLOW_MIGRATION_VERSION } from './academic-grade-workflow-20261130';
describe('academic grade workflow migration',()=>{
 const workflowValidator={ $jsonSchema:{ ...(GRADE_ASSESSMENT_VALIDATOR.$jsonSchema as Record<string,unknown>),
  properties:{ ...((GRADE_ASSESSMENT_VALIDATOR.$jsonSchema as Record<string,Record<string,unknown>>).properties),
   status:{enum:[...GRADE_ASSESSMENT_STATUSES]},
   submittedBy:{bsonType:'string',minLength:1,maxLength:256},submittedAt:{bsonType:'date'},
   moderatedBy:{bsonType:'string',minLength:1,maxLength:256},moderatedAt:{bsonType:'date'},moderationNote:{bsonType:'string',maxLength:2000},
   publishedBy:{bsonType:'string',minLength:1,maxLength:256},publishedAt:{bsonType:'date'}
  }
 }};
 it('upgrades the exact Phase 43 strict validator and adds the workflow index',async()=>{
  const command=jest.fn().mockResolvedValue({ok:1}),createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:GRADE_ASSESSMENT_VALIDATOR,validationLevel:'strict',validationAction:'error'}})})),command,collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicGradeWorkflowMigration(db);
  expect(ACADEMIC_GRADE_WORKFLOW_MIGRATION_VERSION).toBe('202611300003');
  expect(command).toHaveBeenCalledWith(expect.objectContaining({collMod:'tenant_grade_assessments',validator:expect.any(Object),validationLevel:'strict',validationAction:'error'}));
  expect(createIndex).toHaveBeenCalledWith({tenantId:1,courseOfferingId:1,status:1,updatedAt:-1},{name:'tenant_grade_assessment_workflow_list'});
 });
 it('is idempotent when the workflow validator is already installed',async()=>{
  const command=jest.fn(),createIndex=jest.fn().mockResolvedValue('index');
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:workflowValidator,validationLevel:'strict',validationAction:'error'}})})),command,collection:jest.fn(()=>({createIndex}))} as unknown as Db;
  await applyAcademicGradeWorkflowMigration(db);
  expect(command).not.toHaveBeenCalled();
 });
 it('rejects a weakened or unexpected validator rather than silently replacing it',async()=>{
  const db={listCollections:jest.fn(()=>({next:jest.fn().mockResolvedValue({options:{validator:{$jsonSchema:{bsonType:'object'}},validationLevel:'strict',validationAction:'error'}})})),command:jest.fn(),collection:jest.fn()} as unknown as Db;
  await expect(applyAcademicGradeWorkflowMigration(db)).rejects.toThrow('exact Phase 43 strict assessment validator');
  expect(db.command).not.toHaveBeenCalled();
 });
});
