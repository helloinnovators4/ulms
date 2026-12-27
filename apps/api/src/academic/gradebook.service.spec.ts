import { BadRequestException, ForbiddenException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { AuthorizationService } from '../security/authorization.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';
import { GradebookService } from './gradebook.service';
describe('GradebookService',()=>{
 const offeringId='123e4567-e89b-42d3-a456-426614174000', enrollmentId='123e4567-e89b-42d3-a456-426614174001', assessmentId='123e4567-e89b-42d3-a456-426614174002';
 const assessment={tenantId:'tenant-a',assessmentId,courseOfferingId:offeringId,name:'Final examination',maxScore:100,weightPercentage:100,status:'OPEN' as const,createdBy:'lecturer-1',createdAt:new Date(),updatedAt:new Date()};
 const cursor={sort:jest.fn().mockReturnThis(),limit:jest.fn().mockReturnThis(),toArray:jest.fn().mockResolvedValue([])};
 const collection={find:jest.fn(()=>cursor),findOne:jest.fn(),insertOne:jest.fn().mockResolvedValue({acknowledged:true}),deleteOne:jest.fn().mockResolvedValue({deletedCount:1}),updateOne:jest.fn().mockResolvedValue({matchedCount:1,modifiedCount:1})};
 const database={tenantCollection:jest.fn(()=>collection),findTenantInstitutionalResource:jest.fn(),listTenantInstitutionalResources:jest.fn(),findTenantMembershipCandidates:jest.fn(),withTenantTransaction:jest.fn(async(operation:(session:never)=>Promise<unknown>)=>operation({} as never))};
 const authorization={evaluate:jest.fn().mockResolvedValue({allowed:true,outcome:'SUCCESS'})},audit={append:jest.fn().mockResolvedValue({})};
 const tenant=new TenantRequestContext(),service=()=>new GradebookService(database as unknown as MongoDatabaseService,authorization as unknown as AuthorizationService,tenant,audit as unknown as AuditEventService);
 beforeEach(()=>{database.withTenantTransaction.mockClear();collection.find.mockClear();tenant.clear();tenant.establishVerifiedMembership({actorId:'lecturer-1',tenantId:'tenant-a',membershipId:'member-1',roleIds:['lecturer']});cursor.toArray.mockReset().mockResolvedValue([]);collection.findOne.mockReset();collection.insertOne.mockReset().mockResolvedValue({acknowledged:true});collection.deleteOne.mockReset().mockResolvedValue({deletedCount:1});collection.updateOne.mockReset().mockResolvedValue({matchedCount:1,modifiedCount:1});database.listTenantInstitutionalResources.mockReset().mockResolvedValue([{tenantId:'tenant-a',resourceId:enrollmentId,resourceType:'enrollment',status:'ACTIVE',attributes:{parentResourceId:offeringId}}]);database.findTenantInstitutionalResource.mockReset().mockImplementation(async(id:string)=>id===offeringId?{tenantId:'tenant-a',resourceId:offeringId,resourceType:'course_offering',status:'ACTIVE',attributes:{code:'CS101'}}:id===enrollmentId?{tenantId:'tenant-a',resourceId:enrollmentId,resourceType:'enrollment',status:'ACTIVE',attributes:{parentResourceId:offeringId}}:id==='123e4567-e89b-42d3-a456-426614174099'?{tenantId:'tenant-a',resourceId:id,resourceType:'student',status:'ACTIVE',attributes:{}}:null);database.findTenantMembershipCandidates.mockReset().mockResolvedValue([{tenantId:'tenant-a',actorId:'student-actor',membershipId:'student-membership',status:'ACTIVE',roleIds:['student']}]);authorization.evaluate.mockReset().mockResolvedValue({allowed:true,outcome:'SUCCESS'});audit.append.mockReset().mockResolvedValue({});});
 it('lists only active enrolments belonging to the authorized course offering',async()=>{await expect(service().listEnrollments(offeringId,'roster-req')).resolves.toEqual({items:[{enrollmentId}],limit:200});expect(database.listTenantInstitutionalResources).toHaveBeenCalledWith('enrollment',offeringId,tenant,200);expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.roster.read',resourceId:offeringId,outcome:'SUCCESS',requestId:'roster-req'}));});
 it('creates a draft assessment with verified tenant ownership and audit evidence',async()=>{const result=await service().createAssessment(offeringId,{name:'Final examination',maxScore:100,weightPercentage:100},'req-1');expect(result).toMatchObject({name:'Final examination',status:'DRAFT',weightPercentage:100});expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({tenantId:'tenant-a',createdBy:'lecturer-1',status:'DRAFT'}),expect.any(Object));expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.create'}));expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.created',outcome:'SUCCESS'}),expect.any(Object));});
 it('accepts only canonical UTC ISO date-time values for assessment due dates',async()=>{
  await expect(service().createAssessment(offeringId,{name:'Timed quiz',maxScore:20,weightPercentage:10,dueAt:'2026-12-28T10:30:00.000Z'}))
   .resolves.toMatchObject({dueAt:new Date('2026-12-28T10:30:00.000Z')});
  for(const dueAt of ['2026-12-28','December 28, 2026','2026-12-28T10:30:00+01:00','2026-02-31T10:30:00.000Z','not-a-date']){
   await expect(service().createAssessment(offeringId,{name:'Timed quiz',maxScore:20,weightPercentage:10,dueAt}))
    .rejects.toBeInstanceOf(BadRequestException);
  }
  expect(collection.insertOne).toHaveBeenCalledTimes(1);
 });
 it('rejects assessment weights that would exceed 100 percent',async()=>{cursor.toArray.mockResolvedValue([{weightPercentage:75}]);await expect(service().createAssessment(offeringId,{name:'Project',maxScore:50,weightPercentage:30})).rejects.toBeInstanceOf(BadRequestException);expect(collection.insertOne).not.toHaveBeenCalled();});
 it('opens a draft assessment only when the complete assessment scheme totals 100 percent',async()=>{collection.findOne.mockResolvedValue({...assessment,status:'DRAFT'});cursor.toArray.mockResolvedValue([{weightPercentage:60},{weightPercentage:40}]);await expect(service().openAssessment(offeringId,assessmentId)).resolves.toEqual({assessmentId,status:'OPEN'});expect(collection.updateOne).toHaveBeenCalledWith({assessmentId,courseOfferingId:offeringId,status:'DRAFT'},expect.objectContaining({$set:expect.objectContaining({status:'OPEN'})}),{session:{}});});
 it('saves scores in a transaction that serializes against assessment submission',async()=>{collection.findOne.mockImplementation(async(filter:{status?:string})=>filter.status==='OPEN'?assessment:null);await expect(service().recordDraftScore(offeringId,assessmentId,enrollmentId,82,'req-2')).resolves.toMatchObject({score:82,status:'DRAFT'});expect(database.withTenantTransaction).toHaveBeenCalled();expect(database.findTenantInstitutionalResource).toHaveBeenCalledWith(enrollmentId,tenant,expect.any(Object));expect(collection.updateOne).toHaveBeenCalledWith({assessmentId,courseOfferingId:offeringId,status:'OPEN'},expect.objectContaining({$set:expect.objectContaining({updatedAt:expect.any(Date)})}),{session:expect.any(Object)});expect(collection.updateOne).toHaveBeenCalledWith({assessmentId,enrollmentId,courseOfferingId:offeringId},expect.objectContaining({$set:expect.objectContaining({score:82}),$setOnInsert:expect.objectContaining({entryId:expect.any(String),status:'DRAFT'})}),{upsert:true,session:expect.any(Object)});expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.score.draft_saved',resourceId:enrollmentId,outcome:'SUCCESS',requestId:'req-2'}),expect.any(Object));});
 it('appends tenant-scoped immutable score history in the same transaction as the score and audit',async()=>{
  collection.findOne.mockImplementation(async(filter:{status?:string})=>filter.status==='OPEN'?assessment:null);
  await expect(service().recordDraftScore(offeringId,assessmentId,enrollmentId,82,'history-1')).resolves.toMatchObject({score:82,status:'DRAFT'});
  expect(collection.find).toHaveBeenCalledWith({assessmentId,enrollmentId,courseOfferingId:offeringId},{session:expect.any(Object)});
  expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({
   historyId:expect.any(String),assessmentId,courseOfferingId:offeringId,enrollmentId,
   revision:1,previousScore:null,score:82,actorId:'lecturer-1',occurredAt:expect.any(Date),
  }),{session:expect.any(Object)});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.score.draft_saved'}),expect.any(Object));
 });
 it('reads only the active tenant enrollment score history with a dedicated permission and bounded chronological output',async()=>{
  const rows=[
   {tenantId:'tenant-a',historyId:'history-1',assessmentId,courseOfferingId:offeringId,enrollmentId,revision:2,previousScore:70,score:82,actorId:'lecturer-2',occurredAt:new Date('2026-12-02T00:00:00Z')},
   {tenantId:'tenant-a',historyId:'history-0',assessmentId,courseOfferingId:offeringId,enrollmentId,revision:1,previousScore:null,score:70,actorId:'lecturer-1',occurredAt:new Date('2026-12-01T00:00:00Z')},
  ];
  collection.findOne.mockResolvedValue(assessment);
  cursor.toArray.mockResolvedValue(rows);
  await expect(service().listScoreHistory(offeringId,assessmentId,enrollmentId,'history-read')).resolves.toMatchObject({
   items:[{revision:1,score:70,actorId:'lecturer-1'},{revision:2,score:82,actorId:'lecturer-2'}],limit:100,
  });
  expect(collection.find).toHaveBeenCalledWith({assessmentId,courseOfferingId:offeringId,enrollmentId},{session:expect.any(Object)});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.score.history.read',resourceId:enrollmentId,outcome:'SUCCESS'}),expect.any(Object));
 });
 it('rejects score history reads when the enrollment belongs to another course offering',async()=>{
  database.findTenantInstitutionalResource.mockResolvedValue({tenantId:'tenant-a',resourceId:enrollmentId,resourceType:'enrollment',status:'ACTIVE',attributes:{parentResourceId:'other-offering'}});
  await expect(service().listScoreHistory(offeringId,assessmentId,enrollmentId)).rejects.toBeInstanceOf(NotFoundException);
 });
 it('propagates score audit failure from the transaction callback so the MongoDB transaction aborts',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'OPEN'});
  audit.append.mockRejectedValueOnce(new Error('audit persistence unavailable'));
  await expect(service().recordDraftScore(offeringId,assessmentId,enrollmentId,82,'audit-failure-1')).rejects.toThrow('audit persistence unavailable');
  expect(database.withTenantTransaction).toHaveBeenCalled();
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.score.draft_saved',outcome:'SUCCESS'}),expect.any(Object));
 });
 it('rejects scores above the assessment maximum and mismatched enrolment ownership',async()=>{collection.findOne.mockImplementation(async(filter:{status?:string})=>filter.status==='OPEN'?assessment:null);await expect(service().recordDraftScore(offeringId,assessmentId,enrollmentId,101)).rejects.toBeInstanceOf(BadRequestException);database.findTenantInstitutionalResource.mockResolvedValue({tenantId:'tenant-a',resourceId:enrollmentId,resourceType:'enrollment',status:'ACTIVE',attributes:{parentResourceId:'other-offering'}});await expect(service().recordDraftScore(offeringId,assessmentId,enrollmentId,50)).rejects.toThrow();expect(collection.insertOne).not.toHaveBeenCalled();});
 it('fails closed on denied authorization and policy-provider failure',async()=>{authorization.evaluate.mockResolvedValueOnce({allowed:false,outcome:'DENIED'});await expect(service().listAssessments(offeringId)).rejects.toBeInstanceOf(ForbiddenException);authorization.evaluate.mockResolvedValueOnce({allowed:false,outcome:'FAILURE'});await expect(service().listAssessments(offeringId)).rejects.toThrow('Academic authorization could not be completed');});

 it('submits only when every active enrolment has exactly one draft score',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'OPEN'});
  cursor.toArray.mockResolvedValue([{assessmentId,enrollmentId,courseOfferingId:offeringId,score:80,status:'DRAFT'}]);
  await expect(service().submitAssessment(offeringId,assessmentId,'submit-1')).resolves.toMatchObject({assessmentId,status:'SUBMITTED'});
  expect(database.listTenantInstitutionalResources).toHaveBeenCalledWith('enrollment',offeringId,tenant,201,expect.any(Object));
  expect(collection.updateOne).toHaveBeenCalledWith({assessmentId,courseOfferingId:offeringId,status:'OPEN'},expect.objectContaining({$set:expect.objectContaining({status:'SUBMITTED',submittedBy:'lecturer-1'})}),{session:expect.any(Object)});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.submitted',outcome:'SUCCESS'}),expect.any(Object));
 });
 it('propagates submission audit failure from the transaction callback so the MongoDB transaction aborts',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'OPEN'});
  cursor.toArray.mockResolvedValue([{assessmentId,enrollmentId,courseOfferingId:offeringId,score:80,status:'DRAFT'}]);
  audit.append.mockRejectedValueOnce(new Error('audit persistence unavailable'));
  await expect(service().submitAssessment(offeringId,assessmentId,'submit-audit-failure')).rejects.toThrow('audit persistence unavailable');
  expect(database.withTenantTransaction).toHaveBeenCalled();
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.submitted',outcome:'SUCCESS'}),expect.any(Object));
 });
 it('aborts the submission transaction when an active enrolment has no draft score',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'OPEN'});
  cursor.toArray.mockResolvedValue([]);
  await expect(service().submitAssessment(offeringId,assessmentId)).rejects.toBeInstanceOf(BadRequestException);
  expect(collection.updateOne).toHaveBeenCalledWith({assessmentId,courseOfferingId:offeringId,status:'OPEN'},expect.objectContaining({$set:expect.objectContaining({status:'SUBMITTED'})}),{session:expect.any(Object)});
  expect(audit.append).not.toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.submitted'}));
 });
 it('prevents a submitter from approving their own assessment and permits an independent moderator',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'SUBMITTED',submittedBy:'lecturer-1'});
  await expect(service().moderateAssessment(offeringId,assessmentId,'APPROVE')).rejects.toBeInstanceOf(ForbiddenException);
  tenant.clear();tenant.establishVerifiedMembership({actorId:'moderator-1',tenantId:'tenant-a',membershipId:'member-2',roleIds:['moderator']});
  await expect(service().moderateAssessment(offeringId,assessmentId,'APPROVE')).resolves.toMatchObject({assessmentId,status:'APPROVED'});
  expect(collection.updateOne).toHaveBeenCalledWith({assessmentId,courseOfferingId:offeringId,status:'SUBMITTED'},expect.objectContaining({$set:expect.objectContaining({status:'APPROVED',moderatedBy:'moderator-1'})}),{session:{}});
 });
 it('requires a reason when moderation rejects an assessment',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'SUBMITTED',submittedBy:'lecturer-2'});
  await expect(service().moderateAssessment(offeringId,assessmentId,'REJECT')).rejects.toBeInstanceOf(BadRequestException);
  await expect(service().moderateAssessment(offeringId,assessmentId,'REJECT','Please correct the rubric')).resolves.toMatchObject({status:'REJECTED'});
 });
 it('publishes only approved assessments and audits publication',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'APPROVED',submittedBy:'lecturer-2',moderatedBy:'moderator-1'});
  await expect(service().publishAssessment(offeringId,assessmentId,'publish-1')).resolves.toMatchObject({assessmentId,status:'PUBLISHED'});
  expect(collection.updateOne).toHaveBeenCalledWith({assessmentId,courseOfferingId:offeringId,status:'APPROVED'},expect.objectContaining({$set:expect.objectContaining({status:'PUBLISHED',publishedBy:'lecturer-1'})}),{session:{}});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.results.published',outcome:'SUCCESS'}),expect.any(Object));
 });

 it('aborts assessment creation when transactional audit persistence fails',async()=>{
  audit.append.mockRejectedValueOnce(new Error('audit persistence unavailable'));
  await expect(service().createAssessment(offeringId,{name:'Final examination',maxScore:100,weightPercentage:100},'create-audit-failure')).rejects.toThrow('audit persistence unavailable');
  expect(database.withTenantTransaction).toHaveBeenCalled();
  expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({status:'DRAFT'}),{session:{}});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.created'}),expect.any(Object));
 });
 it('aborts assessment opening when transactional audit persistence fails',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'DRAFT'});
  cursor.toArray.mockResolvedValue([{weightPercentage:100}]);
  audit.append.mockRejectedValueOnce(new Error('audit persistence unavailable'));
  await expect(service().openAssessment(offeringId,assessmentId,'open-audit-failure')).rejects.toThrow('audit persistence unavailable');
  expect(collection.updateOne).toHaveBeenCalledWith(expect.any(Object),expect.any(Object),{session:{}});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.opened'}),expect.any(Object));
 });
 it('aborts moderation when transactional audit persistence fails',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'SUBMITTED',submittedBy:'lecturer-2'});
  audit.append.mockRejectedValueOnce(new Error('audit persistence unavailable'));
  await expect(service().moderateAssessment(offeringId,assessmentId,'APPROVE',undefined,'moderate-audit-failure')).rejects.toThrow('audit persistence unavailable');
  expect(collection.updateOne).toHaveBeenCalledWith(expect.any(Object),expect.any(Object),{session:{}});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.approved'}),expect.any(Object));
 });
 it('aborts reopening when transactional audit persistence fails',async()=>{
  audit.append.mockRejectedValueOnce(new Error('audit persistence unavailable'));
  await expect(service().reopenRejectedAssessment(offeringId,assessmentId,'reopen-audit-failure')).rejects.toThrow('audit persistence unavailable');
  expect(collection.updateOne).toHaveBeenCalledWith(expect.any(Object),expect.any(Object),{session:{}});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.assessment.reopened'}),expect.any(Object));
 });
 it('aborts publication when transactional audit persistence fails',async()=>{
  collection.findOne.mockResolvedValue({...assessment,status:'APPROVED',submittedBy:'lecturer-2',moderatedBy:'moderator-1'});
  audit.append.mockRejectedValueOnce(new Error('audit persistence unavailable'));
  await expect(service().publishAssessment(offeringId,assessmentId,'publish-audit-failure')).rejects.toThrow('audit persistence unavailable');
  expect(collection.updateOne).toHaveBeenCalledWith(expect.any(Object),expect.any(Object),{session:{}});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.results.published'}),expect.any(Object));
 });

 it('creates an immutable versioned grading-scheme draft with validated sorted bands',async()=>{
  collection.findOne.mockResolvedValue({version:2});
  const result=await service().createGradingScheme(offeringId,{name:'Institutional 4-point scale',bands:[{grade:'A',minimumPercentage:80,gradePoint:4},{grade:'F',minimumPercentage:0,gradePoint:0},{grade:'B',minimumPercentage:65,gradePoint:3}]},'scale-1');
  expect(result).toMatchObject({version:3,status:'DRAFT',bands:[{grade:'F',minimumPercentage:0,gradePoint:0},{grade:'B',minimumPercentage:65,gradePoint:3},{grade:'A',minimumPercentage:80,gradePoint:4}]});
  expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({tenantId:'tenant-a',courseOfferingId:offeringId,version:3,status:'DRAFT',createdBy:'lecturer-1'}));
  expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.grading-scheme.create'}));
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.grading-scheme.created',outcome:'SUCCESS',requestId:'scale-1'}));
 });
 it('rejects grading schemes with gaps at zero, duplicate labels, duplicate thresholds or invalid grade points',async()=>{
  await expect(service().createGradingScheme(offeringId,{name:'Bad',bands:[{grade:'A',minimumPercentage:10,gradePoint:4},{grade:'F',minimumPercentage:50,gradePoint:0}]})).rejects.toBeInstanceOf(BadRequestException);
  await expect(service().createGradingScheme(offeringId,{name:'Bad',bands:[{grade:'A',minimumPercentage:0,gradePoint:4},{grade:'A',minimumPercentage:50,gradePoint:0}]})).rejects.toBeInstanceOf(BadRequestException);
  await expect(service().createGradingScheme(offeringId,{name:'Bad',bands:[{grade:'A',minimumPercentage:0,gradePoint:11},{grade:'F',minimumPercentage:50,gradePoint:0}]})).rejects.toBeInstanceOf(BadRequestException);
  expect(collection.insertOne).not.toHaveBeenCalled();
 });
 it('rejects unknown grading band fields before persistence',async()=>{
  await expect(service().createGradingScheme(offeringId,{name:'Bad',bands:[{grade:'A',minimumPercentage:0,gradePoint:4,internalOverride:true},{grade:'F',minimumPercentage:50,gradePoint:0}]})).rejects.toBeInstanceOf(BadRequestException);
  expect(collection.insertOne).not.toHaveBeenCalled();
 });

 it('activates a draft grading scheme transactionally and retires the previous active version',async()=>{
  collection.findOne.mockResolvedValue({gradingSchemeId:assessmentId,courseOfferingId:offeringId,status:'DRAFT',version:2});
  await expect(service().activateGradingScheme(offeringId,assessmentId,'activate-1')).resolves.toMatchObject({gradingSchemeId:assessmentId,status:'ACTIVE'});
  expect(database.withTenantTransaction).toHaveBeenCalledTimes(1);
  expect(collection.updateOne).toHaveBeenNthCalledWith(1,{courseOfferingId:offeringId,status:'ACTIVE'},expect.objectContaining({$set:expect.objectContaining({status:'RETIRED',retiredBy:'lecturer-1'})}),{session:{}});
  expect(collection.updateOne).toHaveBeenNthCalledWith(2,{gradingSchemeId:assessmentId,courseOfferingId:offeringId,status:'DRAFT'},expect.objectContaining({$set:expect.objectContaining({status:'ACTIVE',activatedBy:'lecturer-1'})}),{session:{}});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.grading-scheme.activated',outcome:'SUCCESS',requestId:'activate-1'}));
 });
 it('retires only the active grading-scheme version',async()=>{
  await expect(service().retireGradingScheme(offeringId,assessmentId,'retire-1')).resolves.toMatchObject({status:'RETIRED'});
  expect(collection.updateOne).toHaveBeenCalledWith({gradingSchemeId:assessmentId,courseOfferingId:offeringId,status:'ACTIVE'},expect.objectContaining({$set:expect.objectContaining({status:'RETIRED',retiredBy:'lecturer-1'})}));
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.grading-scheme.retired',outcome:'SUCCESS',requestId:'retire-1'}));
 });
 it('fails closed when the grading-scheme activation transaction is unavailable',async()=>{
  database.withTenantTransaction.mockRejectedValueOnce(new Error('transaction unavailable'));
  collection.findOne.mockResolvedValue({gradingSchemeId:assessmentId,courseOfferingId:offeringId,status:'DRAFT',version:2});
  await expect(service().activateGradingScheme(offeringId,assessmentId)).rejects.toThrow('no change was committed');
 });

 it('maps weighted course percentages using the active versioned institutional grading scheme',async()=>{
  const published={...assessment,status:'PUBLISHED',maxScore:100,weightPercentage:100};
  cursor.toArray.mockResolvedValueOnce([published]).mockResolvedValueOnce([{enrollmentId,score:91}]);
  collection.findOne.mockResolvedValue({gradingSchemeId:assessmentId,courseOfferingId:offeringId,version:3,name:'Faculty scale',status:'ACTIVE',bands:[
   {grade:'F',minimumPercentage:0,gradePoint:0},{grade:'C',minimumPercentage:60,gradePoint:2},{grade:'A',minimumPercentage:85,gradePoint:4}
  ]});
  const result=await service().calculateCourseResults(offeringId,'mapped-1');
  expect(result).toMatchObject({gradingScheme:{gradingSchemeId:assessmentId,version:3,name:'Faculty scale'},items:[{enrollmentId,weightedPercentage:91,grade:'A',gradePoint:4}]});
  expect(collection.findOne).toHaveBeenCalledWith({courseOfferingId:offeringId,status:'ACTIVE'});
 });
 it('returns percentage-only course results when no grading scheme is active',async()=>{
  const published={...assessment,status:'PUBLISHED',maxScore:100,weightPercentage:100};
  cursor.toArray.mockResolvedValueOnce([published]).mockResolvedValueOnce([{enrollmentId,score:72}]);
  collection.findOne.mockResolvedValue(null);
  const result=await service().calculateCourseResults(offeringId);
  expect(result).toMatchObject({gradingScheme:null,items:[{enrollmentId,weightedPercentage:72}]});
  expect(result.items[0]).not.toHaveProperty('grade');
 });

 it('persists an immutable result snapshot with source assessments, scheme version and integrity hash',async()=>{
  const published={...assessment,status:'PUBLISHED',maxScore:100,weightPercentage:100};
  cursor.toArray.mockResolvedValueOnce([published]).mockResolvedValueOnce([{enrollmentId,score:91}]);
  collection.findOne.mockResolvedValue({gradingSchemeId:assessmentId,courseOfferingId:offeringId,version:4,name:'Faculty scale',status:'ACTIVE',bands:[
   {grade:'F',minimumPercentage:0,gradePoint:0},{grade:'A',minimumPercentage:85,gradePoint:4}
  ]});
  const result=await service().createCourseResultsSnapshot(offeringId,'snapshot-1');
  expect(result).toMatchObject({courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,
   gradingScheme:{gradingSchemeId:assessmentId,version:4,bands:[{grade:'F',minimumPercentage:0,gradePoint:0},{grade:'A',minimumPercentage:85,gradePoint:4}]},
   items:[{enrollmentId,weightedPercentage:91,grade:'A',gradePoint:4}],createdBy:'lecturer-1'});
  expect(result.sourceHash).toMatch(/^[a-f0-9]{64}$/);
  expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({snapshotId:result.snapshotId,sourceHash:result.sourceHash}));
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.course-results.snapshot.created',resourceId:result.snapshotId,outcome:'SUCCESS',requestId:'snapshot-1'}));
 });

 it('continues course result snapshot history using a verified course-scoped keyset cursor',async()=>{
  const anchorSource={tenantId:'tenant-a',snapshotId:'123e4567-e89b-42d3-a456-426614174050',courseOfferingId:offeringId,
   assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,items:[{enrollmentId,weightedPercentage:91}],
   createdBy:'lecturer-1',createdAt:new Date('2026-11-30T08:00:00.000Z')};
  const anchor={...anchorSource,sourceHash:createHash('sha256').update(JSON.stringify(anchorSource)).digest('hex')};
  const olderSource={...anchorSource,snapshotId:'123e4567-e89b-42d3-a456-426614174051',createdAt:new Date('2026-11-29T08:00:00.000Z')};
  const older={...olderSource,sourceHash:createHash('sha256').update(JSON.stringify(olderSource)).digest('hex')};
  collection.findOne.mockResolvedValueOnce(anchor);
  cursor.toArray.mockResolvedValueOnce([older]);
  const history=await service().listCourseResultsSnapshots(offeringId,'snapshot-history-1',anchor.snapshotId);
  expect(collection.findOne).toHaveBeenCalledWith({snapshotId:anchor.snapshotId,courseOfferingId:offeringId});
  expect(collection.find).toHaveBeenCalledWith(expect.objectContaining({courseOfferingId:offeringId,$or:[
   {createdAt:{$lt:anchor.createdAt}},{createdAt:anchor.createdAt,snapshotId:{$lt:anchor.snapshotId}}
  ]}));
  expect(history).toMatchObject({limit:50,hasMore:false,nextCursor:null,items:[{snapshotId:older.snapshotId}]});
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.course-results.snapshots.read',resourceId:offeringId,outcome:'SUCCESS',requestId:'snapshot-history-1'}));
 });
 it('rejects malformed and expired or course-mismatched snapshot cursors without restarting at page one',async()=>{
  collection.find.mockClear();
  collection.findOne.mockClear();
  await expect(service().listCourseResultsSnapshots(offeringId,undefined,["123e4567-e89b-42d3-a456-426614174052"])).rejects.toBeInstanceOf(BadRequestException);
  expect(collection.findOne).not.toHaveBeenCalled();
  expect(collection.find).not.toHaveBeenCalled();
  collection.find.mockClear();
  collection.findOne.mockClear();
  collection.findOne.mockResolvedValueOnce(null);
  await expect(service().listCourseResultsSnapshots(offeringId,undefined,'123e4567-e89b-42d3-a456-426614174053')).rejects.toBeInstanceOf(BadRequestException);
  expect(collection.find).not.toHaveBeenCalled();
 });
 it('returns a continuation cursor at the final displayed course snapshot when a 51st snapshot exists',async()=>{
  const rows=Array.from({length:51},(_,index)=>{
   const source={tenantId:'tenant-a',snapshotId:'123e4567-e89b-42d3-a456-'+String(index+200).padStart(12,'0'),courseOfferingId:offeringId,
    assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,items:[{enrollmentId,weightedPercentage:91}],
    createdBy:'lecturer-1',createdAt:new Date(2026,10,30,8,0,index)};
   return {...source,sourceHash:createHash('sha256').update(JSON.stringify(source)).digest('hex')};
  });
  cursor.toArray.mockResolvedValueOnce(rows);
  const history=await service().listCourseResultsSnapshots(offeringId,'snapshot-history-boundary');
  expect(history.items).toHaveLength(50);
  expect(history).toMatchObject({limit:50,hasMore:true,nextCursor:rows[49].snapshotId});
  expect(cursor.limit).toHaveBeenCalledWith(51);
 });
 it('returns only trusted student identity projections explicitly linked to active enrolments',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174003';
  database.listTenantInstitutionalResources.mockResolvedValueOnce([
   {tenantId:'tenant-a',resourceId:enrollmentId,resourceType:'enrollment',status:'ACTIVE',attributes:{parentResourceId:offeringId,studentResourceId:studentId}},
   {tenantId:'tenant-a',resourceId:'123e4567-e89b-42d3-a456-426614174004',resourceType:'enrollment',status:'ACTIVE',attributes:{parentResourceId:offeringId}},
  ]);
  database.findTenantInstitutionalResource.mockImplementation(async(id:string)=>id===offeringId?
   {tenantId:'tenant-a',resourceId:offeringId,resourceType:'course_offering',status:'ACTIVE',attributes:{code:'CS101'}}:
   id===studentId?{tenantId:'tenant-a',resourceId:studentId,resourceType:'student',status:'ACTIVE',attributes:{displayName:'Ada Lovelace',studentNumber:'STU-001'}}:null);
  await expect(service().listEnrollmentStudentIdentities(offeringId,'identity-1')).resolves.toEqual({items:[
   {enrollmentId,student:{displayName:'Ada Lovelace',studentNumber:'STU-001'}},
   {enrollmentId:'123e4567-e89b-42d3-a456-426614174004',student:null},
  ],limit:200});
  expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.student-identity.read'}));
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.gradebook.student-identities.read',resourceId:offeringId,outcome:'SUCCESS',requestId:'identity-1'}));
 });
 it('does not expose malformed, archived or wrong-type student identity references',async()=>{
  const linkedId='123e4567-e89b-42d3-a456-426614174005';
  database.listTenantInstitutionalResources.mockResolvedValueOnce([{tenantId:'tenant-a',resourceId:enrollmentId,resourceType:'enrollment',status:'ACTIVE',attributes:{parentResourceId:offeringId,studentResourceId:linkedId}}]);
  database.findTenantInstitutionalResource.mockImplementation(async(id:string)=>id===offeringId?
   {tenantId:'tenant-a',resourceId:offeringId,resourceType:'course_offering',status:'ACTIVE',attributes:{code:'CS101'}}:
   {tenantId:'tenant-a',resourceId:linkedId,resourceType:'course',status:'ACTIVE',attributes:{displayName:'Not a student'}}); 
  await expect(service().listEnrollmentStudentIdentities(offeringId)).resolves.toEqual({items:[{enrollmentId,student:null}],limit:200});
 });

 it('captures only a verified active student-resource link inside the immutable snapshot hash and never exposes it in the API response',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174006';
  const published={...assessment,status:'PUBLISHED',maxScore:100,weightPercentage:100};
  cursor.toArray.mockResolvedValueOnce([published]).mockResolvedValueOnce([{enrollmentId,score:91}]);
  collection.findOne.mockResolvedValue(null);
  database.listTenantInstitutionalResources.mockResolvedValueOnce([{tenantId:'tenant-a',resourceId:enrollmentId,resourceType:'enrollment',status:'ACTIVE',attributes:{parentResourceId:offeringId,studentResourceId:studentId}}]);
  database.findTenantInstitutionalResource.mockImplementation(async(id:string)=>id===offeringId?
   {tenantId:'tenant-a',resourceId:offeringId,resourceType:'course_offering',status:'ACTIVE',attributes:{code:'CS101'}}:
   id===studentId?{tenantId:'tenant-a',resourceId:studentId,resourceType:'student',status:'ACTIVE',attributes:{displayName:'Ada Lovelace'}}:null);
  const result=await service().createCourseResultsSnapshot(offeringId,'student-provenance-1');
  const stored=collection.insertOne.mock.calls[0][0];
  expect(stored.items).toEqual([{enrollmentId,weightedPercentage:91,studentResourceId:studentId}]);
  expect(stored.sourceHash).toMatch(/^[a-f0-9]{64}$/);
  expect(result.items).toEqual([{enrollmentId,weightedPercentage:91}]);
  expect(JSON.stringify(result)).not.toContain(studentId);
 });

 it('returns only the requested student results from integrity-verified snapshots under a separate student-resource permission',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174010',otherStudentId='123e4567-e89b-42d3-a456-426614174011';
  const snapshotSource={tenantId:'tenant-a',snapshotId:'123e4567-e89b-42d3-a456-426614174012',courseOfferingId:offeringId,
   assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,
   items:[{enrollmentId,weightedPercentage:91,studentResourceId:studentId},{enrollmentId:'123e4567-e89b-42d3-a456-426614174013',weightedPercentage:70,studentResourceId:otherStudentId}],
   createdBy:'lecturer-1',createdAt:new Date('2026-11-30T08:00:00.000Z')};
  const snapshot={...snapshotSource,sourceHash:createHash('sha256').update(JSON.stringify(snapshotSource)).digest('hex')};
  database.findTenantInstitutionalResource.mockImplementation(async(id:string)=>id===studentId?
   {tenantId:'tenant-a',resourceId:studentId,resourceType:'student',status:'ACTIVE',attributes:{displayName:'Ada Lovelace'}}:null);
  cursor.toArray.mockResolvedValueOnce([snapshot]);
  const history=await service().listStudentResultHistory(studentId,'history-1');
  expect(history).toMatchObject({limit:100,hasMore:false,items:[{snapshotId:snapshot.snapshotId,courseOfferingId:offeringId,items:[{enrollmentId,weightedPercentage:91}]}]});
  expect(JSON.stringify(history)).not.toContain(otherStudentId);
  expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({action:'academic.records.student-result-history.read',resource:expect.objectContaining({type:'student',id:studentId})}));
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.records.student-result-history.read',resourceId:studentId,outcome:'SUCCESS',requestId:'history-1'}));

 });
 it('continues student history from a verified tenant-scoped keyset cursor',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174040';
  const anchorSource={tenantId:'tenant-a',snapshotId:'123e4567-e89b-42d3-a456-426614174041',courseOfferingId:offeringId,
   assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,items:[{enrollmentId,weightedPercentage:91,studentResourceId:studentId}],
   createdBy:'lecturer-1',createdAt:new Date('2026-11-30T08:00:00.000Z')};
  const anchor={...anchorSource,sourceHash:createHash('sha256').update(JSON.stringify(anchorSource)).digest('hex')};
  const olderSource={...anchorSource,snapshotId:'123e4567-e89b-42d3-a456-426614174042',createdAt:new Date('2026-11-29T08:00:00.000Z')};
  const older={...olderSource,sourceHash:createHash('sha256').update(JSON.stringify(olderSource)).digest('hex')};
  database.findTenantInstitutionalResource.mockResolvedValue({tenantId:'tenant-a',resourceId:studentId,resourceType:'student',status:'ACTIVE',attributes:{}});
  collection.findOne.mockResolvedValueOnce(anchor);
  cursor.toArray.mockResolvedValueOnce([older]);
  const history=await service().listStudentResultHistory(studentId,'history-cursor-1',anchor.snapshotId);
  expect(collection.findOne).toHaveBeenCalledWith({snapshotId:anchor.snapshotId,'items.studentResourceId':studentId});
  expect(collection.find).toHaveBeenCalledWith(expect.objectContaining({'items.studentResourceId':studentId,$or:[
   {createdAt:{$lt:anchor.createdAt}},{createdAt:anchor.createdAt,snapshotId:{$lt:anchor.snapshotId}}
  ]}));
  expect(history).toMatchObject({limit:100,hasMore:false,nextCursor:null,items:[{snapshotId:older.snapshotId}]});
 });
 it('rejects malformed or expired student history cursors without falling back to the first page',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174043';
  database.findTenantInstitutionalResource.mockResolvedValue({tenantId:'tenant-a',resourceId:studentId,resourceType:'student',status:'ACTIVE',attributes:{}});
  await expect(service().listStudentResultHistory(studentId,undefined,'not-a-uuid')).rejects.toBeInstanceOf(BadRequestException);
  await expect(service().listStudentResultHistory(studentId,undefined,['123e4567-e89b-42d3-a456-426614174044'] as unknown as string)).rejects.toBeInstanceOf(BadRequestException);
  expect(collection.findOne).not.toHaveBeenCalled();
  collection.findOne.mockResolvedValueOnce(null);
  collection.find.mockClear();
  await expect(service().listStudentResultHistory(studentId,undefined,'123e4567-e89b-42d3-a456-426614174044')).rejects.toBeInstanceOf(BadRequestException);
  expect(collection.find).not.toHaveBeenCalled();
 });
 it('returns a continuation cursor at the final displayed snapshot when more than one page exists',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174050';
  const snapshots=Array.from({length:101},(_,index)=>{
   const source={tenantId:'tenant-a',snapshotId:'123e4567-e89b-42d3-a456-'+String(index+100).padStart(12,'0'),courseOfferingId:offeringId,
    assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,items:[{enrollmentId,weightedPercentage:90,studentResourceId:studentId}],
    createdBy:'lecturer-1',createdAt:new Date(Date.UTC(2026,10,30,8,0)-index*60000)};
   return {...source,sourceHash:createHash('sha256').update(JSON.stringify(source)).digest('hex')};
  });
  database.findTenantInstitutionalResource.mockResolvedValue({tenantId:'tenant-a',resourceId:studentId,resourceType:'student',status:'ACTIVE',attributes:{}});
  cursor.toArray.mockResolvedValueOnce(snapshots);
  const history=await service().listStudentResultHistory(studentId);
  expect(history.items).toHaveLength(100);
  expect(history.hasMore).toBe(true);
  expect(history.nextCursor).toBe(snapshots[99].snapshotId);
 });
 it('fails closed when a student history snapshot fails integrity verification',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174014';
  database.findTenantInstitutionalResource.mockResolvedValue({tenantId:'tenant-a',resourceId:studentId,resourceType:'student',status:'ACTIVE',attributes:{}});
  cursor.toArray.mockResolvedValueOnce([{tenantId:'tenant-a',snapshotId:assessmentId,courseOfferingId:offeringId,assessmentIds:[assessmentId],assessmentCount:1,gradingScheme:null,
   items:[{enrollmentId,weightedPercentage:90,studentResourceId:studentId}],createdBy:'lecturer-1',createdAt:new Date(),sourceHash:'0'.repeat(64)}]);
  await expect(service().listStudentResultHistory(studentId)).rejects.toBeInstanceOf(ServiceUnavailableException);
 });
 it('does not disclose history for a missing or wrong-type student resource',async()=>{
  database.findTenantInstitutionalResource.mockResolvedValue({tenantId:'tenant-a',resourceId:offeringId,resourceType:'course_offering',status:'ACTIVE',attributes:{}});
  collection.find.mockClear();
  await expect(service().listStudentResultHistory(offeringId)).rejects.toBeInstanceOf(NotFoundException);
  expect(collection.find).not.toHaveBeenCalled();
 });


 it('creates a student identity link only for an active membership and authorized student record',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  await expect(service().createStudentIdentityLink(studentId,{actorId:'student-actor',membershipId:'student-membership'},'link-req'))
   .resolves.toMatchObject({studentResourceId:studentId,actorId:'student-actor',membershipId:'student-membership',status:'ACTIVE'});
  expect(database.findTenantMembershipCandidates).toHaveBeenCalledWith('student-actor','tenant-a');
  expect(collection.insertOne).toHaveBeenCalledWith(expect.objectContaining({
   tenantId:'tenant-a',actorId:'student-actor',membershipId:'student-membership',studentResourceId:studentId,
   status:'ACTIVE',linkedBy:'lecturer-1',
  }));
  expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({action:'academic.records.student-identity.link'}));
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({action:'academic.records.student-identity.linked',outcome:'SUCCESS'}));
 });
 it('rejects identity links when the requested target membership is ambiguous or inactive',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  database.findTenantMembershipCandidates.mockResolvedValue([]);
  await expect(service().createStudentIdentityLink(studentId,{actorId:'student-actor',membershipId:'student-membership'}))
   .rejects.toBeInstanceOf(NotFoundException);
  expect(collection.insertOne).not.toHaveBeenCalled();
 });

 it('does not resolve self-service academic history without exactly one active membership-bound student identity',async()=>{
  tenant.clear();tenant.establishVerifiedMembership({actorId:'student-actor',tenantId:'tenant-a',membershipId:'student-membership',roleIds:['student']});
  await expect(service().listMyStudentReleasedResultHistory('self-read-1')).rejects.toBeInstanceOf(NotFoundException);
  expect(collection.find).toHaveBeenCalledWith({actorId:'student-actor',membershipId:'student-membership',status:'ACTIVE'});
  expect(audit.append).not.toHaveBeenCalledWith(expect.objectContaining({action:'academic.records.student-released-results.read'}));
 });

 it('rolls back a newly created identity link if its audit event cannot be persisted',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  audit.append.mockRejectedValueOnce(new Error('audit unavailable'));
  await expect(service().createStudentIdentityLink(studentId,{actorId:'student-actor',membershipId:'student-membership'}))
   .rejects.toThrow('rolled back because audit evidence could not be persisted');
  expect(collection.deleteOne).toHaveBeenCalledWith(expect.objectContaining({
   actorId:'student-actor',membershipId:'student-membership',studentResourceId:studentId,status:'ACTIVE',
  }));
 });

 it('requires a student role before self-service released-result lookup',async()=>{
  await expect(service().listMyStudentReleasedResultHistory('self-read-1')).rejects.toBeInstanceOf(ForbiddenException);
  expect(collection.find).not.toHaveBeenCalled();
 });
 it('authorizes self-service reads with a distinct student policy action and the verified identity link',async()=>{
  tenant.clear();tenant.establishVerifiedMembership({actorId:'student-actor',tenantId:'tenant-a',membershipId:'student-membership',roleIds:['student']});
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  cursor.toArray.mockReset().mockResolvedValueOnce([{
   tenantId:'tenant-a',actorId:'student-actor',membershipId:'student-membership',studentResourceId:studentId,
   status:'ACTIVE',linkedAt:new Date(),linkedBy:'lecturer-1',
  }]).mockResolvedValueOnce([]);
  await expect(service().listMyStudentReleasedResultHistory('self-read-2')).resolves.toMatchObject({items:[],limit:100,hasMore:false});
  expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({
   action:'academic.records.student-released-results.self.read',resource:expect.objectContaining({id:studentId,type:'student'}),
  }));
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
   action:'academic.records.student-released-results.read',resourceId:studentId,outcome:'SUCCESS',
  }));
 });

 it('rejects identity assignment to a tenant membership without the student role',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  database.findTenantMembershipCandidates.mockResolvedValue([{tenantId:'tenant-a',actorId:'student-actor',membershipId:'student-membership',status:'ACTIVE',roleIds:['lecturer']}]);
  await expect(service().createStudentIdentityLink(studentId,{actorId:'student-actor',membershipId:'student-membership'}))
   .rejects.toBeInstanceOf(NotFoundException);
  expect(collection.insertOne).not.toHaveBeenCalled();
 });

 it('revokes an active student identity link only after separate authorization and records a reason',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  await expect(service().revokeStudentIdentityLink(studentId,{
   actorId:'student-actor',membershipId:'student-membership',reason:'Institutional identity mismatch confirmed',
  },'revoke-req')).resolves.toMatchObject({
   studentResourceId:studentId,actorId:'student-actor',membershipId:'student-membership',status:'REVOKED',
   revokedBy:'lecturer-1',revokedAt:expect.any(Date),
  });
  expect(authorization.evaluate).toHaveBeenCalledWith(expect.objectContaining({
   action:'academic.records.student-identity.revoke',resource:expect.objectContaining({id:studentId,type:'student'}),
  }));
  expect(collection.updateOne).toHaveBeenCalledWith(
   {actorId:'student-actor',membershipId:'student-membership',studentResourceId:studentId,status:'ACTIVE'},
   {$set:expect.objectContaining({status:'REVOKED',revokedBy:'lecturer-1',revocationReason:'Institutional identity mismatch confirmed',revokedAt:expect.any(Date)})},
  );
  expect(audit.append).toHaveBeenCalledWith(expect.objectContaining({
   action:'academic.records.student-identity.revoked',resourceId:studentId,outcome:'SUCCESS',requestId:'revoke-req',
  }));
 });
 it('rolls back identity revocation if its audit evidence cannot be persisted',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  audit.append.mockRejectedValueOnce(new Error('audit unavailable'));
  await expect(service().revokeStudentIdentityLink(studentId,{
   actorId:'student-actor',membershipId:'student-membership',reason:'Verified duplicate identity',
  })).rejects.toThrow('rolled back because audit evidence could not be persisted');
  expect(collection.updateOne).toHaveBeenNthCalledWith(2,
   expect.objectContaining({actorId:'student-actor',membershipId:'student-membership',studentResourceId:studentId,status:'REVOKED',revokedBy:'lecturer-1'}),
   {$set:{status:'ACTIVE'},$unset:{revokedAt:'',revokedBy:'',revocationReason:''}},
  );
 });
 it('rejects invalid revocation requests and does not change the identity link',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  await expect(service().revokeStudentIdentityLink(studentId,{
   actorId:'student-actor',membershipId:'student-membership',reason:' ',
  })).rejects.toBeInstanceOf(BadRequestException);
  await expect(service().revokeStudentIdentityLink(studentId,{
   actorId:'student-actor',membershipId:'student-membership',reason:'x'.repeat(501),
  })).rejects.toBeInstanceOf(BadRequestException);
  expect(collection.updateOne).not.toHaveBeenCalled();
 });
 it('fails closed when no active identity link can be revoked',async()=>{
  const studentId='123e4567-e89b-42d3-a456-426614174099';
  collection.updateOne.mockResolvedValueOnce({matchedCount:0,modifiedCount:0});
  await expect(service().revokeStudentIdentityLink(studentId,{
   actorId:'student-actor',membershipId:'student-membership',reason:'Verified request',
  })).rejects.toBeInstanceOf(NotFoundException);
  expect(audit.append).not.toHaveBeenCalledWith(expect.objectContaining({action:'academic.records.student-identity.revoked'}));
 });
});
