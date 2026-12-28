import { types as utilTypes } from 'node:util';
export interface AcademicProgressionPolicy {
 readonly version:string;readonly gpaScaleMaximum:number;readonly minimumGpa:number;
 readonly minimumEarnedCredits:number;readonly maximumOutstandingCredits:number;readonly minimumCompletedTerms:number;
}
export interface AcademicProgressionSnapshot {
 readonly cumulativeGpa:number;readonly earnedCredits:number;readonly outstandingCredits:number;
 readonly completedTerms:number;readonly pendingGradeCount:number;readonly activeAppeal:boolean;readonly transferCreditPending:boolean;
}
export type ProgressionFailureCode='MINIMUM_GPA_NOT_MET'|'MINIMUM_EARNED_CREDITS_NOT_MET'|'OUTSTANDING_CREDITS_EXCEEDED'|'MINIMUM_COMPLETED_TERMS_NOT_MET';
export type ProgressionReviewReason='PENDING_GRADES'|'ACTIVE_APPEAL'|'TRANSFER_CREDIT_PENDING';
export type ProgressionDecision=
 |{readonly outcome:'eligible'}
 |{readonly outcome:'not_eligible';readonly failedCriteria:readonly ProgressionFailureCode[]}
 |{readonly outcome:'review_required';readonly reasons:readonly ProgressionReviewReason[]};
const POLICY_FIELDS=['version','gpaScaleMaximum','minimumGpa','minimumEarnedCredits','maximumOutstandingCredits','minimumCompletedTerms'] as const;
const SNAPSHOT_FIELDS=['cumulativeGpa','earnedCredits','outstandingCredits','completedTerms','pendingGradeCount','activeAppeal','transferCreditPending'] as const;
function snapshotRecord(value:unknown,fields:readonly string[]):Record<string,unknown>|undefined{
 if(typeof value!=='object'||value===null||utilTypes.isProxy(value)||Array.isArray(value))return undefined;
 try{
  const prototype=Object.getPrototypeOf(value);if(prototype!==Object.prototype&&prototype!==null)return undefined;
  const keys=Reflect.ownKeys(value);if(keys.length!==fields.length)return undefined;
  const allowed=new Set(fields),snapshot=Object.create(null) as Record<string,unknown>;
  for(const key of keys){
   if(typeof key!=='string'||!allowed.has(key))return undefined;
   const descriptor=Object.getOwnPropertyDescriptor(value,key);
   if(!descriptor||!descriptor.enumerable||!Object.prototype.hasOwnProperty.call(descriptor,'value'))return undefined;
   snapshot[key]=descriptor.value;
  }
  return snapshot;
 }catch{return undefined;}
}
function hasControlCharacters(value:string):boolean{for(let index=0;index<value.length;index+=1){const code=value.charCodeAt(index);if(code<=0x1f||code===0x7f)return true;}return false;}
function finiteNonNegative(value:unknown):value is number{return typeof value==='number'&&Number.isFinite(value)&&value>=0;}
function wholeNonNegative(value:unknown):value is number{return finiteNonNegative(value)&&Number.isSafeInteger(value);}
/** Advisory evaluator for verified academic evidence; caller must enforce trusted tenant/record scope. */
export function evaluateAcademicProgression(policyInput:AcademicProgressionPolicy,snapshotInput:AcademicProgressionSnapshot):ProgressionDecision|{readonly outcome:'invalid_input'}{
 const policy=snapshotRecord(policyInput,POLICY_FIELDS),snapshot=snapshotRecord(snapshotInput,SNAPSHOT_FIELDS);
 if(!policy||!snapshot||typeof policy.version!=='string'||policy.version.trim().length===0||policy.version.length>64||
  hasControlCharacters(policy.version)||!finiteNonNegative(policy.gpaScaleMaximum)||policy.gpaScaleMaximum===0||
  !finiteNonNegative(policy.minimumGpa)||policy.minimumGpa>policy.gpaScaleMaximum||
  !finiteNonNegative(policy.minimumEarnedCredits)||!finiteNonNegative(policy.maximumOutstandingCredits)||
  !wholeNonNegative(policy.minimumCompletedTerms)||!finiteNonNegative(snapshot.cumulativeGpa)||
  snapshot.cumulativeGpa>policy.gpaScaleMaximum||!finiteNonNegative(snapshot.earnedCredits)||
  !finiteNonNegative(snapshot.outstandingCredits)||!wholeNonNegative(snapshot.completedTerms)||
  !wholeNonNegative(snapshot.pendingGradeCount)||typeof snapshot.activeAppeal!=='boolean'||
  typeof snapshot.transferCreditPending!=='boolean')return {outcome:'invalid_input'};
 const reviewReasons:ProgressionReviewReason[]=[];
 if(snapshot.pendingGradeCount>0)reviewReasons.push('PENDING_GRADES');
 if(snapshot.activeAppeal)reviewReasons.push('ACTIVE_APPEAL');
 if(snapshot.transferCreditPending)reviewReasons.push('TRANSFER_CREDIT_PENDING');
 if(reviewReasons.length)return Object.freeze({outcome:'review_required',reasons:Object.freeze(reviewReasons)});
 const failedCriteria:ProgressionFailureCode[]=[];
 if(snapshot.cumulativeGpa<policy.minimumGpa)failedCriteria.push('MINIMUM_GPA_NOT_MET');
 if(snapshot.earnedCredits<policy.minimumEarnedCredits)failedCriteria.push('MINIMUM_EARNED_CREDITS_NOT_MET');
 if(snapshot.outstandingCredits>policy.maximumOutstandingCredits)failedCriteria.push('OUTSTANDING_CREDITS_EXCEEDED');
 if(snapshot.completedTerms<policy.minimumCompletedTerms)failedCriteria.push('MINIMUM_COMPLETED_TERMS_NOT_MET');
 return failedCriteria.length?Object.freeze({outcome:'not_eligible',failedCriteria:Object.freeze(failedCriteria)}):Object.freeze({outcome:'eligible'});
}
