import { BadRequestException, ConflictException } from "@nestjs/common";
import { types as utilTypes } from "node:util";

const IDENTIFIER=/^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}$/;
const IDEMPOTENCY=/^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const DIGEST=/^[a-f0-9]{64}$/;
const POLICY_TYPES=new Set(["rbac","abac","mfa","session","tenant-isolation","api-access"]);
const ACTIONS=new Set(["create","update","retire"]);
const IMPACTS=new Set(["restrictive","neutral","weakening"]);
const MAX_MFA_AGE_MS=5*60*1000;
const MAX_COMMAND_TTL_MS=15*60*1000;
export type SecurityPolicyType="rbac"|"abac"|"mfa"|"session"|"tenant-isolation"|"api-access";
export type SecurityPolicyAction="create"|"update"|"retire";
export type SecurityPolicyImpact="restrictive"|"neutral"|"weakening";
export interface SecurityPolicyApproval {readonly approvalId:string;readonly approvedBy:string;readonly approverGrantId:string;readonly approverSessionId:string;readonly approverMfaVerifiedAt:string;readonly approvedAt:string;readonly approvalReason:string;}
export interface SecurityPolicyCommand {
 readonly commandId:string;readonly policyId:string;readonly policyType:SecurityPolicyType;readonly targetScope:"platform"|"tenant";readonly targetTenantId:string|null;
 readonly action:SecurityPolicyAction;readonly expectedVersion:number;readonly revision:number;readonly previousDigest:string|null;readonly payloadDigest:string;
 readonly impact:SecurityPolicyImpact;readonly reason:string;readonly idempotencyKey:string;readonly requestedBy:string;readonly requesterGrantId:string;readonly requesterSessionId:string;
 readonly requesterMfaVerifiedAt:string;readonly requestedAt:string;readonly expiresAt:string;readonly approvals:readonly SecurityPolicyApproval[];readonly status:"authorized";
}
function fail(message:string):never{throw new BadRequestException(message);}
function strictRecord(value:unknown,allowed:readonly string[],required:readonly string[],field:string):Record<string,unknown>{
 if(typeof value!=="object"||value===null||utilTypes.isProxy(value)||Array.isArray(value))fail(field+" must be a plain object.");
 try{
  const prototype=Object.getPrototypeOf(value);if(prototype!==Object.prototype&&prototype!==null)fail(field+" must be a plain object.");
  const keys=Reflect.ownKeys(value);if(keys.length>32||keys.some(key=>typeof key!=="string"||!allowed.includes(key)))fail(field+" contains unsupported fields.");
  const snapshot:Record<string,unknown>=Object.create(null);
  for(const key of keys as string[]){const descriptor=Object.getOwnPropertyDescriptor(value,key);if(!descriptor||descriptor.enumerable!==true||!("value" in descriptor))fail(field+" must contain only enumerable data properties.");snapshot[key]=descriptor.value;}
  for(const key of required)if(!Object.prototype.hasOwnProperty.call(snapshot,key))fail(field+"."+key+" is required.");
  return snapshot;
 }catch(error){if(error instanceof BadRequestException)throw error;fail(field+" could not be safely inspected.");}
}
function strictArray(value:unknown,field:string,min:number,max:number):unknown[]{
 if(utilTypes.isProxy(value)||!Array.isArray(value))fail(field+" must be a bounded ordinary array.");
 try{
  if(Object.getPrototypeOf(value)!==Array.prototype||value.length<min||value.length>max)fail(field+" must be a bounded ordinary array.");
  const keys=Reflect.ownKeys(value);if(keys.length!==value.length+1||!keys.includes("length"))fail(field+" must be dense and contain no extra properties.");
  const snapshot:unknown[]=[];
  for(let index=0;index<value.length;index++){const descriptor=Object.getOwnPropertyDescriptor(value,String(index));if(!descriptor||descriptor.enumerable!==true||!("value" in descriptor))fail(field+" cannot contain holes or accessor properties.");snapshot.push(descriptor.value);}
  return snapshot;
 }catch(error){if(error instanceof BadRequestException)throw error;fail(field+" could not be safely inspected.");}
}
function identifier(value:unknown,field:string):string{if(typeof value!=="string"||!IDENTIFIER.test(value)||value.trim()!==value)fail(field+" must be a valid identifier.");return value;}
function timestamp(value:unknown,field:string):string{if(typeof value!=="string"||value.length>40)fail(field+" must be a canonical UTC ISO timestamp.");const d=new Date(value);if(!Number.isFinite(d.getTime())||d.toISOString()!==value)fail(field+" must be a canonical UTC ISO timestamp.");return value;}
function reason(value:unknown,field:string):string{if(typeof value!=="string"||value.trim()!==value||value.length<20||value.length>500)fail(field+" must be 20–500 characters of trimmed text.");return value;}
function positiveInteger(value:unknown,field:string,min=0):number{if(typeof value!=="number"||!Number.isSafeInteger(value)||value<min)fail(field+" must be a safe integer >= "+min+".");return value;}
function digest(value:unknown,field:string):string{if(typeof value!=="string"||!DIGEST.test(value))fail(field+" must be a lowercase SHA-256 digest.");return value;}
function freshMfa(verifiedAt:string,at:string,field:string):void{const age=Date.parse(at)-Date.parse(verifiedAt);if(age<0||age>MAX_MFA_AGE_MS)fail(field+" must be verified within five minutes before the action.");}
function privilegedContext(value:unknown,permission:"security.policy.manage"|"security.policy.approve",at:string,field:string){
 const c=strictRecord(value,["actorId","scope","permission","grantId","sessionId","mfaAssurance","mfaVerifiedAt"],["actorId","scope","permission","grantId","sessionId","mfaAssurance","mfaVerifiedAt"],field);
 if(c.scope!=="platform"||c.permission!==permission||c.mfaAssurance!=="phishing-resistant")fail(field+" must have platform scope, the required permission and phishing-resistant MFA.");
 const actorId=identifier(c.actorId,field+".actorId"),grantId=identifier(c.grantId,field+".grantId"),sessionId=identifier(c.sessionId,field+".sessionId");
 const mfaVerifiedAt=timestamp(c.mfaVerifiedAt,field+".mfaVerifiedAt");freshMfa(mfaVerifiedAt,at,field+" MFA");
 return {actorId,grantId,sessionId,mfaVerifiedAt};
}

