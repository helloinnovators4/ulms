import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Filter, UpdateFilter } from 'mongodb';
import { MongoDatabaseService, TenantInstitutionalResourceRecord } from '../database/mongo-database.service';
import { AuthorizationService } from '../security/authorization.service';
import { TenantRequestContext } from '../security/tenant-request-context';
import { AuditEventService } from '../security/audit-event.service';

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type StudentAttributes={displayName:string;studentNumber?:string};
type StudentPatch={displayName?:string;studentNumber?:string|null};

@Injectable()
export class StudentRecordsService {
 constructor(private readonly database:MongoDatabaseService,private readonly authorization:AuthorizationService,
  private readonly tenant:TenantRequestContext,private readonly audit:AuditEventService){}

 async create(input:unknown,requestId?:string){
  const attributes=this.parseInput(input,false) as StudentAttributes;
  const studentResourceId=randomUUID();
  await this.authorize('academic.records.student.create',{id:studentResourceId,attributes},requestId);
  const record:TenantInstitutionalResourceRecord={tenantId:this.tenant.tenantId,resourceId:studentResourceId,
   resourceType:'student',status:'ACTIVE',attributes};
  try{
   await this.database.tenantCollection<TenantInstitutionalResourceRecord>('tenant_resource_registry',this.tenant).insertOne(record);
  }catch(error){
   if(this.isDuplicateKey(error))throw new ConflictException('A student with this student number already exists in this institution');
   throw new ServiceUnavailableException('The student record could not be persisted');
  }
  await this.audit.append({action:'academic.records.student.created',resourceType:'student',resourceId:studentResourceId,outcome:'SUCCESS',requestId});
  return this.publicRecord(record);
 }

 async list(cursor?:unknown,requestId?:string){
  await this.authorizeTenant('academic.records.student.list',requestId);
  const collection=this.database.tenantCollection<TenantInstitutionalResourceRecord>('tenant_resource_registry',this.tenant);
  let query:Filter<TenantInstitutionalResourceRecord>={resourceType:'student',status:'ACTIVE'};
  if(cursor!==undefined){
   if(typeof cursor!=='string'||!UUID.test(cursor))throw new BadRequestException('A valid student-record continuation cursor is required');
   const anchor=await collection.findOne({resourceId:cursor,resourceType:'student',status:'ACTIVE'});
   if(!anchor)throw new BadRequestException('The student-record continuation cursor is invalid or expired');
   query={resourceType:'student',status:'ACTIVE',resourceId:{$gt:cursor}};
  }
  const rows=await collection.find(query).sort({resourceId:1}).limit(101).toArray();
  const page=rows.slice(0,100);
  await this.audit.append({action:'academic.records.students.read',resourceType:'tenant',resourceId:this.tenant.tenantId,outcome:'SUCCESS',requestId});
  const hasMore=rows.length>100;
  return {items:page.map(row=>this.publicRecord(row)),limit:100,hasMore,nextCursor:hasMore?page[page.length-1].resourceId:null};
 }

 async get(studentResourceId:string,requestId?:string){
  const record=await this.authorizeStudent('academic.records.student.read',studentResourceId,requestId);
  await this.audit.append({action:'academic.records.student.read',resourceType:'student',resourceId:record.resourceId,outcome:'SUCCESS',requestId});
  return this.publicRecord(record);
 }

 async update(studentResourceId:string,input:unknown,requestId?:string){
  const patch=this.parseInput(input,true) as StudentPatch;
  const record=await this.authorizeStudent('academic.records.student.update',studentResourceId,requestId);
  const set:Record<string,unknown>={},unset:Record<string,''>={};
  if(patch.displayName!==undefined)set['attributes.displayName']=patch.displayName;
  if(patch.studentNumber===null)unset['attributes.studentNumber']='';
  else if(patch.studentNumber!==undefined)set['attributes.studentNumber']=patch.studentNumber;
  const update:UpdateFilter<TenantInstitutionalResourceRecord>={
   ...(Object.keys(set).length?{$set:set}:{}),...(Object.keys(unset).length?{$unset:unset}:{})
  } as UpdateFilter<TenantInstitutionalResourceRecord>;
  try{
   const result=await this.database.tenantCollection<TenantInstitutionalResourceRecord>('tenant_resource_registry',this.tenant)
    .updateOne({resourceId:record.resourceId,resourceType:'student',status:'ACTIVE'},update);
   if(result.matchedCount!==1)throw new ConflictException('The student record changed concurrently; reload before retrying');
  }catch(error){
   if(error instanceof ConflictException)throw error;
   if(this.isDuplicateKey(error))throw new ConflictException('A student with this student number already exists in this institution');
   throw new ServiceUnavailableException('The student record could not be updated');
  }
  const updated:TenantInstitutionalResourceRecord={...record,attributes:{...record.attributes,
   ...(patch.displayName!==undefined?{displayName:patch.displayName}:{}),
   ...(patch.studentNumber===null?{}:patch.studentNumber!==undefined?{studentNumber:patch.studentNumber}:{})}};
  if(patch.studentNumber===null)delete updated.attributes.studentNumber;
  await this.audit.append({action:'academic.records.student.updated',resourceType:'student',resourceId:record.resourceId,outcome:'SUCCESS',requestId});
  return this.publicRecord(updated);
 }

