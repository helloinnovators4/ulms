import { BadRequestException, ForbiddenException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MongoDatabaseService } from '../database/mongo-database.service';
import { TenantDocument } from '../database/tenant-scoped-collection';
import { AuthorizationService } from '../security/authorization.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';
interface GradeAssessment extends TenantDocument { assessmentId:string; courseOfferingId:string; name:string; description?:string; maxScore:number; weightPercentage:number; dueAt?:Date; status:'DRAFT'|'OPEN'|'CLOSED'; createdBy:string; createdAt:Date; updatedAt:Date; }
interface GradeEntry extends TenantDocument { entryId:string; assessmentId:string; courseOfferingId:string; enrollmentId:string; score:number; status:'DRAFT'; updatedBy:string; createdAt:Date; updatedAt:Date; }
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
 async createAssessment(courseOfferingId:string,input:{name:unknown;description?:unknown;maxScore:unknown;weightPercentage:unknown;dueAt?:unknown},requestId?:string){
  const resource=await this.authorize('academic.gradebook.assessment.create',courseOfferingId,requestId);
  const name=typeof input?.name==='string'?input.name.trim():'';
  const description=input?.description===undefined?undefined:typeof input.description==='string'?input.description.trim():null;
  const maxScore=input?.maxScore,weight=input?.weightPercentage;
  if(!name||name.length>160||description===null||(description&&description.length>2000)||typeof maxScore!=='number'||!Number.isFinite(maxScore)||maxScore<=0||typeof weight!=='number'||!Number.isFinite(weight)||weight<0||weight>100) throw new BadRequestException('Assessment name, positive maximum score and a weight from 0 to 100 are required');
  let dueAt:Date|undefined;
  if(input.dueAt!==undefined){if(typeof input.dueAt!=='string'||!Number.isFinite(Date.parse(input.dueAt)))throw new BadRequestException('Assessment dueAt must be a valid ISO date-time');dueAt=new Date(input.dueAt);}
  const collection=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const current=await collection.find({courseOfferingId:resource.id}).toArray();
  if(current.reduce((sum,item)=>sum+item.weightPercentage,0)+weight>100.000001)throw new BadRequestException('Assessment weights for a course offering cannot exceed 100 percent');
  const now=new Date();
  const assessment:GradeAssessment={tenantId:this.tenant.tenantId,assessmentId:randomUUID(),courseOfferingId:resource.id,name,...(description?{description}:{}),maxScore,weightPercentage:weight,...(dueAt?{dueAt}:{}),status:'DRAFT',createdBy:this.tenant.actorId,createdAt:now,updatedAt:now};
  await collection.insertOne(assessment);
  await this.audit.append({action:'academic.gradebook.assessment.created',resourceType:'grade_assessment',resourceId:assessment.assessmentId,outcome:'SUCCESS',requestId});
  return this.safeAssessment(assessment);
 }
 async openAssessment(courseOfferingId:string,assessmentId:string,requestId?:string){
  const resource=await this.authorize('academic.gradebook.assessment.open',courseOfferingId,requestId);
  if(!UUID.test(assessmentId))throw new BadRequestException('A valid assessment identifier is required');
  const collection=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const assessment=await collection.findOne({assessmentId,courseOfferingId:resource.id});
  if(!assessment)throw new NotFoundException('Assessment not found');
  if(assessment.status!=='DRAFT')throw new BadRequestException('Only draft assessments can be opened');
  const total=(await collection.find({courseOfferingId:resource.id}).toArray()).reduce((sum,item)=>sum+item.weightPercentage,0);
  if(total<99.999999||total>100.000001)throw new BadRequestException('All assessment weights must total exactly 100 percent before an assessment can be opened');
  const result=await collection.updateOne({assessmentId,courseOfferingId:resource.id,status:'DRAFT'},{$set:{status:'OPEN',updatedAt:new Date()}});
  if(result.modifiedCount!==1)throw new BadRequestException('Assessment changed concurrently; reload before retrying');
  await this.audit.append({action:'academic.gradebook.assessment.opened',resourceType:'grade_assessment',resourceId:assessmentId,outcome:'SUCCESS',requestId});
  return {assessmentId,status:'OPEN' as const};
 }
 async recordDraftScore(courseOfferingId:string,assessmentId:string,enrollmentId:string,rawScore:unknown,requestId?:string){
  const resource=await this.authorize('academic.gradebook.score.write',courseOfferingId,requestId);
  if(!UUID.test(assessmentId)||!UUID.test(enrollmentId)||typeof rawScore!=='number'||!Number.isFinite(rawScore)||rawScore<0)throw new BadRequestException('Valid assessment and enrolment identifiers and a non-negative numeric score are required');
  const assessments=this.database.tenantCollection<GradeAssessment>('tenant_grade_assessments',this.tenant);
  const assessment=await assessments.findOne({assessmentId,courseOfferingId:resource.id,status:'OPEN'});
  if(!assessment)throw new NotFoundException('An open assessment for this course offering was not found');
  if(rawScore>assessment.maxScore)throw new BadRequestException('Score cannot exceed the assessment maximum');
  const enrollment=await this.database.findTenantInstitutionalResource(enrollmentId,this.tenant);
  if(!enrollment||enrollment.resourceType!=='enrollment'||enrollment.attributes.parentResourceId!==resource.id)throw new NotFoundException('An active enrolment in this course offering was not found');
  const entries=this.database.tenantCollection<GradeEntry>('tenant_grade_entries',this.tenant);
  const existing=await entries.findOne({assessmentId,enrollmentId,courseOfferingId:resource.id});
  const now=new Date();
  if(existing){const result=await entries.updateOne({entryId:existing.entryId},{$set:{score:rawScore,updatedBy:this.tenant.actorId,updatedAt:now}});if(result.matchedCount!==1)throw new BadRequestException('Grade entry changed concurrently; reload before retrying');}
  else await entries.insertOne({tenantId:this.tenant.tenantId,entryId:randomUUID(),assessmentId,courseOfferingId:resource.id,enrollmentId,score:rawScore,status:'DRAFT',updatedBy:this.tenant.actorId,createdAt:now,updatedAt:now});
  await this.audit.append({action:'academic.gradebook.score.draft_saved',resourceType:'grade_entry',resourceId:existing?.entryId??enrollmentId,outcome:'SUCCESS',requestId});
  return {assessmentId,enrollmentId,score:rawScore,status:'DRAFT' as const};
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
 private safeAssessment(a:GradeAssessment){return {assessmentId:a.assessmentId,courseOfferingId:a.courseOfferingId,name:a.name,...(a.description?{description:a.description}:{}),maxScore:a.maxScore,weightPercentage:a.weightPercentage,...(a.dueAt?{dueAt:a.dueAt}:{}),status:a.status,createdAt:a.createdAt,updatedAt:a.updatedAt};}
}