/** Authorizes a version-bound security-policy command from trusted privileged contexts and independent approvals. */
export function authorizeSecurityPolicyChange(input:unknown,trustedActorContext:unknown,approvalEvidence:readonly unknown[]):SecurityPolicyCommand{
 const source=strictRecord(input,["commandId","policyId","policyType","targetScope","targetTenantId","action","expectedVersion","revision","previousDigest","payloadDigest","impact","reason","idempotencyKey","requestedAt","expiresAt"],
  ["commandId","policyId","policyType","targetScope","action","expectedVersion","revision","payloadDigest","impact","reason","idempotencyKey","requestedAt","expiresAt"],"security policy command");
 const requestedAt=timestamp(source.requestedAt,"requestedAt"),expiresAt=timestamp(source.expiresAt,"expiresAt");
 const ttl=Date.parse(expiresAt)-Date.parse(requestedAt);if(ttl<=0||ttl>MAX_COMMAND_TTL_MS)fail("Security policy command must expire within fifteen minutes.");
 const actor=privilegedContext(trustedActorContext,"security.policy.manage",requestedAt,"trusted policy administrator");
 if(typeof source.policyType!=="string"||!POLICY_TYPES.has(source.policyType))fail("policyType is unsupported.");
 if(source.targetScope!=="platform"&&source.targetScope!=="tenant")fail("targetScope must be platform or tenant.");
 const targetTenantId=source.targetScope==="tenant"?identifier(source.targetTenantId,"targetTenantId"):null;
 if(source.targetScope==="platform"&&source.targetTenantId!=null)fail("Platform-wide policy commands must not include targetTenantId.");
 if(typeof source.action!=="string"||!ACTIONS.has(source.action))fail("action is unsupported.");
 const expectedVersion=positiveInteger(source.expectedVersion,"expectedVersion"),revision=positiveInteger(source.revision,"revision",1);
 if(source.action==="create"&&(expectedVersion!==0||revision!==1))fail("Create requires expectedVersion 0 and revision 1.");
 if(source.action!=="create"&&(expectedVersion<1||revision!==expectedVersion+1))fail("Update/retire requires the next policy revision.");
 const previousDigest=source.previousDigest==null?null:digest(source.previousDigest,"previousDigest");
 if(source.action==="create"&&previousDigest!==null)fail("Create must not carry a previous policy digest.");
 if(source.action!=="create"&&previousDigest===null)fail("Update/retire requires the current policy digest.");
 if(typeof source.impact!=="string"||!IMPACTS.has(source.impact))fail("impact is unsupported.");
 const payloadDigest=digest(source.payloadDigest,"payloadDigest");
 const why=reason(source.reason,"reason");
 if(typeof source.idempotencyKey!=="string"||!IDEMPOTENCY.test(source.idempotencyKey))fail("A valid idempotency key is required.");
 const commandId=identifier(source.commandId,"commandId"),policyId=identifier(source.policyId,"policyId");
 const requiredApprovals=source.impact==="weakening"?2:1;
 const evidenceItems=strictArray(approvalEvidence,"approvalEvidence",requiredApprovals,requiredApprovals);
 const seenActors=new Set<string>(),seenGrants=new Set<string>(),seenApprovalIds=new Set<string>();
 const approvals=evidenceItems.map((value,index)=>{
  const field="approvalEvidence["+index+"]";
  const evidence=strictRecord(value,["approvalId","decision","policyId","policyType","targetScope","targetTenantId","action","expectedVersion","revision","payloadDigest","impact","approvedAt","approvalReason","approverContext"],
   ["approvalId","decision","policyId","policyType","targetScope","action","expectedVersion","revision","payloadDigest","impact","approvedAt","approvalReason","approverContext"],field);
  if(evidence.decision!=="approve"||evidence.policyId!==policyId||evidence.policyType!==source.policyType||evidence.targetScope!==source.targetScope||
    (evidence.targetTenantId??null)!==targetTenantId||evidence.action!==source.action||evidence.expectedVersion!==expectedVersion||
    evidence.revision!==revision||evidence.payloadDigest!==payloadDigest||evidence.impact!==source.impact)fail(field+" must approve the exact policy, scope, version, action, impact and payload digest.");
  const approvedAt=timestamp(evidence.approvedAt,field+".approvedAt");
  if(approvedAt<requestedAt||approvedAt>expiresAt)fail(field+" approval must occur within the command lifetime.");
  const approver=privilegedContext(evidence.approverContext,"security.policy.approve",approvedAt,field+" approver");
  const approvalId=identifier(evidence.approvalId,field+".approvalId"),approvalReason=reason(evidence.approvalReason,field+".approvalReason");
  if(approver.actorId===actor.actorId)fail("Requester cannot approve their own security policy change.");
  if(approver.grantId===actor.grantId||approver.sessionId===actor.sessionId)fail("Approver must use an independent grant and session.");
  if(seenActors.has(approver.actorId)||seenGrants.has(approver.grantId)||seenApprovalIds.has(approvalId))fail("Approvals must use distinct actors, grants and approval IDs.");
  seenActors.add(approver.actorId);seenGrants.add(approver.grantId);seenApprovalIds.add(approvalId);
  return Object.freeze({approvalId,approvedBy:approver.actorId,approverGrantId:approver.grantId,approverSessionId:approver.sessionId,approverMfaVerifiedAt:approver.mfaVerifiedAt,approvedAt,approvalReason});
 });
 return Object.freeze({commandId,policyId,policyType:source.policyType as SecurityPolicyType,targetScope:source.targetScope as "platform"|"tenant",targetTenantId,
  action:source.action as SecurityPolicyAction,expectedVersion,revision,previousDigest,payloadDigest,impact:source.impact as SecurityPolicyImpact,reason:why,
  idempotencyKey:source.idempotencyKey,requestedBy:actor.actorId,requesterGrantId:actor.grantId,requesterSessionId:actor.sessionId,
  requesterMfaVerifiedAt:actor.mfaVerifiedAt,requestedAt,expiresAt,approvals:Object.freeze(approvals),status:"authorized"});
}