 async archive(studentResourceId:string,requestId?:string){
  const record=await this.authorizeStudent('academic.records.student.archive',studentResourceId,requestId);
  const result=await this.database.tenantCollection<TenantInstitutionalResourceRecord>('tenant_resource_registry',this.tenant)
   .updateOne({resourceId:record.resourceId,resourceType:'student',status:'ACTIVE'},{$set:{status:'ARCHIVED'}});
  if(result.modifiedCount!==1)throw new ConflictException('The student record changed concurrently; reload before retrying');
  await this.audit.append({action:'academic.records.student.archived',resourceType:'student',resourceId:record.resourceId,outcome:'SUCCESS',requestId});
  return {studentResourceId:record.resourceId,status:'ARCHIVED' as const};
 }

 private parseInput(input:unknown,partial:boolean):StudentAttributes|StudentPatch{
  if(!input||typeof input!=='object'||Array.isArray(input))throw new BadRequestException('A student record object is required');
  const value=input as Record<string,unknown>;
  if(Object.keys(value).some(key=>!['displayName','studentNumber'].includes(key)))
   throw new BadRequestException('Student records accept only displayName and studentNumber');
  if(!partial&&typeof value.displayName!=='string')throw new BadRequestException('A display name is required');
  if(partial&&Object.keys(value).length===0)throw new BadRequestException('At least one student field must be supplied');
  const result:StudentPatch={};
  if(value.displayName!==undefined){
   if(typeof value.displayName!=='string'||!value.displayName.trim()||value.displayName.trim().length>160)
    throw new BadRequestException('Student displayName must contain 1 to 160 characters');
   result.displayName=value.displayName.trim();
  }
  if(value.studentNumber!==undefined){
   if(value.studentNumber===null){if(!partial)throw new BadRequestException('studentNumber cannot be null when creating a student');result.studentNumber=null;}
   else if(typeof value.studentNumber!=='string'||!value.studentNumber.trim()||value.studentNumber.trim().length>64)
    throw new BadRequestException('Student studentNumber must contain 1 to 64 characters');
   else result.studentNumber=value.studentNumber.trim();
  }
  return result;
 }

 private async authorizeTenant(action:string,requestId?:string){
  if(!this.tenant.isEstablished)throw new ForbiddenException('Verified tenant context is required');
  const decision=await this.authorization.evaluate({action,subject:{actorId:this.tenant.actorId,membershipId:this.tenant.membershipId,roleIds:[...this.tenant.roleIds]},
   context:{tenantId:this.tenant.tenantId,requestId},resource:{tenantId:this.tenant.tenantId,type:'tenant',id:this.tenant.tenantId,attributes:{}}});
  if(decision.outcome==='FAILURE')throw new ServiceUnavailableException('Student-record authorization could not be completed');
  if(!decision.allowed)throw new ForbiddenException('The requested student-record collection action is not authorized');
 }

 private async authorize(action:string,record:{id:string;attributes:StudentAttributes},requestId?:string){
  if(!this.tenant.isEstablished)throw new ForbiddenException('Verified tenant context is required');
  const decision=await this.authorization.evaluate({action,subject:{actorId:this.tenant.actorId,membershipId:this.tenant.membershipId,roleIds:[...this.tenant.roleIds]},
   context:{tenantId:this.tenant.tenantId,requestId},resource:{tenantId:this.tenant.tenantId,type:'student',id:record.id,attributes:record.attributes}});
  if(decision.outcome==='FAILURE')throw new ServiceUnavailableException('Student-record authorization could not be completed');
  if(!decision.allowed)throw new ForbiddenException('The requested student-record action is not authorized');
 }

 private async authorizeStudent(action:string,studentResourceId:string,requestId?:string){
  if(!this.tenant.isEstablished||!UUID.test(studentResourceId))throw new ForbiddenException('Verified tenant context and student resource are required');
  const record=await this.database.findTenantInstitutionalResource(studentResourceId,this.tenant);
  if(!record||record.resourceType!=='student')throw new NotFoundException('Student record not found');
  const attributes={displayName:String(record.attributes.displayName??''),...(typeof record.attributes.studentNumber==='string'?{studentNumber:record.attributes.studentNumber}:{})};
  const decision=await this.authorization.evaluate({action,subject:{actorId:this.tenant.actorId,membershipId:this.tenant.membershipId,roleIds:[...this.tenant.roleIds]},
   context:{tenantId:this.tenant.tenantId,requestId},resource:{tenantId:this.tenant.tenantId,type:'student',id:record.resourceId,attributes:record.attributes}});
  if(decision.outcome==='FAILURE')throw new ServiceUnavailableException('Student-record authorization could not be completed');
  if(!decision.allowed)throw new ForbiddenException('The requested student-record action is not authorized');
  return {...record,attributes};
 }

 private publicRecord(record:TenantInstitutionalResourceRecord){
  const displayName=record.attributes.displayName;
  const studentNumber=record.attributes.studentNumber;
  return {studentResourceId:record.resourceId,displayName:typeof displayName==='string'?displayName:'',
   ...(typeof studentNumber==='string'?{studentNumber}:{}),status:record.status};
 }

 private isDuplicateKey(error:unknown):boolean{
  return !!(error&&typeof error==='object'&&'code'in error&&(error as {code?:unknown}).code===11000);
 }
}
