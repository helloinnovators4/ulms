import { ConflictException, BadRequestException, ForbiddenException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import type { Filter } from 'mongodb';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantDocument } from '../database/tenant-scoped-collection';
import { AuthorizationService } from '../security/authorization.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';
import { CourseResultReleaseEvent, CourseResultReleaseState, verifyCourseResultReleaseIntegrity } from './course-result-release.types';
import type { GradeAssessmentStatus } from './gradebook.types';
interface GradeAssessment extends TenantDocument { assessmentId:string; courseOfferingId:string; name:string; description?:string; maxScore:number; weightPercentage:number; dueAt?:Date; status:GradeAssessmentStatus; createdBy:string; createdAt:Date; updatedAt:Date; submittedBy?:string; submittedAt?:Date; moderatedBy?:string; moderatedAt?:Date; moderationNote?:string; publishedBy?:string; publishedAt?:Date; }
export interface GradeBand { grade:string; minimumPercentage:number; gradePoint:number; }
interface GradingScheme extends TenantDocument { gradingSchemeId:string; courseOfferingId:string; version:number; name:string; bands:GradeBand[]; status:'DRAFT'|'ACTIVE'|'RETIRED'; createdBy:string; createdAt:Date; updatedAt:Date; activatedBy?:string; activatedAt?:Date; retiredBy?:string; retiredAt?:Date; }
interface StudentIdentityLink extends TenantDocument { actorId:string; membershipId:string; studentResourceId:string; status:'ACTIVE'|'REVOKED'; linkedAt:Date; linkedBy:string; revokedAt?:Date; revokedBy?:string; revocationReason?:string; }
export interface AcademicResultSnapshot extends TenantDocument {
 snapshotId:string;courseOfferingId:string;assessmentIds:string[];assessmentCount:number;
 gradingScheme:{gradingSchemeId:string;version:number;name:string;bands:GradeBand[]}|null;
 items:Array<{enrollmentId:string;weightedPercentage:number;grade?:string;gradePoint?:number;studentResourceId?:string}>;
 createdBy:string;createdAt:Date;sourceHash:string;
}
interface GradeEntry extends TenantDocument { entryId:string; assessmentId:string; courseOfferingId:string; enrollmentId:string; score:number; status:'DRAFT'; updatedBy:string; createdAt:Date; updatedAt:Date; }
interface GradeScoreHistory extends TenantDocument {
 historyId:string; assessmentId:string; courseOfferingId:string; enrollmentId:string; revision:number;
 previousScore:number|null; score:number; actorId:string; occurredAt:Date;
}
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
@Injectable()
export class GradebookService {
 constructor(private readonly database:MongoDatabaseService,private readonly authorization:AuthorizationService,private readonly tenant:TenantRequestContext,private readonly audit:AuditEventService){}
 async listAssessments(courseOfferingId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.read',courseOfferingId,requestId);
  const rows=await this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant).find({courseOfferingId:resource.id}).sort({updatedAt:-1}).limit(200).toArray();
  await this.audit.append({action:'academic.gradebook.assessments.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
  return {items:rows.map(row=>this.safeAssessment(row)),limit:200};
 }
 async listEnrollments(courseOfferingId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.roster.read',courseOfferingId,requestId);
  const rows=await this.database.listTenantInstitutionalResources('enrollment',resource.id,this.tenant,200);
  await this.audit.append({action:'academic.gradebook.roster.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
  return {items:rows.map(row=>({enrollmentId:row.resourceId})),limit:200};
 }

 async listEnrollmentStudentIdentities(courseOfferingId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.student-identity.read',courseOfferingId,requestId);
  const roster=await this.database.listTenantInstitutionalResources('enrollment',resource.id,this.tenant,200);
  const items=await Promise.all(roster.map(async enrollment=>{
   const linkedId=enrollment.attributes.studentResourceId;
   if(typeof linkedId!=='string'||!UUID.test(linkedId))return {enrollmentId:enrollment.resourceId,student:null};
   const student=await this.database.findTenantInstitutionalResource(linkedId,this.tenant);
   if(!student||student.resourceType!=='student'||student.status!=='ACTIVE'||
     typeof student.attributes.displayName!=='string'||!student.attributes.displayName.trim())
    return {enrollmentId:enrollment.resourceId,student:null};
   const studentNumber=student.attributes.studentNumber;
   return {enrollmentId:enrollment.resourceId,student:{
    displayName:student.attributes.displayName.trim(),
    ...(typeof studentNumber==='string'&&studentNumber.trim()?{studentNumber:studentNumber.trim()}:{}),
   }};
  }));
  await this.audit.append({action:'academic.gradebook.student-identities.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
  return {items,limit:200};
 }
 async createAssessment(courseOfferingId:string,input:{name:unknown;description?:unknown;maxScore:unknown;weightPercentage:unknown;dueAt?:unknown},requestId?:string){
  const resource=await this.authorize('academic.gradebook.assessment.create',courseOfferingId,requestId);
  const name=typeof input?.name==='string'?input.name.trim():'';
  const description=input?.description===undefined?undefined:typeof input.description==='string'?input.description.trim():null;
  const maxScore=input?.maxScore,weight=input?.weightPercentage;
  if(!name||name.length>160||description===null||(description&&description.length>2000)||typeof maxScore!=='number'||!Number.isFinite(maxScore)||maxScore<=0||typeof weight!=='number'||!Number.isFinite(weight)||weight<0||weight>100) throw new BadRequestException('Assessment name, positive maximum score and a weight from 0 to 100 are required');
  let dueAt:Date|undefined;
  if(input.dueAt!==undefined){if(typeof input.dueAt!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(input.dueAt)||!Number.isFinite(Date.parse(input.dueAt))||new Date(input.dueAt).toISOString()!==input.dueAt)throw new BadRequestException('Assessment dueAt must be a canonical UTC ISO date-time');dueAt=new Date(input.dueAt);}
  const collection=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const now=new Date();
  const assessment:GradeAssessment={tenantId:this.tenant.tenantId,assessmentId:randomUUID(),courseOfferingId:resource.id,name,...(description?{description}:{}),maxScore,weightPercentage:weight,...(dueAt?{dueAt}:{}),status:'DRAFT',createdBy:this.tenant.actorId,createdAt:now,updatedAt:now};
  await this.database.withTenantTransaction(async session=>{
   const current=await collection.find({courseOfferingId:resource.id},{session}).toArray();
   if(current.reduce((sum,item)=>sum+item.weightPercentage,0)+weight>100.000001)throw new BadRequestException('Assessment weights for a course offering cannot exceed 100 percent');
   await collection.insertOne(assessment,{session});
   await this.audit.append({action:'academic.gradebook.assessment.created',resourceType:'grade_assessment',resourceId:assessment.assessmentId,outcome:'SUCCESS',requestId},session);
  });
  return this.safeAssessment(assessment);
 }
 async openAssessment(courseOfferingId:string,assessmentId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.assessment.open',courseOfferingId,requestId);
  if(!UUID.test(assessmentId))throw new BadRequestException('A valid assessment identifier is required');
  const collection=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  await this.database.withTenantTransaction(async session=>{
   const assessment=await collection.findOne({assessmentId,courseOfferingId:resource.id},{session});
   if(!assessment)throw new NotFoundException('Assessment not found');
   if(assessment.status!=='DRAFT')throw new BadRequestException('Only draft assessments can be opened');
   const total=(await collection.find({courseOfferingId:resource.id},{session}).toArray()).reduce((sum,item)=>sum+item.weightPercentage,0);
   if(total<99.999999||total>100.000001)throw new BadRequestException('All assessment weights must total exactly 100 percent before an assessment can be opened');
   const result=await collection.updateOne({assessmentId,courseOfferingId:resource.id,status:'DRAFT'},{$set:{status:'OPEN',updatedAt:new Date()}},{session});
   if(result.modifiedCount!==1)throw new BadRequestException('Assessment changed concurrently; reload before retrying');
   await this.audit.append({action:'academic.gradebook.assessment.opened',resourceType:'grade_assessment',resourceId:assessmentId,outcome:'SUCCESS',requestId},session);
  });
  return {assessmentId,status:'OPEN' as const};
 }
 async submitAssessment(courseOfferingId:string,assessmentId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.assessment.submit',courseOfferingId,requestId);
  if(!UUID.test(assessmentId))throw new BadRequestException('A valid assessment identifier is required');
  const assessments=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const entries=this.database.tenantCollection<GradeEntry>('tenant_grade_entries',this.tenant);
  const now=new Date();
  await this.database.withTenantTransaction(async session=>{
   // Claim the OPEN -> SUBMITTED transition before checking scores. Score writes
   // update this same assessment in their transaction, so MongoDB serializes the
   // two operations and cannot commit a late score after submission.
   const result=await assessments.updateOne({assessmentId,courseOfferingId:resource.id,status:'OPEN'},
    {$set:{status:'SUBMITTED',submittedBy:this.tenant.actorId,submittedAt:now,updatedAt:now}},{session});
   if(result.modifiedCount!==1)throw new NotFoundException('An open assessment for this course offering was not found');
   const roster=await this.database.listTenantInstitutionalResources('enrollment',resource.id,this.tenant,201,session);
   if(roster.length===0)throw new BadRequestException('An assessment cannot be submitted without active enrolments');
   if(roster.length>200)throw new BadRequestException('This course roster exceeds the supported 200-enrolment submission limit');
   const rosterIds=new Set(roster.map(row=>row.resourceId));
   const rows=await entries.find({assessmentId,courseOfferingId:resource.id},{session}).limit(201).toArray();
   if(rows.length!==roster.length||rows.some(entry=>!rosterIds.has(entry.enrollmentId))){
    throw new BadRequestException('Every active enrolment must have exactly one draft score before submission');
   }
   // Persist success evidence in the same transaction. An audit failure aborts
   // the assessment state transition rather than leaving an unaudited submission.
   await this.audit.append({action:'academic.gradebook.assessment.submitted',resourceType:'grade_assessment',resourceId:assessmentId,outcome:'SUCCESS',requestId},session);
  });
  return {assessmentId,status:'SUBMITTED' as const,submittedAt:now};
 }
 async moderateAssessment(courseOfferingId:string,assessmentId:string,decision:'APPROVE'|'REJECT',rawNote?:unknown,requestId?:string){
  if(decision!=='APPROVE'&&decision!=='REJECT')throw new BadRequestException('Moderation decision must be APPROVE or REJECT');
  const action=decision==='APPROVE'?'academic.gradebook.assessment.moderate.approve':'academic.gradebook.assessment.moderate.reject';
  const resource=await this.authorize(action,courseOfferingId,requestId);
  if(!UUID.test(assessmentId))throw new BadRequestException('A valid assessment identifier is required');
  const note=typeof rawNote==='string'?rawNote.trim():'';
  if(note.length>2000||(decision==='REJECT'&&!note))throw new BadRequestException('A rejection requires a moderation note of at most 2000 characters');
  const assessments=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const now=new Date(),status=decision==='APPROVE'?'APPROVED':'REJECTED';
  await this.database.withTenantTransaction(async session=>{
   const assessment=await assessments.findOne({assessmentId,courseOfferingId:resource.id,status:'SUBMITTED'},{session});
   if(!assessment)throw new NotFoundException('A submitted assessment for this course offering was not found');
   if(!assessment.submittedBy)throw new ServiceUnavailableException('Submitted assessment has no trusted submitter attribution');
   if(assessment.submittedBy===this.tenant.actorId)throw new ForbiddenException('The submitter cannot moderate their own assessment');
   const result=await assessments.updateOne({assessmentId,courseOfferingId:resource.id,status:'SUBMITTED'},
    {$set:{status,moderatedBy:this.tenant.actorId,moderatedAt:now,...(note?{moderationNote:note}:{}),updatedAt:now}},{session});
   if(result.modifiedCount!==1)throw new BadRequestException('Assessment changed concurrently; reload before retrying');
   await this.audit.append({action:decision==='APPROVE'?'academic.gradebook.assessment.approved':'academic.gradebook.assessment.rejected',
    resourceType:'grade_assessment',resourceId:assessmentId,outcome:'SUCCESS',requestId},session);
  });
  return {assessmentId,status,moderatedAt:now};
 }
 async reopenRejectedAssessment(courseOfferingId:string,assessmentId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.assessment.revise',courseOfferingId,requestId);
  if(!UUID.test(assessmentId))throw new BadRequestException('A valid assessment identifier is required');
  const assessments=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  await this.database.withTenantTransaction(async session=>{
   const result=await assessments.updateOne({assessmentId,courseOfferingId:resource.id,status:'REJECTED'},
    {$set:{status:'OPEN',updatedAt:new Date()},$unset:{submittedBy:'',submittedAt:'',moderatedBy:'',moderatedAt:'',moderationNote:''}},{session});
   if(result.modifiedCount!==1)throw new BadRequestException('Only a rejected assessment can be reopened for revision');
   await this.audit.append({action:'academic.gradebook.assessment.reopened',resourceType:'grade_assessment',resourceId:assessmentId,outcome:'SUCCESS',requestId},session);
  });
  return {assessmentId,status:'OPEN' as const};
 }
 async publishAssessment(courseOfferingId:string,assessmentId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.results.publish',courseOfferingId,requestId);
  if(!UUID.test(assessmentId))throw new BadRequestException('A valid assessment identifier is required');
  const assessments=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const now=new Date();
  await this.database.withTenantTransaction(async session=>{
   const approved=await assessments.findOne({assessmentId,courseOfferingId:resource.id,status:'APPROVED'},{session});
   if(!approved||!approved.submittedBy||!approved.moderatedBy||approved.submittedBy===approved.moderatedBy)throw new BadRequestException('Publication requires an independently moderated assessment');
   const result=await assessments.updateOne({assessmentId,courseOfferingId:resource.id,status:'APPROVED'},
    {$set:{status:'PUBLISHED',publishedBy:this.tenant.actorId,publishedAt:now,updatedAt:now}},{session});
   if(result.modifiedCount!==1)throw new BadRequestException('Only an approved assessment can be published');
   await this.audit.append({action:'academic.gradebook.results.published',resourceType:'grade_assessment',resourceId:assessmentId,outcome:'SUCCESS',requestId},session);
  });
  return {assessmentId,status:'PUBLISHED' as const,publishedAt:now};
 }


 async listGradingSchemes(courseOfferingId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.grading-scheme.read',courseOfferingId,requestId);
  const rows=await this.database.tenantCollection<GradingScheme>('tenant_grading_schemes',this.tenant)
   .find({courseOfferingId:resource.id}).sort({version:-1}).limit(100).toArray();
  await this.audit.append({action:'academic.gradebook.grading-schemes.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
  return {items:rows.map(row=>({gradingSchemeId:row.gradingSchemeId,courseOfferingId:row.courseOfferingId,version:row.version,name:row.name,bands:row.bands,status:row.status,createdAt:row.createdAt,updatedAt:row.updatedAt,...(row.activatedAt?{activatedAt:row.activatedAt}:{}),...(row.retiredAt?{retiredAt:row.retiredAt}:{})})),limit:100};
 }
 async createGradingScheme(courseOfferingId:string,input:{name:unknown;bands:unknown},requestId?:string){
  const resource=await this.authorize('academic.gradebook.grading-scheme.create',courseOfferingId,requestId);
  const name=typeof input?.name==='string'?input.name.trim():'';
  if(!name||name.length>120||!Array.isArray(input?.bands)||input.bands.length<2||input.bands.length>20)
   throw new BadRequestException('A grading scheme name and between 2 and 20 grade bands are required');
  const bands:GradeBand[]=[];
  const grades=new Set<string>(),thresholds=new Set<number>();
  for(const raw of input.bands){
   if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new BadRequestException('Every grade band must be an object');
   const item=raw as Record<string,unknown>;
   if(Object.keys(item).some(key=>!['grade','minimumPercentage','gradePoint'].includes(key)))throw new BadRequestException('Grade bands contain unsupported properties');
   const grade=typeof item.grade==='string'?item.grade.trim():'';
   const minimumPercentage=item.minimumPercentage,gradePoint=item.gradePoint;
   if(!grade||grade.length>16||grades.has(grade)||typeof minimumPercentage!=='number'||!Number.isFinite(minimumPercentage)||minimumPercentage<0||minimumPercentage>100||thresholds.has(minimumPercentage)||typeof gradePoint!=='number'||!Number.isFinite(gradePoint)||gradePoint<0||gradePoint>10)
    throw new BadRequestException('Grade bands require unique labels, unique thresholds from 0 to 100 and grade points from 0 to 10');
   grades.add(grade);thresholds.add(minimumPercentage);bands.push({grade,minimumPercentage,gradePoint});
  }
  bands.sort((a,b)=>a.minimumPercentage-b.minimumPercentage);
  if(bands[0].minimumPercentage!==0)throw new BadRequestException('The first grade band must start at 0 percent');
  const collection=this.database.tenantCollection<GradingScheme>('tenant_grading_schemes',this.tenant);
  const latest=await collection.findOne({courseOfferingId:resource.id},{sort:{version:-1}});
  const version=(latest?.version??0)+1;
  const now=new Date(),scheme:GradingScheme={tenantId:this.tenant.tenantId,gradingSchemeId:randomUUID(),courseOfferingId:resource.id,version,name,bands,status:'DRAFT',createdBy:this.tenant.actorId,createdAt:now,updatedAt:now};
  try{await collection.insertOne(scheme);}catch(error){if(error&&typeof error==='object'&&'code'in error&&(error as {code?:unknown}).code===11000)throw new ConflictException('A grading scheme version was created concurrently; reload and retry');throw error;}
  await this.audit.append({action:'academic.gradebook.grading-scheme.created',resourceType:'grading_scheme',resourceId:scheme.gradingSchemeId,outcome:'SUCCESS',requestId});
  return {gradingSchemeId:scheme.gradingSchemeId,courseOfferingId:scheme.courseOfferingId,version:scheme.version,name:scheme.name,bands:scheme.bands,status:scheme.status,createdAt:scheme.createdAt,updatedAt:scheme.updatedAt};
 }
 
 async activateGradingScheme(courseOfferingId:string,gradingSchemeId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.grading-scheme.activate',courseOfferingId,requestId);
  if(!UUID.test(gradingSchemeId))throw new BadRequestException('A valid grading-scheme identifier is required');
  const collection=this.database.tenantCollection<GradingScheme>('tenant_grading_schemes',this.tenant);
  const target=await collection.findOne({gradingSchemeId,courseOfferingId:resource.id,status:'DRAFT'});
  if(!target)throw new NotFoundException('A draft grading scheme for this course offering was not found');
  const now=new Date();
  try{
   await this.database.withTenantTransaction(async session=>{
    await collection.updateOne({courseOfferingId:resource.id,status:'ACTIVE'},
     {$set:{status:'RETIRED',retiredBy:this.tenant.actorId,retiredAt:now,updatedAt:now},$unset:{activatedBy:'',activatedAt:''}},{session});
    const result=await collection.updateOne({gradingSchemeId,courseOfferingId:resource.id,status:'DRAFT'},
     {$set:{status:'ACTIVE',activatedBy:this.tenant.actorId,activatedAt:now,updatedAt:now}},{session});
    if(result.modifiedCount!==1)throw new BadRequestException('Grading scheme changed concurrently; reload before retrying');
   });
  }catch(error){
   if(error instanceof BadRequestException||error instanceof NotFoundException)throw error;
   if(error&&typeof error==='object'&&'code'in error&&(error as {code?:unknown}).code===11000)
    throw new ConflictException('Another grading scheme became active concurrently; reload and retry');
   throw new ServiceUnavailableException('Grading scheme activation transaction failed; no change was committed');
  }
  await this.audit.append({action:'academic.gradebook.grading-scheme.activated',resourceType:'grading_scheme',resourceId:gradingSchemeId,outcome:'SUCCESS',requestId});
  return {gradingSchemeId,courseOfferingId:resource.id,status:'ACTIVE' as const,activatedAt:now};
 }
 async retireGradingScheme(courseOfferingId:string,gradingSchemeId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.grading-scheme.retire',courseOfferingId,requestId);
  if(!UUID.test(gradingSchemeId))throw new BadRequestException('A valid grading-scheme identifier is required');
  const now=new Date();
  const result=await this.database.tenantCollection<GradingScheme>('tenant_grading_schemes',this.tenant)
   .updateOne({gradingSchemeId,courseOfferingId:resource.id,status:'ACTIVE'},
    {$set:{status:'RETIRED',retiredBy:this.tenant.actorId,retiredAt:now,updatedAt:now}});
  if(result.modifiedCount!==1)throw new BadRequestException('Only an active grading scheme can be retired');
  await this.audit.append({action:'academic.gradebook.grading-scheme.retired',resourceType:'grading_scheme',resourceId:gradingSchemeId,outcome:'SUCCESS',requestId});
  return {gradingSchemeId,courseOfferingId:resource.id,status:'RETIRED' as const,retiredAt:now};
 }
 async calculateCourseResults(courseOfferingId:string,requestId?:string,captureStudentIdentity=false){
  const resource=await this.authorize('academic.gradebook.course-results.read',courseOfferingId,requestId);
  const assessments=await this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant)
    .find({courseOfferingId:resource.id,status:'PUBLISHED'}).sort({updatedAt:1}).limit(201).toArray();
  if(assessments.length===0)throw new BadRequestException('Course results require at least one published assessment');
  if(assessments.length>200)throw new BadRequestException('The course exceeds the supported 200-assessment result limit');
  const totalWeight=assessments.reduce((sum,item)=>sum+item.weightPercentage,0);
  if(Math.abs(totalWeight-100)>0.000001)throw new BadRequestException('Published assessment weights must total exactly 100 percent before course results can be calculated');
  const roster=await this.database.listTenantInstitutionalResources('enrollment',resource.id,this.tenant,201);
  if(roster.length===0)throw new BadRequestException('Course results require active enrolments');
  if(roster.length>200)throw new BadRequestException('The course roster exceeds the supported 200-enrolment result limit');
  const enrollmentIds=roster.map(row=>row.resourceId);
  const resultByEnrollment=new Map(enrollmentIds.map(id=>[id,0]));
  const entryCollection=this.database.tenantCollection<GradeEntry>('tenant_grade_entries',this.tenant);
  for(const assessment of assessments){
   if(!Number.isFinite(assessment.maxScore)||assessment.maxScore<=0||!Number.isFinite(assessment.weightPercentage)||assessment.weightPercentage<0)
    throw new ServiceUnavailableException('A published assessment contains invalid grading configuration');
   const entries=await entryCollection.find({assessmentId:assessment.assessmentId,courseOfferingId:resource.id}).limit(201).toArray();
   if(entries.length!==enrollmentIds.length||entries.some(entry=>!resultByEnrollment.has(entry.enrollmentId))||
      new Set(entries.map(entry=>entry.enrollmentId)).size!==enrollmentIds.length)
    throw new ServiceUnavailableException('Published assessment score coverage no longer matches the active course roster');
   for(const entry of entries){
    if(!Number.isFinite(entry.score)||entry.score<0||entry.score>assessment.maxScore)
     throw new ServiceUnavailableException('A published score is outside its assessment bounds');
    resultByEnrollment.set(entry.enrollmentId,(resultByEnrollment.get(entry.enrollmentId)??0)+(entry.score/assessment.maxScore)*assessment.weightPercentage);
   }
  }
  const activeScheme=await this.database.tenantCollection<GradingScheme>('tenant_grading_schemes',this.tenant)
   .findOne({courseOfferingId:resource.id,status:'ACTIVE'});
  if(activeScheme&&(!Array.isArray(activeScheme.bands)||activeScheme.bands.length<2||activeScheme.bands.length>20||
    activeScheme.bands[0]?.minimumPercentage!==0||
    activeScheme.bands.some((band,index)=>!band.grade.trim()||!Number.isFinite(band.minimumPercentage)||band.minimumPercentage<0||band.minimumPercentage>100||
      !Number.isFinite(band.gradePoint)||band.gradePoint<0||band.gradePoint>10||
      (index>0&&band.minimumPercentage<=activeScheme.bands[index-1].minimumPercentage))))
   throw new ServiceUnavailableException('The active institutional grading scheme is invalid');
  const trustedStudentIds=new Map<string,string>();
  if(captureStudentIdentity)await Promise.all(roster.map(async enrollment=>{
   const linkedId=enrollment.attributes.studentResourceId;
   if(typeof linkedId!=='string'||!UUID.test(linkedId))return;
   const student=await this.database.findTenantInstitutionalResource(linkedId,this.tenant);
   if(student&&student.resourceType==='student'&&student.status==='ACTIVE'&&student.resourceId===linkedId)trustedStudentIds.set(enrollment.resourceId,linkedId);
  }));
  const items=enrollmentIds.sort().map(enrollmentId=>{
   const weightedPercentage=Math.round((resultByEnrollment.get(enrollmentId)??0)*100)/100;
   const band=activeScheme?.bands.reduce<GradeBand|undefined>((selected,candidate)=>candidate.minimumPercentage<=weightedPercentage?candidate:selected,undefined);
   const studentResourceId=trustedStudentIds.get(enrollmentId);
   return {enrollmentId,weightedPercentage,...(band?{grade:band.grade,gradePoint:band.gradePoint}:{}),...(studentResourceId?{studentResourceId}:{})};
  });
  await this.audit.append({action:'academic.gradebook.course-results.calculated',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
  return {courseOfferingId:resource.id,assessmentCount:assessments.length,assessmentIds:assessments.map(item=>item.assessmentId).sort(),
   gradingScheme:activeScheme?{gradingSchemeId:activeScheme.gradingSchemeId,version:activeScheme.version,name:activeScheme.name,bands:activeScheme.bands}:null,
   items,limit:200};
 }

 async createCourseResultsSnapshot(courseOfferingId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.course-results.snapshot.create',courseOfferingId,requestId);
  const calculated=await this.calculateCourseResults(courseOfferingId,requestId,true);
  const snapshotId=randomUUID(),createdAt=new Date();
  const source={tenantId:this.tenant.tenantId,snapshotId,courseOfferingId:resource.id,assessmentIds:calculated.assessmentIds,
   assessmentCount:calculated.assessmentCount,gradingScheme:calculated.gradingScheme,items:calculated.items,
   createdBy:this.tenant.actorId,createdAt};
  const sourceHash=createHash('sha256').update(JSON.stringify(source)).digest('hex');
  const snapshot:AcademicResultSnapshot={...source,sourceHash};
  await this.database.tenantCollection<AcademicResultSnapshot>('tenant_course_result_snapshots',this.tenant).insertOne(snapshot);
  await this.audit.append({action:'academic.gradebook.course-results.snapshot.created',resourceType:'course_result_snapshot',resourceId:snapshotId,outcome:'SUCCESS',requestId});
  return this.publicSnapshot(snapshot);
 }
 async createStudentIdentityLink(studentResourceId:string,input:{actorId:unknown;membershipId:unknown},requestId?:string){
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(key=>!['actorId','membershipId'].includes(key)))
   throw new BadRequestException('Student identity-link requests contain unsupported properties');
  const actorId=typeof input.actorId==='string'?input.actorId.trim():'';
  const membershipId=typeof input.membershipId==='string'?input.membershipId.trim():'';
  if(!actorId||actorId.length>256||!membershipId||membershipId.length>128)
   throw new BadRequestException('A target actor and active tenant membership are required');
  const student=await this.authorizeStudent('academic.records.student-identity.link',studentResourceId,requestId);
  const memberships=await this.database.findTenantMembershipCandidates(actorId,this.tenant.tenantId);
  const targetMembership=memberships.length===1?memberships[0]:undefined;
  const now=Date.now();
  if(!targetMembership||targetMembership.tenantId!==this.tenant.tenantId||targetMembership.actorId!==actorId||
   targetMembership.membershipId!==membershipId||targetMembership.status!=='ACTIVE'||
   !Array.isArray(targetMembership.roleIds)||!targetMembership.roleIds.includes('student')||
   (targetMembership.validFrom!==undefined&&(!(targetMembership.validFrom instanceof Date)||!Number.isFinite(targetMembership.validFrom.getTime())||targetMembership.validFrom.getTime()>now))||
   (targetMembership.validUntil!==undefined&&(!(targetMembership.validUntil instanceof Date)||!Number.isFinite(targetMembership.validUntil.getTime())||targetMembership.validUntil.getTime()<=now)))
   throw new NotFoundException('The target active tenant membership was not found');
  const links=this.database.tenantCollection<StudentIdentityLink>('tenant_student_identity_links',this.tenant);
  const link:StudentIdentityLink={tenantId:this.tenant.tenantId,actorId,membershipId,studentResourceId:student.id,
   status:'ACTIVE',linkedAt:new Date(),linkedBy:this.tenant.actorId};
  try{
   await links.insertOne(link);
  }catch(error){
   if(error&&typeof error==='object'&&'code'in error&&(error as {code?:unknown}).code===11000)
    throw new ConflictException('The account or student already has an active student identity link');
   throw error;
  }
  try{
   await this.audit.append({action:'academic.records.student-identity.linked',resourceType:'student',resourceId:student.id,outcome:'SUCCESS',requestId});
  }catch{
   try{await links.deleteOne({actorId,membershipId,studentResourceId:student.id,status:'ACTIVE'});}
   catch{throw new ServiceUnavailableException('Student identity linking and its audit evidence could not be completed or safely rolled back');}
   throw new ServiceUnavailableException('Student identity link was rolled back because audit evidence could not be persisted');
  }
  return {studentResourceId:student.id,actorId,membershipId,status:'ACTIVE' as const,linkedAt:link.linkedAt};
 }
 async revokeStudentIdentityLink(studentResourceId:string,input:{actorId:unknown;membershipId:unknown;reason:unknown},requestId?:string){
  if(!input||typeof input!=='object'||Array.isArray(input)||
   Object.keys(input).some(key=>!['actorId','membershipId','reason'].includes(key)))
   throw new BadRequestException('Student identity revocation requests contain unsupported properties');
  const actorId=typeof input.actorId==='string'?input.actorId.trim():'';
  const membershipId=typeof input.membershipId==='string'?input.membershipId.trim():'';
  const reason=typeof input.reason==='string'?input.reason.trim():'';
  if(!actorId||actorId.length>256||!membershipId||membershipId.length>128||!reason||reason.length>500)
   throw new BadRequestException('A target actor, membership and bounded revocation reason are required');
  const student=await this.authorizeStudent('academic.records.student-identity.revoke',studentResourceId,requestId);
  const links=this.database.tenantCollection<StudentIdentityLink>('tenant_student_identity_links',this.tenant);
  const revokedAt=new Date();
  const result=await links.updateOne(
   {actorId,membershipId,studentResourceId:student.id,status:'ACTIVE'},
   {$set:{status:'REVOKED',revokedAt,revokedBy:this.tenant.actorId,revocationReason:reason}},
  );
  if(result.modifiedCount!==1)throw new NotFoundException('The active student identity link was not found');
  try{
   await this.audit.append({action:'academic.records.student-identity.revoked',resourceType:'student',resourceId:student.id,outcome:'SUCCESS',requestId});
  }catch{
   try{
    const rollback=await links.updateOne(
     {actorId,membershipId,studentResourceId:student.id,status:'REVOKED',revokedAt,revokedBy:this.tenant.actorId},
     {$set:{status:'ACTIVE'},$unset:{revokedAt:'',revokedBy:'',revocationReason:''}},
    );
    if(rollback.modifiedCount!==1)throw new Error('Identity-link revocation rollback did not match exactly one record');
   }catch{
    throw new ServiceUnavailableException('Student identity revocation and its audit evidence could not be completed or safely rolled back');
   }
   throw new ServiceUnavailableException('Student identity revocation was rolled back because audit evidence could not be persisted');
  }
  return {studentResourceId:student.id,actorId,membershipId,status:'REVOKED' as const,revokedAt,revokedBy:this.tenant.actorId};
 }
 async listMyStudentReleasedResultHistory(requestId?:string,cursor?:unknown){
  if(!this.tenant.isEstablished||!this.tenant.roleIds.includes('student'))throw new ForbiddenException('An active student tenant membership is required');
  const links=await this.database.tenantCollection<StudentIdentityLink>('tenant_student_identity_links',this.tenant)
   .find({actorId:this.tenant.actorId,membershipId:this.tenant.membershipId,status:'ACTIVE'}).limit(2).toArray();
  if(links.length===0)throw new NotFoundException('No active student identity is linked to this tenant membership');
  if(links.length!==1||links[0].tenantId!==this.tenant.tenantId||
   links[0].actorId!==this.tenant.actorId||links[0].membershipId!==this.tenant.membershipId||
   links[0].status!=='ACTIVE'||!UUID.test(links[0].studentResourceId)||!(links[0].linkedAt instanceof Date)||
   !Number.isFinite(links[0].linkedAt.getTime())||!links[0].linkedBy)
   throw new ServiceUnavailableException('The active student identity link is ambiguous or invalid');
  const student=await this.authorizeStudent('academic.records.student-released-results.self.read',links[0].studentResourceId,requestId);
  return this.readStudentReleasedResultHistory(student.id,requestId,cursor);
 }
 async listStudentResultHistory(studentResourceId:string,requestId?:string,cursor?:unknown){
  const student=await this.authorizeStudent('academic.records.student-result-history.read',studentResourceId,requestId);
  const snapshots=this.database.tenantCollection<AcademicResultSnapshot>('tenant_course_result_snapshots',this.tenant);
  let query:Filter<AcademicResultSnapshot>={'items.studentResourceId':student.id};
  if(cursor!==undefined){
   if(typeof cursor!=='string'||!UUID.test(cursor))throw new BadRequestException('A valid academic-history continuation cursor is required');
   const anchor=await snapshots.findOne({snapshotId:cursor,'items.studentResourceId':student.id});
   if(!anchor)throw new BadRequestException('The academic-history continuation cursor is invalid or expired');
   this.verifySnapshotIntegrity(anchor);
   query={...query,$or:[{createdAt:{$lt:anchor.createdAt}},{createdAt:anchor.createdAt,snapshotId:{$lt:cursor}}]};
  }
  const rows=await snapshots.find(query).sort({createdAt:-1,snapshotId:-1}).limit(101).toArray();
  const page=rows.slice(0,100);
  const items=page.map(row=>{
   this.verifySnapshotIntegrity(row);
   const results=row.items.filter(item=>item.studentResourceId===student.id)
    .map(item=>{const safe={...item};delete safe.studentResourceId;return safe;});
   if(results.length===0)throw new ServiceUnavailableException('A matched academic history snapshot has no matching student result');
   return {snapshotId:row.snapshotId,courseOfferingId:row.courseOfferingId,assessmentIds:row.assessmentIds,
    assessmentCount:row.assessmentCount,gradingScheme:row.gradingScheme,items:results,
    createdAt:row.createdAt,sourceHash:row.sourceHash};
  });
  const hasMore=rows.length>100;
  await this.audit.append({action:'academic.records.student-result-history.read',resourceType:'student',resourceId:student.id,outcome:'SUCCESS',requestId});
  return {items,limit:100,hasMore,nextCursor:hasMore?page[page.length-1].snapshotId:null};
 }
 async listStudentReleasedResultHistory(studentResourceId:string,requestId?:string,cursor?:unknown){
  const student=await this.authorizeStudent('academic.records.student-released-results.read',studentResourceId,requestId);
  return this.readStudentReleasedResultHistory(student.id,requestId,cursor);
 }
 private async readStudentReleasedResultHistory(studentResourceId:string,requestId?:string,cursor?:unknown){
  const snapshots=this.database.tenantCollection<AcademicResultSnapshot>('tenant_course_result_snapshots',this.tenant);
  let query:Filter<AcademicResultSnapshot>={'items.studentResourceId':studentResourceId};
  if(cursor!==undefined){
   if(typeof cursor!=='string'||!UUID.test(cursor))throw new BadRequestException('A valid released academic-history continuation cursor is required');
   const anchor=await snapshots.findOne({snapshotId:cursor,'items.studentResourceId':studentResourceId});
   if(!anchor)throw new BadRequestException('The released academic-history continuation cursor is invalid or expired');
   this.verifySnapshotIntegrity(anchor);
   query={...query,$or:[{createdAt:{$lt:anchor.createdAt}},{createdAt:anchor.createdAt,snapshotId:{$lt:cursor}}]};
  }
  const rows=await snapshots.find(query).sort({createdAt:-1,snapshotId:-1}).limit(101).toArray();
  const page=rows.slice(0,100);
  const states=this.database.tenantCollection<CourseResultReleaseState>('tenant_course_result_release_state',this.tenant);
  const events=this.database.tenantCollection<CourseResultReleaseEvent>('tenant_course_result_release_events',this.tenant);
  const statePromises=new Map<string,Promise<CourseResultReleaseState|null>>();
  const eventPromises=new Map<string,Promise<CourseResultReleaseEvent|null>>();
  const items=await Promise.all(page.map(async row=>{
   this.verifySnapshotIntegrity(row);
   let statePromise=statePromises.get(row.courseOfferingId);
   if(!statePromise){
    statePromise=states.findOne({courseOfferingId:row.courseOfferingId});
    statePromises.set(row.courseOfferingId,statePromise);
   }
   const state=await statePromise;
   if(!state)return null;
   if(state.tenantId!==this.tenant.tenantId||state.courseOfferingId!==row.courseOfferingId||
      !Number.isSafeInteger(state.version)||state.version<1||!UUID.test(state.latestEventId)||!UUID.test(state.snapshotId)||
      !/^[a-f0-9]{64}$/.test(state.sourceHash))
    throw new ServiceUnavailableException('A student result-release state failed tenant or provenance validation');
   if(state.status==='REVOKED')return null;
   if(state.status!=='RELEASED')throw new ServiceUnavailableException('A student result-release state has an unsupported status');
   let eventPromise=eventPromises.get(state.latestEventId);
   if(!eventPromise){
    eventPromise=events.findOne({releaseEventId:state.latestEventId,courseOfferingId:row.courseOfferingId});
    eventPromises.set(state.latestEventId,eventPromise);
   }
   const event=await eventPromise;
   if(!event||event.tenantId!==this.tenant.tenantId||event.courseOfferingId!==row.courseOfferingId||
      event.snapshotId!==state.snapshotId||event.sourceHash!==state.sourceHash||
      !['RELEASE','SUPERSEDE'].includes(event.eventType)||!verifyCourseResultReleaseIntegrity(event))
    throw new ServiceUnavailableException('A student result release failed its decision-evidence integrity check');
   if(state.snapshotId!==row.snapshotId||state.sourceHash!==row.sourceHash){
    const currentSnapshot=await snapshots.findOne({snapshotId:state.snapshotId,courseOfferingId:row.courseOfferingId});
    if(!currentSnapshot||currentSnapshot.sourceHash!==state.sourceHash)
     throw new ServiceUnavailableException('The effective student result release references missing or mismatched snapshot evidence');
    this.verifySnapshotIntegrity(currentSnapshot);
    return null;
   }
   const results=row.items.filter(item=>item.studentResourceId===studentResourceId)
    .map(item=>{const safe={...item};delete safe.studentResourceId;return safe;});
   if(results.length===0)throw new ServiceUnavailableException('A released academic-history snapshot has no matching student result');
   return {snapshotId:row.snapshotId,courseOfferingId:row.courseOfferingId,assessmentIds:row.assessmentIds,
    assessmentCount:row.assessmentCount,gradingScheme:row.gradingScheme,items:results,
    createdAt:row.createdAt,sourceHash:row.sourceHash,release:{releaseEventId:event.releaseEventId,
     releaseVersion:state.version,releasedAt:event.occurredAt}};
  }));
  const hasMore=rows.length>100;
  await this.audit.append({action:'academic.records.student-released-results.read',resourceType:'student',resourceId:studentResourceId,outcome:'SUCCESS',requestId});
  return {items:items.filter(item=>item!==null),limit:100,hasMore,
   nextCursor:hasMore?page[page.length-1].snapshotId:null};
 }
 async listCourseResultsSnapshots(courseOfferingId:string,requestId?:string,cursor?:unknown){
  const resource=await this.authorize('academic.gradebook.course-results.snapshot.read',courseOfferingId,requestId);
  const snapshots=this.database.tenantCollection<AcademicResultSnapshot>('tenant_course_result_snapshots',this.tenant);
  let query:Filter<AcademicResultSnapshot>={courseOfferingId:resource.id};
  if(cursor!==undefined){
   if(typeof cursor!=='string'||!UUID.test(cursor))throw new BadRequestException('A valid course-result snapshot continuation cursor is required');
   const anchor=await snapshots.findOne({snapshotId:cursor,courseOfferingId:resource.id});
   if(!anchor)throw new BadRequestException('The course-result snapshot continuation cursor is invalid or expired');
   this.verifySnapshotIntegrity(anchor);
   query={...query,$or:[{createdAt:{$lt:anchor.createdAt}},{createdAt:anchor.createdAt,snapshotId:{$lt:cursor}}]};
  }
  const rows=await snapshots.find(query).sort({createdAt:-1,snapshotId:-1}).limit(51).toArray();
  const page=rows.slice(0,50);
  for(const row of page)this.verifySnapshotIntegrity(row);
  const hasMore=rows.length>50;
  await this.audit.append({action:'academic.gradebook.course-results.snapshots.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
  return {items:page.map(row=>this.publicSnapshot(row)),limit:50,hasMore,nextCursor:hasMore?page[page.length-1].snapshotId:null};
 }
 private verifySnapshotIntegrity(row:AcademicResultSnapshot){
  const source={tenantId:row.tenantId,snapshotId:row.snapshotId,courseOfferingId:row.courseOfferingId,assessmentIds:row.assessmentIds,
   assessmentCount:row.assessmentCount,gradingScheme:row.gradingScheme,items:row.items,createdBy:row.createdBy,createdAt:row.createdAt};
  const expected=createHash('sha256').update(JSON.stringify(source)).digest('hex');
  if(expected!==row.sourceHash)throw new ServiceUnavailableException('An academic result snapshot failed its integrity check');
 }
 private publicSnapshot(snapshot:AcademicResultSnapshot){return {...snapshot,items:snapshot.items.map(item=>{const safe={...item};delete safe.studentResourceId;return safe;})};}
 async transitionCourseResultRelease(courseOfferingId:string,snapshotId:string,input:{decision:unknown;reason:unknown;idempotencyKey:unknown},requestId?:string){
  if(!input||typeof input!=='object'||Array.isArray(input)||
   Object.keys(input).some(key=>!['decision','reason','idempotencyKey'].includes(key)))
   throw new BadRequestException('Release decisions contain unsupported properties');
  const decision=input.decision;
  if(!['RELEASE','SUPERSEDE','REVOKE'].includes(decision as string))throw new BadRequestException('A RELEASE, SUPERSEDE or REVOKE decision is required');
  if(!UUID.test(snapshotId)||typeof input?.idempotencyKey!=='string'||!UUID.test(input.idempotencyKey))
   throw new BadRequestException('Valid snapshot and idempotency identifiers are required');
  const reason=typeof input.reason==='string'?input.reason.trim():'';
  if(reason.length<5||reason.length>2000)throw new BadRequestException('A decision reason between 5 and 2000 characters is required');
  const eventType=decision as 'RELEASE'|'SUPERSEDE'|'REVOKE';
  const action=eventType==='RELEASE'?'academic.gradebook.course-results.release':
   eventType==='SUPERSEDE'?'academic.gradebook.course-results.supersede':'academic.gradebook.course-results.revoke';
  const resource=await this.authorize(action,courseOfferingId,requestId);
  const snapshots=this.database.tenantCollection<AcademicResultSnapshot>('tenant_course_result_snapshots',this.tenant);
  const snapshot=await snapshots.findOne({snapshotId,courseOfferingId:resource.id});
  if(!snapshot)throw new NotFoundException('Course result snapshot not found');
  this.verifySnapshotIntegrity(snapshot);
  if(snapshot.createdBy===this.tenant.actorId){
   await this.audit.append({action:'academic.gradebook.course-results.release.self-approval.denied',resourceType:'course_result_snapshot',resourceId:snapshotId,outcome:'DENIED',requestId});
   throw new ForbiddenException('The snapshot creator cannot approve its institutional release or release lifecycle transition');
  }
  let event:CourseResultReleaseEvent|null;
  try{
   event=await this.database.transitionCourseResultReleaseWithAudit({
    tenantContext:this.tenant,eventType,courseOfferingId:resource.id,snapshotId:snapshot.snapshotId,
    sourceHash:snapshot.sourceHash,idempotencyKey:input.idempotencyKey,reason,requestId,occurredAt:new Date(),
   });
  }catch(error){
   const idempotencyConflict=error instanceof Error&&error.message.includes('IDEMPOTENCY_CONFLICT');
   const duplicate=!!(error&&typeof error==='object'&&'code'in error&&(error as {code?:unknown}).code===11000);
   try{await this.audit.append({action:'academic.gradebook.course-results.release.transition.failed',resourceType:'course_result_snapshot',resourceId:snapshotId,outcome:idempotencyConflict||duplicate?'DENIED':'FAILURE',requestId});}
   catch{throw new ServiceUnavailableException('The release transition failed and its audit outcome could not be persisted');}
   if(idempotencyConflict)throw new ConflictException('This idempotency key was already used for a different release decision');
   if(duplicate)throw new ConflictException('A competing course-result release transition was committed; reload the release history');
   throw new ServiceUnavailableException('The release decision and its audit evidence could not be committed; no release transition was committed');
  }
  if(!event){
   await this.audit.append({action:'academic.gradebook.course-results.release.transition.conflict',resourceType:'course_result_snapshot',resourceId:snapshotId,outcome:'DENIED',requestId});
   throw new ConflictException('The requested release transition is not valid for the current course-result release state');
  }
  if(!verifyCourseResultReleaseIntegrity(event))throw new ServiceUnavailableException('The committed course-result release event failed its integrity check');
  return {releaseEventId:event.releaseEventId,courseOfferingId:event.courseOfferingId,snapshotId:event.snapshotId,
   sourceHash:event.sourceHash,eventType:event.eventType,...(event.previousReleaseEventId?{previousReleaseEventId:event.previousReleaseEventId}:{}),
   idempotencyKey:event.idempotencyKey,actorId:event.actorId,membershipId:event.membershipId,reason:event.reason,
   occurredAt:event.occurredAt,integrityHash:event.integrityHash};
 }

 async getReleasedCourseResults(courseOfferingId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.course-results.released.read',courseOfferingId,requestId);
  const states=this.database.tenantCollection<CourseResultReleaseState>('tenant_course_result_release_state',this.tenant);
  const state=await states.findOne({courseOfferingId:resource.id});
  if(!state){
   await this.audit.append({action:'academic.gradebook.course-results.released.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
   return {status:'NOT_RELEASED',courseOfferingId:resource.id,releaseEventId:null,snapshot:null};
  }
  const releaseEvents=this.database.tenantCollection<CourseResultReleaseEvent>('tenant_course_result_release_events',this.tenant);
  const event=await releaseEvents.findOne({releaseEventId:state.latestEventId,courseOfferingId:resource.id});
  if(!event||event.releaseEventId!==state.latestEventId||event.tenantId!==this.tenant.tenantId||event.courseOfferingId!==resource.id||
   event.snapshotId!==state.snapshotId||event.sourceHash!==state.sourceHash||!verifyCourseResultReleaseIntegrity(event))
   throw new ServiceUnavailableException('The course-result release state references invalid or unverifiable decision evidence');
  if(state.status==='REVOKED'){
   if(event.eventType!=='REVOKE')throw new ServiceUnavailableException('The revoked course-result state does not reference a revocation event');
   await this.audit.append({action:'academic.gradebook.course-results.released.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
   return {status:'REVOKED',courseOfferingId:resource.id,releaseEventId:state.latestEventId,snapshot:null};
  }
  const snapshots=this.database.tenantCollection<AcademicResultSnapshot>('tenant_course_result_snapshots',this.tenant);
  const snapshot=await snapshots.findOne({snapshotId:state.snapshotId,courseOfferingId:resource.id});
  if(!snapshot||!event)throw new ServiceUnavailableException('The effective course-result release references missing source evidence');
  this.verifySnapshotIntegrity(snapshot);
  if(snapshot.sourceHash!==state.sourceHash||event.snapshotId!==snapshot.snapshotId||event.sourceHash!==snapshot.sourceHash||
   event.tenantId!==this.tenant.tenantId||event.courseOfferingId!==resource.id||
   !['RELEASE','SUPERSEDE'].includes(event.eventType)||!verifyCourseResultReleaseIntegrity(event))
   throw new ServiceUnavailableException('The effective course-result release failed its provenance or integrity check');
  await this.audit.append({action:'academic.gradebook.course-results.released.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
  return {status:'RELEASED',courseOfferingId:resource.id,releaseEventId:event.releaseEventId,
   releaseVersion:state.version,releasedAt:event.occurredAt,releasedBy:event.actorId,
   snapshot:this.publicSnapshot(snapshot)};
 }

 async listCourseResultReleaseHistory(courseOfferingId:string,requestId?:string,rawCursor?:unknown){
  const resource=await this.authorize('academic.gradebook.course-results.released.read',courseOfferingId,requestId);
  const collection=this.database.tenantCollection<CourseResultReleaseEvent>('tenant_course_result_release_events',this.tenant);
  const filter:Filter<CourseResultReleaseEvent>={courseOfferingId:resource.id};
  let anchor:CourseResultReleaseEvent|undefined;
  if(rawCursor!==undefined){
   if(typeof rawCursor!=='string'||!UUID.test(rawCursor))
    throw new BadRequestException('A valid course-result release-history cursor is required');
   const found=await collection.findOne({releaseEventId:rawCursor,courseOfferingId:resource.id});
   if(!found)throw new BadRequestException('The course-result release-history cursor is invalid or expired');
   if(found.tenantId!==this.tenant.tenantId||found.courseOfferingId!==resource.id||
    found.schemaVersion!==1||!verifyCourseResultReleaseIntegrity(found))
    throw new ServiceUnavailableException('The course-result release-history cursor anchor failed provenance or integrity verification');
   anchor=found;
   filter.$or=[
    {occurredAt:{$lt:anchor.occurredAt}},
    {occurredAt:anchor.occurredAt,releaseEventId:{$lt:anchor.releaseEventId}},
   ];
  }
  const events=await collection.find(filter).sort({occurredAt:-1,releaseEventId:-1}).limit(51).toArray();
  for(const event of events)if(event.tenantId!==this.tenant.tenantId||event.courseOfferingId!==resource.id||
   event.schemaVersion!==1||!verifyCourseResultReleaseIntegrity(event))
   throw new ServiceUnavailableException('Course-result release history contains an event that failed provenance or integrity verification');
  if(anchor&&anchor.previousReleaseEventId!==events[0]?.releaseEventId)
   throw new ServiceUnavailableException('Course-result release history does not continue the cursor anchor event chain');
  for(let index=0;index<events.length-1;index++){
   if(events[index].previousReleaseEventId!==events[index+1].releaseEventId)
    throw new ServiceUnavailableException('Course-result release history contains a broken or reordered event chain');
  }
  if(events.length<=50&&events[events.length-1]?.previousReleaseEventId)
   throw new ServiceUnavailableException('Course-result release history ends before its linked predecessor event');
  const hasMore=events.length>50;
  const page=events.slice(0,50);
  await this.audit.append({action:'academic.gradebook.course-results.release-history.read',resourceType:'course_offering',resourceId:resource.id,outcome:'SUCCESS',requestId});
  return {items:page.map(event=>({releaseEventId:event.releaseEventId,courseOfferingId:event.courseOfferingId,
   snapshotId:event.snapshotId,sourceHash:event.sourceHash,eventType:event.eventType,
   ...(event.previousReleaseEventId?{previousReleaseEventId:event.previousReleaseEventId}:{}),
   actorId:event.actorId,membershipId:event.membershipId,reason:event.reason,occurredAt:event.occurredAt,
   integrityHash:event.integrityHash})),limit:50,hasMore,nextCursor:hasMore?page[page.length-1].releaseEventId:null};
 }

 async listEntries(courseOfferingId:string,assessmentId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.results.read',courseOfferingId,requestId);
  if(!UUID.test(assessmentId))throw new BadRequestException('A valid assessment identifier is required');
  const assessment=await this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant)
    .findOne({assessmentId,courseOfferingId:resource.id});
  if(!assessment)throw new NotFoundException('Assessment not found');
  const rows=await this.database.tenantCollection<GradeEntry>('tenant_grade_entries',this.tenant)
    .find({assessmentId,courseOfferingId:resource.id}).sort({enrollmentId:1}).limit(200).toArray();
  await this.audit.append({action:'academic.gradebook.results.read',resourceType:'grade_assessment',resourceId:assessmentId,outcome:'SUCCESS',requestId});
  return {assessment:{assessmentId,status:assessment.status},items:rows.map(row=>({enrollmentId:row.enrollmentId,score:row.score,updatedAt:row.updatedAt})),limit:200};
 }
 async listScoreHistory(courseOfferingId:string,assessmentId:string,enrollmentId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.score.history.read',courseOfferingId,requestId);
  if(!UUID.test(assessmentId)||!UUID.test(enrollmentId))throw new BadRequestException('Valid assessment and enrolment identifiers are required');
  const assessments=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const history=this.database.tenantCollection<GradeScoreHistory>('tenant_grade_score_history',this.tenant);
  return this.database.withTenantTransaction(async session=>{
   const enrollment=await this.database.findTenantInstitutionalResource(enrollmentId,this.tenant,session);
   if(!enrollment||enrollment.resourceType!=='enrollment'||enrollment.status!=='ACTIVE'||
     enrollment.attributes.parentResourceId!==resource.id)throw new NotFoundException('An active enrolment in this course offering was not found');
   const assessment=await assessments.findOne({assessmentId,courseOfferingId:resource.id},{session});
   if(!assessment)throw new NotFoundException('Assessment not found');
   const rows=await history.find({assessmentId,courseOfferingId:resource.id,enrollmentId},{session})
    .sort({revision:-1}).limit(100).toArray();
   await this.audit.append({action:'academic.gradebook.score.history.read',resourceType:'grade_entry',resourceId:enrollmentId,outcome:'SUCCESS',requestId},session);
   return {items:rows.reverse().map(row=>({
    historyId:row.historyId,assessmentId:row.assessmentId,courseOfferingId:row.courseOfferingId,
    enrollmentId:row.enrollmentId,revision:row.revision,previousScore:row.previousScore,
    score:row.score,actorId:row.actorId,occurredAt:row.occurredAt,
   })),limit:100};
  });
 }
 async recordDraftScore(courseOfferingId:string,assessmentId:string,enrollmentId:string,rawScore:unknown,requestId?:string){
  const resource=await this.authorize('academic.gradebook.score.write',courseOfferingId,requestId);
  if(!UUID.test(assessmentId)||!UUID.test(enrollmentId)||typeof rawScore!=='number'||!Number.isFinite(rawScore)||rawScore<0)throw new BadRequestException('Valid assessment and enrolment identifiers and a non-negative numeric score are required');
  const assessments=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const entries=this.database.tenantCollection<GradeEntry>('tenant_grade_entries',this.tenant);
  const history=this.database.tenantCollection<GradeScoreHistory>('tenant_grade_score_history',this.tenant);
  const now=new Date();
  await this.database.withTenantTransaction(async session=>{
   // Read eligibility from the same transaction snapshot as the score and audit.
   // Lifecycle writers still need a shared serialization protocol to close races.
   const enrollment=await this.database.findTenantInstitutionalResource(enrollmentId,this.tenant,session);
   if(!enrollment||enrollment.resourceType!=='enrollment'||enrollment.attributes.parentResourceId!==resource.id)throw new NotFoundException('An active enrolment in this course offering was not found');
   const assessment=await assessments.findOne({assessmentId,courseOfferingId:resource.id,status:'OPEN'},{session});
   if(!assessment)throw new NotFoundException('An open assessment for this course offering was not found');
   if(rawScore>assessment.maxScore)throw new BadRequestException('Score cannot exceed the assessment maximum');
   if(!(assessment.updatedAt instanceof Date)||!Number.isFinite(assessment.updatedAt.getTime()))
    throw new ServiceUnavailableException('The assessment update timestamp is invalid');
   // Touch the parent assessment in the same transaction as the score write.
   // Submission changes its status in its own transaction; the shared write
   // creates a serialization point between submission and all score mutations.
   const lock=await assessments.updateOne({assessmentId,courseOfferingId:resource.id,status:'OPEN'},
    {$set:{updatedAt:new Date(Math.max(now.getTime(),assessment.updatedAt.getTime()+1))}},{session});
   if(lock.matchedCount!==1)throw new NotFoundException('An open assessment for this course offering was not found');
   const entryFilter={assessmentId,enrollmentId,courseOfferingId:resource.id};
   const existing=await entries.findOne(entryFilter,{session});
   const latest=await history.find(entryFilter,{session}).sort({revision:-1}).limit(1).toArray();
   const revision=(latest[0]?.revision??0)+1;
   await entries.updateOne(entryFilter,
    {$set:{score:rawScore,updatedBy:this.tenant.actorId,updatedAt:now},
     $setOnInsert:{entryId:randomUUID(),assessmentId,courseOfferingId:resource.id,enrollmentId,status:'DRAFT',createdAt:now}},
    {upsert:true,session});
   await history.insertOne({
    tenantId:this.tenant.tenantId,historyId:randomUUID(),assessmentId,courseOfferingId:resource.id,enrollmentId,revision,
    previousScore:existing?.score??null,score:rawScore,actorId:this.tenant.actorId,occurredAt:now,
   },{session});
   // Keep score, immutable history and the success audit atomic; failure aborts all three.
   await this.audit.append({action:'academic.gradebook.score.draft_saved',resourceType:'grade_entry',resourceId:enrollmentId,outcome:'SUCCESS',requestId},session);
  });
  return {assessmentId,enrollmentId,score:rawScore,status:'DRAFT' as const};
 }
 private async authorizeStudent(action:string,studentResourceId:string,requestId?:string){
  if(!this.tenant.isEstablished||!UUID.test(studentResourceId))throw new ForbiddenException('Verified tenant context and student resource are required');
  const target=await this.database.findTenantInstitutionalResource(studentResourceId,this.tenant);
  if(!target||target.resourceType!=='student'||target.status!=='ACTIVE')throw new NotFoundException('Student record not found');
  const decision=await this.authorization.evaluate({action,subject:{actorId:this.tenant.actorId,membershipId:this.tenant.membershipId,roleIds:[...this.tenant.roleIds]},context:{tenantId:this.tenant.tenantId,requestId},resource:{tenantId:this.tenant.tenantId,type:'student',id:target.resourceId,attributes:target.attributes}});
  if(decision.outcome==='FAILURE'){await this.audit.append({action:'academic.records.student-result-history.authorization.failed',resourceType:'student',resourceId:studentResourceId,outcome:'FAILURE',requestId});throw new ServiceUnavailableException('Academic authorization could not be completed');}
  if(!decision.allowed){await this.audit.append({action:'academic.records.student-result-history.authorization.denied',resourceType:'student',resourceId:studentResourceId,outcome:'DENIED',requestId});throw new ForbiddenException('The requested student academic-history action is not authorized');}
  return {id:target.resourceId};
 }
 private async authorize(action:string,courseOfferingId:string,requestId?:string){
  if(!this.tenant.isEstablished||!UUID.test(courseOfferingId))throw new ForbiddenException('Verified tenant context and course offering are required');
  const target=await this.database.findTenantInstitutionalResource(courseOfferingId,this.tenant);
  if(!target||target.resourceType!=='course_offering')throw new NotFoundException('Course offering not found');
  const decision=await this.authorization.evaluate({action,subject:{actorId:this.tenant.actorId,membershipId:this.tenant.membershipId,roleIds:[...this.tenant.roleIds]},context:{tenantId:this.tenant.tenantId,requestId},resource:{tenantId:this.tenant.tenantId,type:'course_offering',id:target.resourceId,attributes:target.attributes}});
  if(decision.outcome==='FAILURE'){await this.audit.append({action:'academic.gradebook.authorization.failed',resourceType:'course_offering',resourceId:courseOfferingId,outcome:'FAILURE',requestId});throw new ServiceUnavailableException('Academic authorization could not be completed');}
  if(!decision.allowed){await this.audit.append({action:'academic.gradebook.authorization.denied',resourceType:'course_offering',resourceId:courseOfferingId,outcome:'DENIED',requestId});throw new ForbiddenException('The requested academic gradebook action is not authorized');}
  return {id:target.resourceId,attributes:target.attributes};
 }
 private safeAssessment(a:GradeAssessment){return {assessmentId:a.assessmentId,courseOfferingId:a.courseOfferingId,name:a.name,...(a.description?{description:a.description}:{}),maxScore:a.maxScore,weightPercentage:a.weightPercentage,...(a.dueAt?{dueAt:a.dueAt}:{}),status:a.status,createdAt:a.createdAt,updatedAt:a.updatedAt,...(a.submittedAt?{submittedAt:a.submittedAt}:{}),...(a.moderatedAt?{moderatedAt:a.moderatedAt}:{}),...(a.publishedAt?{publishedAt:a.publishedAt}:{})};}
}