/** Rechecks expiry, tenant scope and the current policy version/digest immediately before execution. */
export function assertSecurityPolicyCommandApplies(command:SecurityPolicyCommand,trustedTenantId:unknown,currentPolicy:unknown,now:unknown):true{
 const at=timestamp(now,"now");
 if(at<command.requestedAt||at>command.expiresAt)throw new ConflictException("Security policy command is not currently valid.");
 if(command.targetScope==="tenant"&&identifier(trustedTenantId,"trustedTenantId")!==command.targetTenantId)fail("Command target does not match the trusted tenant.");
 if(command.targetScope==="platform"&&trustedTenantId!=null)fail("Platform-wide policy execution must not inherit tenant scope.");
 if(command.action==="create"){
  if(currentPolicy!=null)throw new ConflictException("Security policy already exists.");
  if(command.expectedVersion!==0)fail("Create command has invalid expected version.");
  return true;
 }
 const current=strictRecord(currentPolicy,["policyId","tenantId","version","digest","status"],["policyId","tenantId","version","digest","status"],"current policy");
 if(current.policyId!==command.policyId||(current.tenantId??null)!==command.targetTenantId||current.version!==command.expectedVersion||
   current.digest!==command.previousDigest||current.status!=="active")throw new ConflictException("Current security policy changed after approval.");
 return true;
}
