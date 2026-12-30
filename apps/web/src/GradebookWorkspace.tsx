import { useRef, useState } from 'react';
import { DataTable, FeedbackPanel, FormField, PageHeader, SectionCard, StatusBadge } from './ui/Primitives';

type Assessment = {
  assessmentId: string; courseOfferingId: string; name: string; description?: string;
  maxScore: number; weightPercentage: number; dueAt?: string; status: 'DRAFT' | 'OPEN' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'PUBLISHED';
  createdAt: string; updatedAt: string;
};
type AssessmentList = { items: Assessment[]; limit: number };
type ResultEntry = { enrollmentId: string; score: number; updatedAt: string };
type GradeScoreHistoryEntry = {
  historyId: string; assessmentId: string; courseOfferingId: string; enrollmentId: string;
  revision: number; previousScore: number | null; score: number; actorId: string; occurredAt: string;
};
type GradeScoreHistoryList = { items: GradeScoreHistoryEntry[]; limit: 100 };
type StudentIdentity = { enrollmentId: string; student: { displayName: string; studentNumber?: string } | null };
type StudentIdentityList = { items: StudentIdentity[]; limit: number };
function isGradeScoreHistoryList(value: unknown, offeringId: string, assessmentId: string, enrollmentId: string): value is GradeScoreHistoryList {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const page = value as Record<string, unknown>;
  if (Object.keys(page).some(key => key !== 'items' && key !== 'limit') ||
      !Array.isArray(page.items) || page.items.length > 100 || page.limit !== 100) return false;
  const revisions = new Set<number>();
  return page.items.every(raw => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    const item = raw as Record<string, unknown>;
    if (Object.keys(item).some(key => !['historyId','assessmentId','courseOfferingId','enrollmentId','revision','previousScore','score','actorId','occurredAt'].includes(key)) ||
        typeof item.historyId !== 'string' || !UUID.test(item.historyId) ||
        item.assessmentId !== assessmentId || item.courseOfferingId !== offeringId || item.enrollmentId !== enrollmentId ||
        !Number.isSafeInteger(item.revision) || (item.revision as number) < 1 || revisions.has(item.revision as number) ||
        !(item.previousScore === null || (typeof item.previousScore === 'number' && Number.isFinite(item.previousScore) && item.previousScore >= 0)) ||
        typeof item.score !== 'number' || !Number.isFinite(item.score) || item.score < 0 ||
        typeof item.actorId !== 'string' || !item.actorId.trim() || item.actorId.length > 256 ||
        typeof item.occurredAt !== 'string' || !Number.isFinite(Date.parse(item.occurredAt))) return false;
    revisions.add(item.revision as number);
    return true;
  });
}

function isStudentIdentityList(value: unknown): value is StudentIdentityList {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return Array.isArray(result.items) && result.items.length <= 200 && result.limit === 200 &&
    result.items.every(row => {
      if (!row || typeof row !== 'object') return false;
      const item = row as Record<string, unknown>;
      if (typeof item.enrollmentId !== 'string' || !UUID.test(item.enrollmentId)) return false;
      if (item.student === null) return true;
      if (!item.student || typeof item.student !== 'object') return false;
      const student = item.student as Record<string, unknown>;
      return typeof student.displayName === 'string' && !!student.displayName.trim() && student.displayName.length <= 160 &&
        (student.studentNumber === undefined || (typeof student.studentNumber === 'string' && !!student.studentNumber.trim() && student.studentNumber.length <= 64));
    }) &&
    new Set((result.items as Array<{ enrollmentId: string }>).map(row => row.enrollmentId)).size === result.items.length;
}

type GradeBand = { grade: string; minimumPercentage: number; gradePoint: number };
type GradingScheme = { gradingSchemeId: string; courseOfferingId: string; version: number; name: string; bands: GradeBand[]; status: 'DRAFT' | 'ACTIVE' | 'RETIRED'; createdAt: string; updatedAt: string };
type GradingSchemeList = { items: GradingScheme[]; limit: number };
function isGradeBand(value: unknown): value is GradeBand {
  if (!value || typeof value !== 'object') return false;
  const band = value as Record<string, unknown>;
  return typeof band.grade === 'string' && !!band.grade.trim() && band.grade.length <= 16 &&
    typeof band.minimumPercentage === 'number' && Number.isFinite(band.minimumPercentage) && band.minimumPercentage >= 0 && band.minimumPercentage <= 100 &&
    typeof band.gradePoint === 'number' && Number.isFinite(band.gradePoint) && band.gradePoint >= 0 && band.gradePoint <= 10;
}
function isGradingScheme(value: unknown, offeringId: string): value is GradingScheme {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (typeof item.gradingSchemeId !== 'string' || !UUID.test(item.gradingSchemeId) || item.courseOfferingId !== offeringId ||
      typeof item.version !== 'number' || !Number.isInteger(item.version) || item.version < 1 ||
      typeof item.name !== 'string' || !item.name.trim() || item.name.length > 120 || !['DRAFT','ACTIVE','RETIRED'].includes(String(item.status)) ||
      typeof item.createdAt !== 'string' || typeof item.updatedAt !== 'string' ||
      !Array.isArray(item.bands) || item.bands.length < 2 || item.bands.length > 20 || !item.bands.every(isGradeBand)) return false;
  const bands = item.bands as GradeBand[];
  return bands[0].minimumPercentage === 0 &&
    bands.every((band, index) => index === 0 || band.minimumPercentage > bands[index - 1].minimumPercentage) &&
    new Set(bands.map(band => band.grade)).size === bands.length;
}
function isGradingSchemeList(value: unknown, offeringId: string): value is GradingSchemeList {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return Array.isArray(result.items) && result.items.length <= 100 && result.items.every(item => isGradingScheme(item, offeringId)) && result.limit === 100;
}


type CourseResultSnapshot = {
  snapshotId: string; courseOfferingId: string; assessmentIds: string[]; assessmentCount: number;
  gradingScheme: { gradingSchemeId: string; version: number; name: string; bands: GradeBand[] } | null;
  items: Array<{ enrollmentId: string; weightedPercentage: number; grade?: string; gradePoint?: number }>;
  createdBy: string; createdAt: string; sourceHash: string;
};
type CourseResultSnapshotList = { items: CourseResultSnapshot[]; limit: 50; hasMore: boolean; nextCursor: string | null };

type PendingReleaseIntent = {
  tenantId: string; courseOfferingId: string; snapshotId: string;
  sourceHash: string; decision: 'RELEASE' | 'SUPERSEDE' | 'REVOKE';
  reason: string; idempotencyKey: string;
};
type ReleasedCourseResults = {
  status: 'NOT_RELEASED' | 'RELEASED' | 'REVOKED';
  courseOfferingId: string;
  releaseEventId: string | null;
  releaseVersion?: number;
  releasedAt?: string;
  releasedBy?: string;
  snapshot: CourseResultSnapshot | null;
};
type CourseResultReleaseEventView = {
  releaseEventId: string; courseOfferingId: string; snapshotId: string; sourceHash: string;
  eventType: 'RELEASE' | 'SUPERSEDE' | 'REVOKE'; previousReleaseEventId?: string;
  actorId: string; membershipId: string; reason: string; occurredAt: string; integrityHash: string;
};
type CourseResultReleaseHistory = {
  items: CourseResultReleaseEventView[]; limit: 50; hasMore: boolean; nextCursor: string | null;
};
function isReleasedCourseResults(value: unknown, offeringId: string): value is ReleasedCourseResults {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (item.courseOfferingId !== offeringId || !['NOT_RELEASED', 'RELEASED', 'REVOKED'].includes(String(item.status))) return false;
  if (item.status === 'NOT_RELEASED') return item.releaseEventId === null && item.snapshot === null;
  if (typeof item.releaseEventId !== 'string' || !UUID.test(item.releaseEventId)) return false;
  if (item.status === 'REVOKED') return item.snapshot === null;
  return typeof item.releaseVersion === 'number' && Number.isInteger(item.releaseVersion) && item.releaseVersion > 0 &&
    typeof item.releasedAt === 'string' && Number.isFinite(Date.parse(item.releasedAt)) &&
    typeof item.releasedBy === 'string' && !!item.releasedBy.trim() &&
    isCourseResultSnapshot(item.snapshot, offeringId);
}
function isCourseResultReleaseEvent(value: unknown, offeringId: string): value is CourseResultReleaseEventView {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return item.courseOfferingId === offeringId &&
    typeof item.releaseEventId === 'string' && UUID.test(item.releaseEventId) &&
    typeof item.snapshotId === 'string' && UUID.test(item.snapshotId) &&
    typeof item.sourceHash === 'string' && /^[a-f0-9]{64}$/.test(item.sourceHash) &&
    ['RELEASE', 'SUPERSEDE', 'REVOKE'].includes(String(item.eventType)) &&
    (item.previousReleaseEventId === undefined || (typeof item.previousReleaseEventId === 'string' && UUID.test(item.previousReleaseEventId))) &&
    typeof item.actorId === 'string' && !!item.actorId.trim() &&
    typeof item.membershipId === 'string' && !!item.membershipId.trim() &&
    typeof item.reason === 'string' && item.reason.length >= 5 && item.reason.length <= 2000 &&
    typeof item.occurredAt === 'string' && Number.isFinite(Date.parse(item.occurredAt)) &&
    typeof item.integrityHash === 'string' && /^[a-f0-9]{64}$/.test(item.integrityHash);
}
function isCourseResultReleaseHistory(value: unknown, offeringId: string): value is CourseResultReleaseHistory {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return result.limit === 50 && typeof result.hasMore === 'boolean' &&
    (result.nextCursor === null || (typeof result.nextCursor === 'string' && UUID.test(result.nextCursor))) &&
    result.hasMore === (result.nextCursor !== null) && Array.isArray(result.items) && result.items.length <= 50 &&
    result.items.every(item => isCourseResultReleaseEvent(item, offeringId)) &&
    new Set((result.items as CourseResultReleaseEventView[]).map(item => item.releaseEventId)).size === result.items.length &&
    (!result.hasMore || (result.items.length > 0 && result.nextCursor === (result.items[result.items.length - 1] as CourseResultReleaseEventView).releaseEventId));
}

function isCourseResultSnapshot(value: unknown, offeringId: string): value is CourseResultSnapshot {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (typeof item.snapshotId !== 'string' || !UUID.test(item.snapshotId) || item.courseOfferingId !== offeringId ||
      !Array.isArray(item.assessmentIds) || item.assessmentIds.length < 1 || item.assessmentIds.length > 200 ||
      !item.assessmentIds.every(id => typeof id === 'string' && UUID.test(id)) ||
      new Set(item.assessmentIds).size !== item.assessmentIds.length ||
      item.assessmentCount !== item.assessmentIds.length ||
      !Array.isArray(item.items) || item.items.length < 1 || item.items.length > 200 ||
      typeof item.createdBy !== 'string' || !item.createdBy.trim() || typeof item.createdAt !== 'string' ||
      typeof item.sourceHash !== 'string' || !/^[a-f0-9]{64}$/.test(item.sourceHash)) return false;
  if (item.gradingScheme !== null) {
    if (!item.gradingScheme || typeof item.gradingScheme !== 'object') return false;
    const scheme = item.gradingScheme as Record<string, unknown>;
    if (typeof scheme.gradingSchemeId !== 'string' || !UUID.test(scheme.gradingSchemeId) ||
        typeof scheme.version !== 'number' || !Number.isInteger(scheme.version) || scheme.version < 1 ||
        typeof scheme.name !== 'string' || !scheme.name.trim() || !Array.isArray(scheme.bands) ||
        scheme.bands.length < 2 || scheme.bands.length > 20 || !scheme.bands.every(isGradeBand)) return false;
  }
  return item.items.every(row => !!row && typeof row === 'object' &&
    typeof (row as { enrollmentId?: unknown }).enrollmentId === 'string' &&
    UUID.test((row as { enrollmentId: string }).enrollmentId) &&
    typeof (row as { weightedPercentage?: unknown }).weightedPercentage === 'number' &&
    Number.isFinite((row as { weightedPercentage: number }).weightedPercentage) &&
    (row as { weightedPercentage: number }).weightedPercentage >= 0 &&
    (row as { weightedPercentage: number }).weightedPercentage <= 100);
}
function isCourseResultSnapshotList(value: unknown, offeringId: string): value is CourseResultSnapshotList {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return result.limit === 50 && typeof result.hasMore === 'boolean' &&
    (result.nextCursor === null || (typeof result.nextCursor === 'string' && UUID.test(result.nextCursor))) &&
    result.hasMore === (result.nextCursor !== null) && Array.isArray(result.items) && result.items.length <= 50 &&
    result.items.every(item => isCourseResultSnapshot(item, offeringId)) &&
    new Set((result.items as CourseResultSnapshot[]).map(item => item.snapshotId)).size === result.items.length &&
    (!result.hasMore || (result.items.length > 0 && result.nextCursor === (result.items[result.items.length - 1] as CourseResultSnapshot).snapshotId));
}


type StudentHistoryResult = { enrollmentId:string; weightedPercentage:number; grade?:string; gradePoint?:number };
type StudentHistorySnapshot = {
 snapshotId:string; courseOfferingId:string; assessmentIds:string[]; assessmentCount:number;
 gradingScheme:{gradingSchemeId:string;version:number;name:string;bands:GradeBand[]}|null;
 items:StudentHistoryResult[]; createdAt:string; sourceHash:string;
 release?:{releaseEventId:string;releaseVersion:number;releasedAt:string};
};
type StudentReleasedHistorySnapshot = StudentHistorySnapshot & {release:{releaseEventId:string;releaseVersion:number;releasedAt:string}};
type StudentReleasedHistoryList = {items:StudentReleasedHistorySnapshot[];limit:100;hasMore:boolean;nextCursor:string|null};
type StudentHistoryList = { items:StudentHistorySnapshot[]; limit:100; hasMore:boolean; nextCursor:string|null };
function isStudentHistoryList(value:unknown):value is StudentHistoryList {
 if(!value||typeof value!=='object')return false;
 const result=value as Record<string,unknown>;
 return result.limit===100&&typeof result.hasMore==='boolean'&&(result.nextCursor===null||(typeof result.nextCursor==='string'&&UUID.test(result.nextCursor)))&&result.hasMore===(result.nextCursor!==null)&&Array.isArray(result.items)&&result.items.length<=100&&
  result.items.every(raw=>{
   if(!raw||typeof raw!=='object')return false;
   const item=raw as Record<string,unknown>;
   if(Object.keys(item).some(key=>!['snapshotId','courseOfferingId','assessmentIds','assessmentCount','gradingScheme','items','createdAt','sourceHash','release'].includes(key)))return false;
   if(typeof item.snapshotId!=='string'||!UUID.test(item.snapshotId)||typeof item.courseOfferingId!=='string'||!UUID.test(item.courseOfferingId)||
      !Array.isArray(item.assessmentIds)||item.assessmentIds.length<1||item.assessmentIds.length>200||
      !item.assessmentIds.every(id=>typeof id==='string'&&UUID.test(id))||new Set(item.assessmentIds).size!==item.assessmentIds.length||
      item.assessmentCount!==item.assessmentIds.length||typeof item.createdAt!=='string'||!Number.isFinite(Date.parse(item.createdAt))||
      typeof item.sourceHash!=='string'||!/^[a-f0-9]{64}$/.test(item.sourceHash)||
      !Array.isArray(item.items)||item.items.length<1||item.items.length>200)return false;
   if(item.release!==undefined){
    if(!item.release||typeof item.release!=='object')return false;
    const release=item.release as Record<string,unknown>;
    if(typeof release.releaseEventId!=='string'||!UUID.test(release.releaseEventId)||typeof release.releaseVersion!=='number'||
      !Number.isInteger(release.releaseVersion)||release.releaseVersion<1||typeof release.releasedAt!=='string'||!Number.isFinite(Date.parse(release.releasedAt)))return false;
   }
   if(item.gradingScheme!==null){
    if(!item.gradingScheme||typeof item.gradingScheme!=='object')return false;
    const scheme=item.gradingScheme as Record<string,unknown>;
    if(typeof scheme.gradingSchemeId!=='string'||!UUID.test(scheme.gradingSchemeId)||typeof scheme.version!=='number'||
      !Number.isInteger(scheme.version)||scheme.version<1||typeof scheme.name!=='string'||!scheme.name.trim()||
      !Array.isArray(scheme.bands)||scheme.bands.length<2||scheme.bands.length>20||!scheme.bands.every(isGradeBand))return false;
   }
   return item.items.every(row=>{
    if(!row||typeof row!=='object')return false;
    const result=row as Record<string,unknown>;
    if(Object.keys(result).some(key=>!['enrollmentId','weightedPercentage','grade','gradePoint'].includes(key)))return false;
    return typeof result.enrollmentId==='string'&&UUID.test(result.enrollmentId)&&
      typeof result.weightedPercentage==='number'&&Number.isFinite(result.weightedPercentage)&&result.weightedPercentage>=0&&result.weightedPercentage<=100&&
      (result.grade===undefined||(typeof result.grade==='string'&&!!result.grade.trim()))&&
      (result.gradePoint===undefined||(typeof result.gradePoint==='number'&&Number.isFinite(result.gradePoint)&&result.gradePoint>=0&&result.gradePoint<=10));
   });
  })&&new Set((result.items as Array<{snapshotId:string}>).map(item=>item.snapshotId)).size===result.items.length;
}
function isStudentReleasedHistoryList(value:unknown):value is StudentReleasedHistoryList {
 if(!isStudentHistoryList(value))return false;
 return value.items.every(item=>item.release!==undefined);
}

type CourseResults = { courseOfferingId: string; assessmentCount: number; gradingScheme?: { gradingSchemeId: string; version: number; name: string } | null; items: Array<{ enrollmentId: string; weightedPercentage: number; grade?: string; gradePoint?: number }>; limit: number };
function isCourseResults(value: unknown, expectedOfferingId: string): value is CourseResults {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return result.courseOfferingId === expectedOfferingId &&
    typeof result.assessmentCount === 'number' && Number.isInteger(result.assessmentCount) &&
    result.assessmentCount > 0 && result.assessmentCount <= 200 &&
    Array.isArray(result.items) && result.items.length <= 200 && result.limit === 200 &&
    result.items.every(item => !!item && typeof item === 'object' &&
      typeof (item as { enrollmentId?: unknown }).enrollmentId === 'string' &&
      UUID.test((item as { enrollmentId: string }).enrollmentId) &&
      typeof (item as { weightedPercentage?: unknown }).weightedPercentage === 'number' &&
      Number.isFinite((item as { weightedPercentage: number }).weightedPercentage) &&
      (item as { weightedPercentage: number }).weightedPercentage >= 0 &&
      (item as { weightedPercentage: number }).weightedPercentage <= 100 &&
      ((item as { grade?: unknown }).grade === undefined || (typeof (item as { grade?: unknown }).grade === 'string' && !!(item as { grade: string }).grade.trim())) &&
      ((item as { gradePoint?: unknown }).gradePoint === undefined || (typeof (item as { gradePoint?: unknown }).gradePoint === 'number' && Number.isFinite((item as { gradePoint: number }).gradePoint) && (item as { gradePoint: number }).gradePoint >= 0 && (item as { gradePoint: number }).gradePoint <= 10))) &&
    (result.gradingScheme === undefined || result.gradingScheme === null ||
      (!!result.gradingScheme && typeof result.gradingScheme === 'object' &&
       typeof (result.gradingScheme as { gradingSchemeId?: unknown }).gradingSchemeId === 'string' &&
       UUID.test((result.gradingScheme as { gradingSchemeId: string }).gradingSchemeId) &&
       typeof (result.gradingScheme as { version?: unknown }).version === 'number' &&
       Number.isInteger((result.gradingScheme as { version: number }).version) &&
       typeof (result.gradingScheme as { name?: unknown }).name === 'string'));
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isAssessment(value: unknown): value is Assessment {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.assessmentId === 'string' && UUID.test(item.assessmentId) &&
    typeof item.courseOfferingId === 'string' && UUID.test(item.courseOfferingId) &&
    typeof item.name === 'string' && typeof item.maxScore === 'number' && Number.isFinite(item.maxScore) &&
    typeof item.weightPercentage === 'number' && Number.isFinite(item.weightPercentage) &&
    ['DRAFT', 'OPEN', 'SUBMITTED', 'APPROVED', 'REJECTED', 'PUBLISHED'].includes(String(item.status)) &&
    typeof item.createdAt === 'string' && typeof item.updatedAt === 'string';
}
function isAssessmentList(value: unknown): value is AssessmentList {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return Array.isArray(result.items) && result.items.length <= 200 &&
    result.items.every(isAssessment) && result.limit === 200;
}

export function GradebookWorkspace({ accessToken }: { accessToken?: string }) {
  const [tenantId, setTenantId] = useState('');
  const [courseOfferingId, setCourseOfferingId] = useState('');
  const [items, setItems] = useState<Assessment[]>([]);
  const [activeAssessment, setActiveAssessment] = useState<Assessment>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [maxScore, setMaxScore] = useState('100');
  const [weight, setWeight] = useState('100');
  const [dueAt, setDueAt] = useState('');
  const [enrollmentId, setEnrollmentId] = useState('');
  const [enrollments, setEnrollments] = useState<string[]>([]);
  const [studentIdentities, setStudentIdentities] = useState<StudentIdentity[]>([]);
  const [resultEntries, setResultEntries] = useState<ResultEntry[]>([]);
  const [courseResults, setCourseResults] = useState<CourseResults>();
  const [resultSnapshots, setResultSnapshots] = useState<CourseResultSnapshot[]>([]);
  const [resultSnapshotsHasMore, setResultSnapshotsHasMore] = useState(false);
  const [resultSnapshotsNextCursor, setResultSnapshotsNextCursor] = useState<string | null>(null);
  const [releasedResults, setReleasedResults] = useState<ReleasedCourseResults>();
  const [releaseHistory, setReleaseHistory] = useState<CourseResultReleaseEventView[]>([]);
  const [releaseHistoryHasMore, setReleaseHistoryHasMore] = useState(false);
  const [releaseHistoryNextCursor, setReleaseHistoryNextCursor] = useState<string | null>(null);
  const [releaseReason, setReleaseReason] = useState('');
  const [historyStudentResourceId, setHistoryStudentResourceId] = useState('');
  const [studentHistory, setStudentHistory] = useState<StudentHistorySnapshot[]>([]);
  const [historyHasMore, setHistoryHasMore] = useState(false);
  const [historyNextCursor, setHistoryNextCursor] = useState<string | null>(null);
  const [releasedStudentHistory, setReleasedStudentHistory] = useState<StudentReleasedHistorySnapshot[]>([]);
  const [releasedHistoryHasMore, setReleasedHistoryHasMore] = useState(false);
  const [releasedHistoryNextCursor, setReleasedHistoryNextCursor] = useState<string | null>(null);
  const [gradingSchemes, setGradingSchemes] = useState<GradingScheme[]>([]);
  const [gradingSchemeName, setGradingSchemeName] = useState('');
  const [gradeBandsJson, setGradeBandsJson] = useState('[{"grade":"F","minimumPercentage":0,"gradePoint":0},{"grade":"A","minimumPercentage":80,"gradePoint":4}]');
  const [moderationNote, setModerationNote] = useState('');
  const [score, setScore] = useState('');
  const [scoreHistory, setScoreHistory] = useState<GradeScoreHistoryEntry[]>([]);
  const [scoreHistoryLoadedFor, setScoreHistoryLoadedFor] = useState('');
  const [scoreHistoryLoading, setScoreHistoryLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const releaseScopeRef = useRef({ tenantId: '', courseOfferingId: '' });
  const releasedHistoryScopeRef = useRef({ tenantId: '', studentResourceId: '' });
  const scoreHistoryScopeRef = useRef({ tenantId: '', courseOfferingId: '', assessmentId: '', enrollmentId: '' });
  const scoreHistorySequenceRef = useRef(0);
  const pendingReleaseIntentRef = useRef<PendingReleaseIntent | null>(null);
  const isCurrentReleaseScope = (tenant: string, offeringId: string) =>
    releaseScopeRef.current.tenantId.trim() === tenant && releaseScopeRef.current.courseOfferingId.trim() === offeringId;
  const isCurrentReleasedHistoryScope = (tenant: string, studentId: string) =>
    releasedHistoryScopeRef.current.tenantId.trim() === tenant && releasedHistoryScopeRef.current.studentResourceId.trim() === studentId;

  const request = async (path: string, method = 'GET', body?: Record<string, unknown>) => {
    if (!accessToken) throw new Error('A verified OIDC session is required.');
    if (!tenantId.trim() || tenantId.trim().length > 128) throw new Error('Enter a valid tenant identifier.');
    const response = await fetch(path, {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-Tenant-ID': tenantId.trim(),
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (response.status === 401 || response.status === 403) throw new Error('Access denied. Verify tenant membership and the academic gradebook permission.');
    if (response.status === 503) throw new Error('The academic operation is unavailable because authorization or audit evidence could not be verified.');
    if (!response.ok) {
      const result = await response.json().catch(() => null) as { message?: unknown } | null;
      throw new Error(typeof result?.message === 'string' ? result.message : `Academic gradebook request failed (${response.status}).`);
    }
    return response.json() as Promise<unknown>;
  };

  const loadAssessments = async () => {
    setBusy(true); setError(''); setNotice(''); setItems([]); setActiveAssessment(undefined);
    try {
      if (!UUID.test(courseOfferingId.trim())) throw new Error('Enter a valid course-offering identifier.');
      const result = await request(`/api/academic/gradebook/offerings/${encodeURIComponent(courseOfferingId.trim())}/assessments`);
      if (!isAssessmentList(result)) throw new Error('The gradebook API returned an invalid assessment list.');
      setItems(result.items);
      setNotice(`Loaded ${result.items.length} assessment(s). Draft and open states are shown exactly as stored.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load assessments.'); }
    finally { setBusy(false); }
  };

  const loadRoster = async () => {
    setBusy(true); setError(''); setNotice(''); setEnrollments([]); setStudentIdentities([]);
    try {
      if (!UUID.test(courseOfferingId.trim())) throw new Error('Enter a valid course-offering identifier.');
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) + '/enrollments');
      if (!result || typeof result !== 'object' || !Array.isArray((result as {items?:unknown}).items) ||
          (result as {items:unknown[]}).items.length > 200 ||
          (result as {items:unknown[]}).items.some(item => !item || typeof item !== 'object' ||
            typeof (item as {enrollmentId?:unknown}).enrollmentId !== 'string' ||
            !UUID.test((item as {enrollmentId:string}).enrollmentId) ) ||
          (result as {limit?:unknown}).limit !== 200) throw new Error('The gradebook API returned an invalid enrolment roster.');
      const ids=(result as {items:Array<{enrollmentId:string}>}).items.map(item=>item.enrollmentId);
      setEnrollments(ids);
      setNotice('Loaded ' + ids.length + ' active enrolment(s) for this course offering.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load the enrolment roster.'); }
    finally { setBusy(false); }
  };





  const loadStudentIdentities = async () => {
    setBusy(true); setError(''); setNotice(''); setStudentIdentities([]);
    try {
      const offeringId = courseOfferingId.trim();
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/student-identities');
      if (!isStudentIdentityList(result)) throw new Error('The student identity API returned an invalid roster projection.');
      setStudentIdentities(result.items);
      setEnrollments(result.items.map(item => item.enrollmentId));
      const linked = result.items.filter(item => item.student !== null).length;
      setNotice('Loaded ' + result.items.length + ' roster identity row(s); ' + linked + ' have a verified student link and ' + (result.items.length - linked) + ' remain unlinked.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load student identities.'); }
    finally { setBusy(false); }
  };


  const loadStudentAcademicHistory = async (append = false) => {
    setBusy(true); setError(''); setNotice('');
    if (!append) { setStudentHistory([]); setHistoryHasMore(false); setHistoryNextCursor(null); }
    try {
      const studentId=historyStudentResourceId.trim();
      if(!UUID.test(studentId))throw new Error('Enter a valid student-resource identifier.');
      if(append&&!historyNextCursor)throw new Error('Load the first history page before requesting more history.');
      const path='/api/academic/gradebook/students/'+encodeURIComponent(studentId)+'/result-history'+(append?'?cursor='+encodeURIComponent(historyNextCursor as string):'');
      const result=await request(path);
      if(!isStudentHistoryList(result))throw new Error('The student academic-history API returned an invalid response.');
      setStudentHistory(current=>append?[...current,...result.items.filter(item=>!current.some(existing=>existing.snapshotId===item.snapshotId))]:result.items);
      setHistoryHasMore(result.hasMore);
      setHistoryNextCursor(result.nextCursor);
      setNotice('Loaded '+result.items.length+' additional integrity-verified academic-history snapshot(s).');
    }catch(cause){setError(cause instanceof Error?cause.message:'Unable to load student academic history.');}
    finally{setBusy(false);}
  };

  const loadStudentReleasedResultHistory = async (append = false) => {
    setBusy(true); setError(''); setNotice('');
    if (!append) { setReleasedStudentHistory([]); setReleasedHistoryHasMore(false); setReleasedHistoryNextCursor(null); }
    try {
      const studentId = historyStudentResourceId.trim();
      const requestedTenant = tenantId.trim();
      if (!UUID.test(studentId)) throw new Error('Enter a valid student-resource identifier.');
      releasedHistoryScopeRef.current = { tenantId: requestedTenant, studentResourceId: studentId };
      if (append && !releasedHistoryNextCursor) throw new Error('Load the first released-result history page before requesting more.');
      const path = '/api/academic/gradebook/students/' + encodeURIComponent(studentId) + '/released-result-history' +
        (append ? '?cursor=' + encodeURIComponent(releasedHistoryNextCursor as string) : '');
      const result = await request(path);
      if (!isCurrentReleasedHistoryScope(requestedTenant, studentId)) return;
      if (!isStudentReleasedHistoryList(result)) throw new Error('The released student-result API returned an invalid response.');
      setReleasedStudentHistory(current => append ? [...current, ...result.items.filter(item => !current.some(existing => existing.snapshotId === item.snapshotId))] : result.items);
      setReleasedHistoryHasMore(result.hasMore);
      setReleasedHistoryNextCursor(result.nextCursor);
      setNotice('Loaded ' + result.items.length + ' currently released student-result snapshot(s).');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load released student results.'); }
    finally { setBusy(false); }
  };

  const loadCourseResultSnapshots = async (append = false) => {
    setBusy(true); setError(''); setNotice('');
    if (!append) { setResultSnapshots([]); setResultSnapshotsHasMore(false); setResultSnapshotsNextCursor(null); }
    try {
      const offeringId = courseOfferingId.trim();
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      if (append && !resultSnapshotsNextCursor) throw new Error('Load the first snapshot-history page before requesting more.');
      const path='/api/academic/gradebook/offerings/'+encodeURIComponent(offeringId)+'/results/snapshots'+(append?'?cursor='+encodeURIComponent(resultSnapshotsNextCursor as string):'');
      const result = await request(path);
      if (!isCourseResultSnapshotList(result, offeringId)) throw new Error('The result snapshot API returned an invalid response.');
      setResultSnapshots(current => append ? [...current, ...result.items.filter(item => !current.some(existing => existing.snapshotId === item.snapshotId))] : result.items);
      setResultSnapshotsHasMore(result.hasMore);
      setResultSnapshotsNextCursor(result.nextCursor);
      setNotice('Loaded ' + result.items.length + ' integrity-verified immutable result snapshot(s).');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load result snapshots.'); }
    finally { setBusy(false); }
  };


  const loadReleasedCourseResults = async () => {
    setBusy(true); setError(''); setNotice('');
    const tenant = tenantId.trim();
    const offeringId = courseOfferingId.trim();
    try {
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      setReleasedResults(undefined);
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/results/released');
      if (!isCurrentReleaseScope(tenant, offeringId)) return;
      if (!isReleasedCourseResults(result, offeringId)) throw new Error('The released-results API returned an invalid response.');
      setReleasedResults(result);
      setNotice('Loaded institutional result-release state: ' + result.status + '.');
    } catch (cause) {
      if (isCurrentReleaseScope(tenant, offeringId)) setError(cause instanceof Error ? cause.message : 'Unable to load institutional release state.');
    } finally { setBusy(false); }
  };

  const loadCourseResultReleaseHistory = async (append = false) => {
    setBusy(true); setError(''); setNotice('');
    if (!append) { setReleaseHistory([]); setReleaseHistoryHasMore(false); setReleaseHistoryNextCursor(null); }
    const tenant = tenantId.trim();
    const offeringId = courseOfferingId.trim();
    try {
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      if (append && !releaseHistoryNextCursor) throw new Error('Load the first release-history page before requesting more.');
      const path = '/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/results/release-history' +
        (append ? '?cursor=' + encodeURIComponent(releaseHistoryNextCursor as string) : '');
      const result = await request(path);
      if (!isCurrentReleaseScope(tenant, offeringId)) return;
      if (!isCourseResultReleaseHistory(result, offeringId)) throw new Error('The release-history API returned an invalid response.');
      setReleaseHistory(current => append ? [...current, ...result.items.filter(item => !current.some(existing => existing.releaseEventId === item.releaseEventId))] : result.items);
      setReleaseHistoryHasMore(result.hasMore);
      setReleaseHistoryNextCursor(result.nextCursor);
      setNotice('Loaded ' + result.items.length + ' integrity-verified institutional release event(s).');
    } catch (cause) {
      if (isCurrentReleaseScope(tenant, offeringId)) setError(cause instanceof Error ? cause.message : 'Unable to load institutional release history.');
    } finally { setBusy(false); }
  };

  const transitionCourseResultRelease = async (snapshot: CourseResultSnapshot, decision: 'RELEASE' | 'SUPERSEDE' | 'REVOKE') => {
    setBusy(true); setError(''); setNotice('');
    const tenant = tenantId.trim();
    const offeringId = courseOfferingId.trim();
    const scopeIsCurrent = () => isCurrentReleaseScope(tenant, offeringId);
    try {
      if (!UUID.test(offeringId) || snapshot.courseOfferingId !== offeringId) throw new Error('The selected snapshot does not belong to the current course offering.');
      const reason = releaseReason.trim();
      if (reason.length < 5 || reason.length > 2000) throw new Error('Enter a release decision reason between 5 and 2000 characters.');
      const pending = pendingReleaseIntentRef.current;
      const sameIntent = pending && pending.tenantId === tenant && pending.courseOfferingId === offeringId &&
        pending.snapshotId === snapshot.snapshotId && pending.sourceHash === snapshot.sourceHash &&
        pending.decision === decision && pending.reason === reason;
      const idempotencyKey = sameIntent ? pending.idempotencyKey : crypto.randomUUID();
      pendingReleaseIntentRef.current = {
        tenantId: tenant, courseOfferingId: offeringId, snapshotId: snapshot.snapshotId,
        sourceHash: snapshot.sourceHash, decision, reason, idempotencyKey,
      };
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) +
        '/results/snapshots/' + encodeURIComponent(snapshot.snapshotId) + '/release', 'POST',
        { decision, reason, idempotencyKey });
      if (!scopeIsCurrent()) return;
      if (!isCourseResultReleaseEvent(result, offeringId) || result.snapshotId !== snapshot.snapshotId || result.eventType !== decision ||
          result.sourceHash !== snapshot.sourceHash) throw new Error('The institutional release API returned an invalid decision record.');
      pendingReleaseIntentRef.current = null;
      setReleaseHistory(current => [result, ...current.filter(item => item.releaseEventId !== result.releaseEventId)].slice(0, 50));
      setReleaseReason('');
      setNotice('Institutional result decision ' + decision + ' committed with immutable release-event evidence.');
      try {
        const [current, history] = await Promise.all([
          request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/results/released'),
          request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/results/release-history'),
        ]);
        if (!scopeIsCurrent()) return;
        if (!isReleasedCourseResults(current, offeringId) || !isCourseResultReleaseHistory(history, offeringId))
          throw new Error('The refreshed release evidence failed response validation.');
        setReleasedResults(current);
        setReleaseHistory(history.items);
        setReleaseHistoryHasMore(history.hasMore);
        setReleaseHistoryNextCursor(history.nextCursor);
      } catch (refreshCause) {
        if (scopeIsCurrent()) {
          setReleasedResults(undefined);
          setError('The institutional decision was committed, but refreshing its current state and history failed: ' +
            (refreshCause instanceof Error ? refreshCause.message : 'unknown refresh error') + ' Reload release state and history.');
        }
      }
    } catch (cause) {
      if (scopeIsCurrent()) setError(cause instanceof Error ? cause.message : 'Unable to record the institutional result decision.');
    } finally { setBusy(false); }
  };

  const createCourseResultSnapshot = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      const offeringId = courseOfferingId.trim();
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/results/snapshots', 'POST');
      if (!isCourseResultSnapshot(result, offeringId)) throw new Error('The result snapshot API returned an invalid created snapshot.');
      setResultSnapshots(current => [result, ...current.filter(item => item.snapshotId !== result.snapshotId)].slice(0, 50));
      setNotice('Immutable result snapshot ' + result.snapshotId + ' created with source integrity hash ' + result.sourceHash + '.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to create result snapshot.'); }
    finally { setBusy(false); }
  };

  const loadGradingSchemes = async () => {
    setBusy(true); setError(''); setNotice(''); setGradingSchemes([]);
    try {
      const offeringId = courseOfferingId.trim();
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/grading-schemes');
      if (!isGradingSchemeList(result, offeringId)) throw new Error('The grading-scheme API returned an invalid response.');
      setGradingSchemes(result.items);
      setNotice('Loaded ' + result.items.length + ' immutable grading-scheme version(s). Scheme status is shown exactly as stored; only one version may be ACTIVE per course offering.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load grading schemes.'); }
    finally { setBusy(false); }
  };


  const changeGradingSchemeStatus = async (scheme: GradingScheme, action: 'activate' | 'retire') => {
    setBusy(true); setError(''); setNotice('');
    try {
      const offeringId = courseOfferingId.trim();
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/grading-schemes/' +
        encodeURIComponent(scheme.gradingSchemeId) + '/' + action, 'POST');
      await loadGradingSchemes();
      setNotice(action === 'activate' ? 'Grading scheme activated. Any previously active version was retired atomically.' : 'Active grading scheme retired.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to change grading-scheme status.'); }
    finally { setBusy(false); }
  };

  const createGradingScheme = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      const offeringId = courseOfferingId.trim();
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      if (!gradingSchemeName.trim()) throw new Error('Enter a grading-scheme name.');
      let bands: unknown;
      try { bands = JSON.parse(gradeBandsJson); } catch { throw new Error('Grade bands must be valid JSON.'); }
      if (!Array.isArray(bands) || bands.length < 2 || bands.length > 20 || !bands.every(isGradeBand) ||
          bands[0].minimumPercentage !== 0 ||
          bands.some((band, index) => index > 0 && band.minimumPercentage <= bands[index - 1].minimumPercentage) ||
          new Set(bands.map(band => band.grade)).size !== bands.length)
        throw new Error('Provide 2–20 grade bands with unique labels, ascending thresholds starting at 0, and grade points from 0 to 10.');
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/grading-schemes',
        'POST', { name: gradingSchemeName.trim(), bands });
      if (!isGradingScheme(result, offeringId)) throw new Error('The grading-scheme API returned an invalid created version.');
      setGradingSchemeName('');
      await loadGradingSchemes();
      setNotice('Grading scheme version ' + result.version + ' saved as immutable DRAFT. It is not active and has not been applied to results.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to create grading scheme.'); }
    finally { setBusy(false); }
  };

  const loadCourseResults = async () => {
    setBusy(true); setError(''); setNotice(''); setCourseResults(undefined);
    try {
      const offeringId = courseOfferingId.trim();
      if (!UUID.test(offeringId)) throw new Error('Enter a valid course-offering identifier.');
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(offeringId) + '/results');
      if (!isCourseResults(result, offeringId)) throw new Error('The gradebook API returned invalid weighted course results.');
      setCourseResults(result);
      setNotice('Calculated weighted results for ' + result.items.length + ' active enrolment(s) from ' + result.assessmentCount + ' published assessment(s).' + (result.gradingScheme ? ' Mapped using ' + result.gradingScheme.name + ' version ' + result.gradingScheme.version + '.' : ' No active grading scheme; percentages only.'));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to calculate course results.'); }
    finally { setBusy(false); }
  };

  const createAssessment = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      if (!name.trim()) throw new Error('Enter an assessment name.');
      const result = await request(`/api/academic/gradebook/offerings/${encodeURIComponent(courseOfferingId.trim())}/assessments`, 'POST', {
        name: name.trim(), description: description.trim(), maxScore: Number(maxScore),
        weightPercentage: Number(weight), ...(dueAt ? { dueAt: new Date(dueAt).toISOString() } : {}),
      });
      if (!isAssessment(result)) throw new Error('The gradebook API returned an invalid assessment.');
      setName(''); setDescription(''); setDueAt('');
      await loadAssessments();
      setNotice('Assessment saved as DRAFT. It is not available for score entry until an authorized user opens it.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to create assessment.'); }
    finally { setBusy(false); }
  };

  const openAssessment = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request(`/api/academic/gradebook/offerings/${encodeURIComponent(courseOfferingId.trim())}/assessments/${encodeURIComponent(assessment.assessmentId)}/open`, 'POST');
      await loadAssessments();
      setNotice('Assessment opened. Draft score entry is now available to users with the required permission.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to open assessment.'); }
    finally { setBusy(false); }
  };

  const loadEntries = async (assessment: Assessment) => {
    scoreHistorySequenceRef.current += 1;
    scoreHistoryScopeRef.current = { tenantId: tenantId.trim(), courseOfferingId: courseOfferingId.trim(), assessmentId: assessment.assessmentId, enrollmentId: '' };
    setScoreHistory([]); setScoreHistoryLoadedFor(''); setScoreHistoryLoading(false);
    setBusy(true); setError(''); setNotice(''); setResultEntries([]); setActiveAssessment(assessment);
    try {
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(assessment.assessmentId) + '/entries');
      if (!result || typeof result !== 'object' || !Array.isArray((result as {items?:unknown}).items) ||
          (result as {items:unknown[]}).items.length > 200 ||
          (result as {items:unknown[]}).items.some(item => !item || typeof item !== 'object' ||
            typeof (item as {enrollmentId?:unknown}).enrollmentId !== 'string' ||
            !UUID.test((item as {enrollmentId:string}).enrollmentId) ||
            typeof (item as {score?:unknown}).score !== 'number' || !Number.isFinite((item as {score:number}).score) ||
            typeof (item as {updatedAt?:unknown}).updatedAt !== 'string') ||
          (result as {limit?:unknown}).limit !== 200) throw new Error('The gradebook API returned invalid result entries.');
      const entries=(result as {items:ResultEntry[]}).items;
      setResultEntries(entries);
      setNotice('Loaded ' + entries.length + ' result entry record(s).');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to load result entries.'); }
    finally { setBusy(false); }
  };

  const submitAssessment = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(assessment.assessmentId) + '/submit', 'POST');
      await loadAssessments();
      setNotice('Assessment submitted for independent moderation. Draft score editing is locked.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to submit assessment.'); }
    finally { setBusy(false); }
  };

  const moderateAssessment = async (decision: 'APPROVE' | 'REJECT') => {
    if (!activeAssessment) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(activeAssessment.assessmentId) + '/moderate', 'POST',
        { decision, ...(moderationNote.trim() ? { note: moderationNote.trim() } : {}) });
      await loadAssessments();
      setModerationNote('');
      setNotice(decision === 'APPROVE' ? 'Assessment independently approved. Publication is a separate permission-controlled action.' : 'Assessment rejected with the moderation reason recorded. An authorized user may reopen it for revision.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to moderate assessment.'); }
    finally { setBusy(false); }
  };

  const publishAssessment = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(assessment.assessmentId) + '/publish', 'POST');
      await loadAssessments();
      setNotice('Results published after independent approval.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to publish results.'); }
    finally { setBusy(false); }
  };

  const reopenAssessment = async (assessment: Assessment) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request('/api/academic/gradebook/offerings/' + encodeURIComponent(courseOfferingId.trim()) +
        '/assessments/' + encodeURIComponent(assessment.assessmentId) + '/reopen', 'POST');
      await loadAssessments();
      setNotice('Rejected assessment reopened for authorized revision.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to reopen assessment.'); }
    finally { setBusy(false); }
  };

  const saveDraftScore = async () => {
    if (!activeAssessment) return;
    setBusy(true); setError(''); setNotice('');
    try {
      if (!UUID.test(enrollmentId.trim())) throw new Error('Enter a valid enrolment identifier.');
      if (score.trim() === '' || !Number.isFinite(Number(score)) || Number(score) < 0) throw new Error('Enter a valid non-negative score.');
      await request(`/api/academic/gradebook/offerings/${encodeURIComponent(courseOfferingId.trim())}/assessments/${encodeURIComponent(activeAssessment.assessmentId)}/enrollments/${encodeURIComponent(enrollmentId.trim())}/score`, 'PUT', { score: Number(score) });
      setNotice('Draft score saved and audited. It is not a published result.');
      setScoreHistory([]);
      setScoreHistoryLoadedFor('');
      setScore('');
      
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save draft score.'); }
    finally { setBusy(false); }
  };

  const loadScoreHistory = async () => {
    if (!activeAssessment || !UUID.test(enrollmentId.trim()) ||
        !UUID.test(courseOfferingId.trim()) || !tenantId.trim()) {
      setError('Select an active assessment and enrolment before viewing score history.');
      return;
    }
    const target = {
      tenantId: tenantId.trim(), courseOfferingId: courseOfferingId.trim(),
      assessmentId: activeAssessment.assessmentId, enrollmentId: enrollmentId.trim(),
    };
    scoreHistoryScopeRef.current = target;
    const sequence = ++scoreHistorySequenceRef.current;
    setScoreHistoryLoading(true);
    setError('');
    try {
      const result = await request('/api/academic/gradebook/offerings/' + encodeURIComponent(target.courseOfferingId) +
        '/assessments/' + encodeURIComponent(target.assessmentId) +
        '/enrollments/' + encodeURIComponent(target.enrollmentId) + '/score-history');
      const current = scoreHistoryScopeRef.current;
      if (sequence !== scoreHistorySequenceRef.current || current.tenantId !== target.tenantId ||
          current.courseOfferingId !== target.courseOfferingId || current.assessmentId !== target.assessmentId ||
          current.enrollmentId !== target.enrollmentId) return;
      if (!isGradeScoreHistoryList(result, target.courseOfferingId, target.assessmentId, target.enrollmentId)) {
        throw new Error('The score history API returned invalid or mismatched records.');
      }
      setScoreHistory(result.items);
      setScoreHistoryLoadedFor([target.tenantId,target.courseOfferingId,target.assessmentId,target.enrollmentId].join(':'));
      setNotice('Loaded ' + result.items.length + ' immutable score revision record(s).');
    } catch (cause) {
      if (sequence !== scoreHistorySequenceRef.current) return;
      setScoreHistory([]);
      setScoreHistoryLoadedFor('');
      setError(cause instanceof Error ? cause.message : 'Unable to load score history.');
    } finally {
      if (sequence === scoreHistorySequenceRef.current) setScoreHistoryLoading(false);
    }
  };

  const studentIdentityByEnrollment = new Map(studentIdentities.map(item => [item.enrollmentId, item.student]));

  return (
    <main className="mac-shell">
      <PageHeader
        eyebrow="ULMS · Academic workspace"
        title="Grade entry and assessment"
        description="Configure course assessments and record draft marks within a verified tenant and course offering."
        status={accessToken ? <StatusBadge variant="success">Authenticated session</StatusBadge> : <StatusBadge variant="warning">Sign-in required</StatusBadge>}
        actions={<button type="button" onClick={() => void loadAssessments()} disabled={busy || !accessToken}>Refresh gradebook</button>}
      />
      {!accessToken && <FeedbackPanel kind="denied" title="Institution sign-in required" message="Sign in with the institution identity provider before accessing the gradebook." />}
      {error && <FeedbackPanel kind="error" title="Gradebook request failed" message={error} />}
      {notice && <FeedbackPanel kind="info" title="Gradebook update" message={notice} />}
      <SectionCard title="Academic scope" description="The tenant selector is verified by the API against your active membership. The course offering is resolved from the trusted institutional resource registry.">
        <FormField id="gradebook-tenant" label="Tenant identifier">
          <input value={tenantId} onChange={event => { releaseScopeRef.current = { tenantId: event.target.value, courseOfferingId }; pendingReleaseIntentRef.current = null; releasedHistoryScopeRef.current = { tenantId: event.target.value, studentResourceId: historyStudentResourceId }; setTenantId(event.target.value); scoreHistorySequenceRef.current += 1; scoreHistoryScopeRef.current = { tenantId: event.target.value, courseOfferingId, assessmentId: '', enrollmentId: '' }; setScoreHistory([]); setScoreHistoryLoadedFor(''); setScoreHistoryLoading(false); setItems([]); setEnrollments([]); setStudentIdentities([]); setResultEntries([]); setCourseResults(undefined); setResultSnapshots([]); setResultSnapshotsHasMore(false); setResultSnapshotsNextCursor(null); setGradingSchemes([]); setActiveAssessment(undefined); setEnrollmentId(''); setHistoryStudentResourceId(''); setStudentHistory([]); setHistoryHasMore(false); setHistoryNextCursor(null); setReleasedStudentHistory([]); setReleasedHistoryHasMore(false); setReleasedHistoryNextCursor(null); setReleasedResults(undefined); setReleaseHistory([]); setReleaseHistoryHasMore(false); setReleaseHistoryNextCursor(null); setReleaseReason(''); }} maxLength={128} autoComplete="off" />
        </FormField>
        <FormField id="gradebook-course-offering" label="Course-offering identifier">
          <input value={courseOfferingId} onChange={event => { releaseScopeRef.current = { tenantId, courseOfferingId: event.target.value }; pendingReleaseIntentRef.current = null; setCourseOfferingId(event.target.value); scoreHistorySequenceRef.current += 1; scoreHistoryScopeRef.current = { tenantId, courseOfferingId: event.target.value, assessmentId: '', enrollmentId: '' }; setScoreHistory([]); setScoreHistoryLoadedFor(''); setScoreHistoryLoading(false); setItems([]); setEnrollments([]); setStudentIdentities([]); setResultEntries([]); setActiveAssessment(undefined); setEnrollmentId(''); setCourseResults(undefined); setResultSnapshots([]); setResultSnapshotsHasMore(false); setResultSnapshotsNextCursor(null); setGradingSchemes([]); setReleasedResults(undefined); setReleaseHistory([]); setReleaseHistoryHasMore(false); setReleaseHistoryNextCursor(null); setReleaseReason(''); }} maxLength={36} autoComplete="off" />
        </FormField>
        <div className="mac-actions"><button type="button" onClick={() => void loadAssessments()} disabled={busy || !accessToken}>Load assessments</button><button type="button" onClick={() => void loadCourseResults()} disabled={busy || !accessToken}>Calculate weighted course results</button></div>
      </SectionCard>

      <section className="mac-panel" aria-labelledby="student-academic-history-title">
        <h2 id="student-academic-history-title">Student academic history</h2>
        <p className="mac-muted">Staff-facing, separately permission-controlled history from integrity-verified immutable result snapshots. This is not student self-service and does not publish or release results.</p>
        <label className="mac-field">Student resource identifier<input value={historyStudentResourceId} onChange={event=>{releasedHistoryScopeRef.current = { tenantId, studentResourceId: event.target.value };setHistoryStudentResourceId(event.target.value);setStudentHistory([]);setHistoryHasMore(false);setHistoryNextCursor(null);setReleasedStudentHistory([]);setReleasedHistoryHasMore(false);setReleasedHistoryNextCursor(null);}} maxLength={36} autoComplete="off"/></label>
        <div className="mac-actions"><button type="button" disabled={busy||!accessToken} onClick={()=>void loadStudentAcademicHistory()}>Load student academic history</button></div>
        {studentHistory.length>0?<div className="mac-dataset-list">{studentHistory.map(snapshot=><article className="mac-dataset" key={snapshot.snapshotId}>
          <div className="mac-dataset-top"><div><h3>Result snapshot</h3><p className="mac-muted">Created {new Date(snapshot.createdAt).toLocaleString()}</p></div><span className="mac-count">{snapshot.items.length} result row(s)</span></div>
          <p className="mac-id">Course offering: {snapshot.courseOfferingId}</p>
          {snapshot.gradingScheme&&<p className="mac-muted">{snapshot.gradingScheme.name} · version {snapshot.gradingScheme.version}</p>}
          <DataTable caption="Student academic-history result entries" columns={[
            { key: 'enrollment', header: 'Enrolment ID', render: item => item.enrollmentId },
            { key: 'percentage', header: 'Weighted result', render: item => item.weightedPercentage.toFixed(2) + '%', align: 'right' },
            { key: 'grade', header: 'Grade', render: item => item.grade ?? '—' },
            { key: 'grade-point', header: 'Grade point', render: item => item.gradePoint === undefined ? '—' : item.gradePoint, align: 'right' },
          ]} rows={snapshot.items} rowKey={item => item.enrollmentId} />
          <p className="mac-id">Snapshot ID: {snapshot.snapshotId}</p><p className="mac-id">SHA-256: {snapshot.sourceHash}</p>
        </article>)}</div>:<p className="mac-muted">No student academic-history snapshots loaded.</p>}
        {historyHasMore&&<div className="mac-actions"><button type="button" disabled={busy||!accessToken||!historyNextCursor} onClick={()=>void loadStudentAcademicHistory(true)}>Load more academic history</button></div>}
        <div className="mac-divider" />
        <h3>Currently released results</h3>
        <p className="mac-muted">Only the exact current institutional release is shown. Revoked, superseded and unreleased snapshots are excluded. This remains a staff-authorized view, not student self-service.</p>
        <div className="mac-actions"><button type="button" disabled={busy||!accessToken} onClick={()=>void loadStudentReleasedResultHistory()}>Load currently released results</button></div>
        {releasedStudentHistory.length>0?<div className="mac-dataset-list">{releasedStudentHistory.map(snapshot=><article className="mac-dataset" key={snapshot.snapshotId}>
          <div className="mac-dataset-top"><div><h4>Currently released result</h4><p className="mac-muted">Released {new Date(snapshot.release.releasedAt).toLocaleString()} · release version {snapshot.release.releaseVersion}</p></div><span className="mac-count">{snapshot.items.length} result row(s)</span></div>
          <p className="mac-id">Course offering: {snapshot.courseOfferingId}</p>
          {snapshot.gradingScheme&&<p className="mac-muted">{snapshot.gradingScheme.name} · version {snapshot.gradingScheme.version}</p>}
          <DataTable caption="Currently released result entries" columns={[
            { key: 'enrollment', header: 'Enrolment ID', render: item => item.enrollmentId },
            { key: 'percentage', header: 'Weighted result', render: item => item.weightedPercentage.toFixed(2) + '%', align: 'right' },
            { key: 'grade', header: 'Grade', render: item => item.grade ?? '—' },
            { key: 'grade-point', header: 'Grade point', render: item => item.gradePoint === undefined ? '—' : item.gradePoint, align: 'right' },
          ]} rows={snapshot.items} rowKey={item => item.enrollmentId} />
          <p className="mac-id">Release event: {snapshot.release.releaseEventId}</p><p className="mac-id">Snapshot ID: {snapshot.snapshotId}</p><p className="mac-id">SHA-256: {snapshot.sourceHash}</p>
        </article>)}</div>:<p className="mac-muted">No currently released student-result snapshots loaded.</p>}
        {releasedHistoryHasMore&&<div className="mac-actions"><button type="button" disabled={busy||!accessToken||!releasedHistoryNextCursor} onClick={()=>void loadStudentReleasedResultHistory(true)}>Load more released results</button></div>}
      </section>
      {courseOfferingId && <section className="mac-panel" aria-labelledby="gradebook-roster-title">
        <div className="mac-section-heading"><div><h2 id="gradebook-roster-title">Active course roster</h2><p className="mac-muted">Only active enrolments linked to this course offering are returned.</p></div>
          <div className="mac-actions"><button type="button" disabled={busy || !accessToken} onClick={() => void loadRoster()}>Load roster</button><button type="button" disabled={busy || !accessToken} onClick={() => void loadStudentIdentities()}>Load student identities</button></div></div>
        {enrollments.length > 0 ? <DataTable
          caption="Active course enrolments"
          columns={[
            { key: 'enrollment', header: 'Enrolment identifier', render: id => <span className="mac-id">{id}</span> },
            { key: 'student', header: 'Verified student identity', render: id => { const identity = studentIdentityByEnrollment.get(id); return studentIdentities.length === 0 ? 'Not loaded' : identity?.displayName ?? 'No verified identity linked'; } },
            { key: 'student-number', header: 'Student number', render: id => studentIdentityByEnrollment.get(id)?.studentNumber ?? '—' },
            { key: 'actions', header: 'Actions', render: id => activeAssessment?.status === 'OPEN'
              ? <button type="button" disabled={busy} onClick={() => { scoreHistorySequenceRef.current += 1; scoreHistoryScopeRef.current = { tenantId, courseOfferingId, assessmentId: activeAssessment?.assessmentId ?? '', enrollmentId: id }; setScoreHistory([]); setScoreHistoryLoadedFor(''); setScoreHistoryLoading(false); setEnrollmentId(id); }}>Select for draft score</button>
              : <span className="mac-muted">Select an open assessment to enter marks</span> },
          ]}
          rows={enrollments}
          rowKey={id => id}
        /> : <FeedbackPanel kind="empty" title="No active enrolments" message="The roster has not been loaded or no active enrolments were returned for this course offering." />}
      </section>}

      {courseOfferingId && <section className="mac-panel" aria-labelledby="grading-scheme-title">
        <div className="mac-section-heading"><div><h2 id="grading-scheme-title">Institutional grading schemes</h2><p className="mac-muted">Versioned grading scales for this course offering. New versions are immutable drafts; no default scale is assumed.</p></div><button type="button" disabled={busy || !accessToken} onClick={() => void loadGradingSchemes()}>Load grading schemes</button></div>
        {gradingSchemes.length > 0 ? <div className="mac-dataset-list">{gradingSchemes.map(scheme => <article className="mac-dataset" key={scheme.gradingSchemeId}>
          <div className="mac-dataset-top"><div><h3>{scheme.name}</h3><p className="mac-muted">Version {scheme.version}</p></div><span className="mac-status-pill">{scheme.status}</span></div>
          <div className="mac-actions">
            {scheme.status === 'DRAFT' && <button type="button" disabled={busy || !accessToken} onClick={() => void changeGradingSchemeStatus(scheme, 'activate')}>Activate version</button>}
            {scheme.status === 'ACTIVE' && <button type="button" disabled={busy || !accessToken} onClick={() => void changeGradingSchemeStatus(scheme, 'retire')}>Retire active version</button>}
          </div>
          <DataTable caption="Institutional grading bands" columns={[
            { key: 'grade', header: 'Grade', render: band => band.grade },
            { key: 'minimum', header: 'Minimum percentage', render: band => band.minimumPercentage + '%', align: 'right' },
            { key: 'points', header: 'Grade point', render: band => band.gradePoint, align: 'right' },
          ]} rows={scheme.bands} rowKey={band => band.grade} />
        </article>)}</div> : <p className="mac-muted">No grading schemes loaded for this course offering.</p>}
        <h3>Create grading-scheme version</h3>
        <label className="mac-field">Grading-scheme name<input value={gradingSchemeName} onChange={event => setGradingSchemeName(event.target.value)} maxLength={120}/></label>
        <label className="mac-field">Grade bands (JSON)<textarea value={gradeBandsJson} onChange={event => setGradeBandsJson(event.target.value)} rows={5} spellCheck={false}/></label>
        <p className="mac-muted">Use 2–20 unique grade labels with ascending minimum percentages starting at 0. Grade points must be between 0 and 10. Creating a version does not activate or apply it; activation is a separate audited action.</p>
        <div className="mac-actions"><button type="button" disabled={busy || !accessToken} onClick={() => void createGradingScheme()}>Save grading-scheme draft</button></div>
      </section>}
      {courseResults && <section className="mac-panel" aria-labelledby="course-results-title">
        <div className="mac-section-heading"><div><h2 id="course-results-title">Weighted course results</h2><p className="mac-muted">Calculated from {courseResults.assessmentCount} published assessment(s). Results remain keyed by enrolment ID; the separately authorized student identity projection is displayed only when explicitly loaded. {courseResults.gradingScheme ? 'Mapped using ' + courseResults.gradingScheme.name + ' version ' + courseResults.gradingScheme.version + '.' : 'No active grading scheme is configured; percentages are shown without letter grades or grade points.'}</p></div><span className="mac-count">{courseResults.items.length} enrolments</span></div>
        {courseResults.items.length > 0
           ? <DataTable
               caption="Weighted course results"
               columns={[
                 { key: 'enrollment', header: 'Enrolment ID', render: item => <span className="mac-id">{item.enrollmentId}</span> },
                 { key: 'student', header: 'Student', render: item => studentIdentities.length > 0 ? studentIdentityByEnrollment.get(item.enrollmentId)?.displayName ?? 'No verified identity linked' : 'Not loaded' },
                 { key: 'student-number', header: 'Student number', render: item => studentIdentities.length > 0 ? studentIdentityByEnrollment.get(item.enrollmentId)?.studentNumber ?? '—' : 'Not loaded' },
                 { key: 'percentage', header: 'Weighted result', render: item => item.weightedPercentage.toFixed(2) + '%', align: 'right' },
                 { key: 'grade', header: 'Grade', render: item => courseResults.gradingScheme ? item.grade ?? '—' : 'Not configured' },
                 { key: 'grade-point', header: 'Grade point', render: item => courseResults.gradingScheme && item.gradePoint !== undefined ? item.gradePoint : '—', align: 'right' },
               ]}
               rows={courseResults.items}
               rowKey={item => item.enrollmentId}
             />
           : <FeedbackPanel kind="empty" title="No course results" message="No active enrolments were returned for the weighted course calculation." />}
      </section>}

      {courseOfferingId && <section className="mac-panel" aria-labelledby="course-result-snapshots-title">
        <div className="mac-section-heading"><div><h2 id="course-result-snapshots-title">Immutable result snapshots</h2><p className="mac-muted">Preserve the published assessment inputs, grading-scheme version and calculated course results for reproducible historical review.</p></div>
          <button type="button" disabled={busy || !accessToken} onClick={() => void loadCourseResultSnapshots()}>Load snapshot history</button></div>
        <div className="mac-actions"><button type="button" disabled={busy || !accessToken} onClick={() => void createCourseResultSnapshot()}>Create immutable result snapshot</button></div>
        {resultSnapshots.length > 0 ? <div className="mac-dataset-list">{resultSnapshots.map(snapshot => <article className="mac-dataset" key={snapshot.snapshotId}>
          <div className="mac-dataset-top"><div><h3>Snapshot {snapshot.snapshotId}</h3><p className="mac-muted">{new Date(snapshot.createdAt).toLocaleString()} · {snapshot.assessmentCount} published assessment(s) · {snapshot.items.length} enrolment(s)</p></div><span className="mac-status-pill">IMMUTABLE</span></div>
          <p className="mac-muted">{snapshot.gradingScheme ? 'Grading scheme: ' + snapshot.gradingScheme.name + ' · Version ' + snapshot.gradingScheme.version : 'No active grading scheme; percentage-only snapshot.'}</p>
          <DataTable caption="Immutable course-result snapshot entries" columns={[
            { key: 'enrollment', header: 'Enrolment ID', render: item => item.enrollmentId },
            { key: 'percentage', header: 'Weighted result', render: item => item.weightedPercentage.toFixed(2) + '%', align: 'right' },
            { key: 'grade', header: 'Grade', render: item => item.grade ?? '—' },
            { key: 'grade-point', header: 'Grade point', render: item => item.gradePoint === undefined ? '—' : item.gradePoint, align: 'right' },
          ]} rows={snapshot.items} rowKey={item => item.enrollmentId} />
          <p className="mac-id">Created by: {snapshot.createdBy}</p>
          <p className="mac-id">Source SHA-256: {snapshot.sourceHash}</p>
        </article>)}</div> : <p className="mac-muted">No result snapshots loaded for this course offering.</p>}
        {resultSnapshotsHasMore && <div className="mac-actions"><button type="button" disabled={busy || !accessToken || !resultSnapshotsNextCursor} onClick={() => void loadCourseResultSnapshots(true)}>Load more result snapshots</button></div>}
      </section>}

      {courseOfferingId && <section className="mac-panel" aria-labelledby="institutional-result-release-title">
        <div className="mac-section-heading"><div><h2 id="institutional-result-release-title">Institutional result release</h2>
          <p className="mac-muted">Formal institutional release is separate from assessment publication and snapshot creation. The API enforces dedicated permissions, verified snapshot integrity and independent approval; the snapshot creator cannot approve their own snapshot.</p></div>
          <div className="mac-actions"><button type="button" disabled={busy || !accessToken} onClick={() => void loadReleasedCourseResults()}>Load current release</button>
            <button type="button" disabled={busy || !accessToken} onClick={() => void loadCourseResultReleaseHistory()}>Load release history</button></div></div>
        {releasedResults && <article className="mac-dataset">
          <div className="mac-dataset-top"><h3>Current institutional decision</h3><span className="mac-status-pill">{releasedResults.status}</span></div>
          {releasedResults.status === 'RELEASED' && releasedResults.snapshot && <>
            <p className="mac-id">Snapshot: {releasedResults.snapshot.snapshotId}</p>
            <p className="mac-muted">Release version {releasedResults.releaseVersion} · {new Date(releasedResults.releasedAt as string).toLocaleString()} · Approved by {releasedResults.releasedBy}</p>
            <p className="mac-id">Source SHA-256: {releasedResults.snapshot.sourceHash}</p>
            <button type="button" className="mac-danger" disabled={busy || !accessToken || releaseReason.trim().length < 5} onClick={() => void transitionCourseResultRelease(releasedResults.snapshot as CourseResultSnapshot, 'REVOKE')}>Revoke current release</button>
          </>}
          {releasedResults.status === 'REVOKED' && <p className="mac-muted">The latest institutional decision revoked the effective result release. A new release requires a separately authorized decision.</p>}
          {releasedResults.status === 'NOT_RELEASED' && <p className="mac-muted">No institutional course-result release is currently effective.</p>}
        </article>}
        <label className="mac-field">Institutional decision reason<input value={releaseReason} onChange={event => setReleaseReason(event.target.value)} minLength={5} maxLength={2000} placeholder="Record the formal approval or correction reason" /></label>
        <p className="mac-muted">Available decisions depend on the verified current release state and the selected immutable snapshot. The server remains authoritative for authorization and separation of duties.</p>
        {resultSnapshots.length > 0 ? <div className="mac-dataset-list">{resultSnapshots.map(snapshot => {
          const isCurrent = releasedResults?.status === 'RELEASED' && releasedResults.snapshot?.snapshotId === snapshot.snapshotId;
          const canRelease = releasedResults?.status === 'NOT_RELEASED' || releasedResults?.status === 'REVOKED';
          const canSupersede = releasedResults?.status === 'RELEASED' && !isCurrent;
          return <article className="mac-dataset" key={snapshot.snapshotId}>
            <div className="mac-dataset-top"><h3>Snapshot {snapshot.snapshotId}</h3><span className="mac-status-pill">{isCurrent ? 'CURRENTLY RELEASED' : 'IMMUTABLE'}</span></div>
            <p className="mac-id">Created by {snapshot.createdBy} · {new Date(snapshot.createdAt).toLocaleString()}</p>
            {canRelease && <button type="button" disabled={busy || !accessToken || releaseReason.trim().length < 5} onClick={() => void transitionCourseResultRelease(snapshot, 'RELEASE')}>Release this snapshot</button>}
            {canSupersede && <button type="button" disabled={busy || !accessToken || releaseReason.trim().length < 5} onClick={() => void transitionCourseResultRelease(snapshot, 'SUPERSEDE')}>Supersede current release with this snapshot</button>}
            {isCurrent && <p className="mac-muted">This snapshot is the current institutional release. Use the current-release action above to revoke it.</p>}
          </article>;
        })}</div> : <p className="mac-muted">Load immutable snapshot history before making an institutional release decision.</p>}
        {releaseHistory.length > 0 ? <div className="mac-dataset-list"><h3>Immutable release-event history</h3>{releaseHistory.map(event => <article className="mac-dataset" key={event.releaseEventId}>
          <div className="mac-dataset-top"><h4>{event.eventType}</h4><span className="mac-count">{new Date(event.occurredAt).toLocaleString()}</span></div>
          <p className="mac-id">Event: {event.releaseEventId}</p><p className="mac-id">Snapshot: {event.snapshotId}</p>
          <p className="mac-muted">Actor {event.actorId} · membership {event.membershipId}</p><p className="mac-muted">Reason: {event.reason}</p>
          <p className="mac-id">Integrity SHA-256: {event.integrityHash}</p>
        </article>)}</div> : <p className="mac-muted">No institutional release history loaded.</p>}
        {releaseHistoryHasMore && <div className="mac-actions"><button type="button" disabled={busy || !accessToken || !releaseHistoryNextCursor} onClick={() => void loadCourseResultReleaseHistory(true)}>Load more release history</button></div>}
      </section>}
      {items.length > 0 && <section className="mac-panel" aria-labelledby="gradebook-assessments-title">
        <div className="mac-section-heading"><div><h2 id="gradebook-assessments-title">Assessments</h2><p className="mac-muted">Maximum 200 items. Status labels are explicit and are not represented by colour alone.</p></div><span className="mac-count">{items.length} assessments</span></div>
        <DataTable
          caption="Course assessments and workflow status"
          columns={[
            { key: 'assessment', header: 'Assessment', render: item => <><strong>{item.name}</strong>{item.description && <p className="mac-muted">{item.description}</p>}</> },
            { key: 'weight', header: 'Weight / maximum', render: item => item.weightPercentage + '% / ' + item.maxScore, align: 'right' },
            { key: 'due', header: 'Due date', render: item => item.dueAt ? new Date(item.dueAt).toLocaleString() : 'Not set' },
            { key: 'status', header: 'Workflow status', render: item => <StatusBadge variant={item.status === 'REJECTED' ? 'danger' : item.status === 'DRAFT' ? 'neutral' : item.status === 'OPEN' ? 'info' : item.status === 'SUBMITTED' ? 'warning' : 'success'}>{item.status}</StatusBadge> },
            { key: 'actions', header: 'Available actions', render: item => <div className="mac-actions">
              {item.status === 'DRAFT' && <button type="button" disabled={busy} onClick={() => void openAssessment(item)}>Open assessment</button>}
              {item.status === 'OPEN' && <button type="button" disabled={busy} onClick={() => setActiveAssessment(item)}>Enter draft score</button>}
              {item.status === 'OPEN' && <button type="button" disabled={busy} onClick={() => void submitAssessment(item)}>Submit for moderation</button>}
              {item.status === 'SUBMITTED' && <button type="button" disabled={busy} onClick={() => void loadEntries(item)}>Review results</button>}
              {item.status === 'APPROVED' && <button type="button" disabled={busy} onClick={() => void publishAssessment(item)}>Publish results</button>}
              {item.status === 'REJECTED' && <button type="button" disabled={busy} onClick={() => void reopenAssessment(item)}>Reopen for revision</button>}
              {item.status === 'PUBLISHED' && <button type="button" disabled={busy} onClick={() => void loadEntries(item)}>View published results</button>}
            </div> },
          ]}
          rows={items}
          rowKey={item => item.assessmentId}
        />
      </section>}
      {items.length === 0 && courseOfferingId && <section className="mac-panel"><h2>Assessment setup</h2><p className="mac-muted">No assessment list is loaded yet, or the selected course offering has no assessments. Load the gradebook to verify.</p></section>}
      {courseOfferingId && <section className="mac-panel" aria-labelledby="gradebook-create-title">
        <h2 id="gradebook-create-title">Create assessment</h2>
        <p className="mac-muted">New assessments begin in DRAFT. The complete assessment weight must total exactly 100% before an assessment can be opened.</p>
        <label className="mac-field">Assessment name<input value={name} onChange={event => setName(event.target.value)} maxLength={160} /></label>
        <label className="mac-field">Description<input value={description} onChange={event => setDescription(event.target.value)} maxLength={2000} /></label>
        <div className="mac-form-grid">
          <label className="mac-field">Maximum score<input type="number" min="0.000001" step="any" value={maxScore} onChange={event => setMaxScore(event.target.value)} /></label>
          <label className="mac-field">Weight (%)<input type="number" min="0" max="100" step="any" value={weight} onChange={event => setWeight(event.target.value)} /></label>
          <label className="mac-field">Due date<input type="datetime-local" value={dueAt} onChange={event => setDueAt(event.target.value)} /></label>
        </div>
        <button type="button" disabled={busy || !accessToken} onClick={() => void createAssessment()}>Save assessment draft</button>
      </section>}
      {activeAssessment && ['SUBMITTED','APPROVED','PUBLISHED'].includes(activeAssessment.status) && <section className="mac-panel" aria-labelledby="gradebook-review-title">
        <h2 id="gradebook-review-title">Assessment review and results</h2>
        <p className="mac-muted">{activeAssessment.name} · Status {activeAssessment.status}. Result access and moderation are permission-checked by the API.</p>
        <button type="button" disabled={busy} onClick={() => void loadEntries(activeAssessment)}>Load result entries</button>
        {resultEntries.length > 0 && <DataTable caption="Assessment result entries" columns={[
          { key: 'enrollment', header: 'Enrolment ID', render: entry => entry.enrollmentId },
          { key: 'score', header: 'Score', render: entry => entry.score, align: 'right' },
          { key: 'updated', header: 'Last updated', render: entry => new Date(entry.updatedAt).toLocaleString() },
        ]} rows={resultEntries} rowKey={entry => entry.enrollmentId} />}
        {activeAssessment.status === 'SUBMITTED' && <>
          <label className="mac-field">Moderation note (required for rejection)<input value={moderationNote} onChange={event => setModerationNote(event.target.value)} maxLength={2000}/></label>
          <div className="mac-actions"><button type="button" disabled={busy} onClick={() => void moderateAssessment('APPROVE')}>Approve independently</button><button type="button" className="mac-danger" disabled={busy || !moderationNote.trim()} onClick={() => void moderateAssessment('REJECT')}>Reject with reason</button></div>
        </>}
      </section>}
      {activeAssessment && activeAssessment.status === 'OPEN' && <section className="mac-panel" aria-labelledby="gradebook-entry-title">
        <div className="mac-section-heading"><div><h2 id="gradebook-entry-title">Draft score entry</h2><p className="mac-muted">{activeAssessment.name} · Maximum {activeAssessment.maxScore}</p></div><button type="button" onClick={() => { scoreHistorySequenceRef.current += 1; setScoreHistory([]); setScoreHistoryLoadedFor(''); setScoreHistoryLoading(false); setActiveAssessment(undefined); }}>Close</button></div>
        <p className="mac-muted">Select an enrolment from the active course roster above. The API independently verifies that the active enrolment belongs to this course offering.</p>
        <label className="mac-field">Enrolment identifier<input value={enrollmentId} readOnly maxLength={36} autoComplete="off" /></label>
        <label className="mac-field">Score<input type="number" min="0" max={activeAssessment.maxScore} step="any" value={score} onChange={event => setScore(event.target.value)} /></label>
        <div className="mac-actions">
          <button type="button" disabled={busy || !accessToken} onClick={() => void saveDraftScore()}>Save draft score</button>
          <button type="button" disabled={busy || scoreHistoryLoading || !accessToken || !enrollmentId} onClick={() => void loadScoreHistory()}>
            {scoreHistoryLoading ? 'Loading score history…' : 'View score history'}
          </button>
        </div>
        {scoreHistoryLoadedFor === [tenantId.trim(),courseOfferingId.trim(),activeAssessment.assessmentId,enrollmentId.trim()].join(':') &&
          <div className="mac-dataset-list" aria-live="polite">
            {scoreHistory.length === 0 ? <p className="mac-muted">No score revisions have been recorded for this enrolment.</p> :
              scoreHistory.map(item => <article className="mac-dataset" key={item.historyId}>
                <div className="mac-dataset-top"><div><h3>Revision {item.revision}</h3>
                  <p className="mac-muted">{item.previousScore === null ? 'Initial score' : 'Previous score ' + item.previousScore} → {item.score}</p></div>
                  <span className="mac-count">{new Date(item.occurredAt).toLocaleString()}</span></div>
                <p className="mac-muted">Recorded by {item.actorId}</p>
              </article>)}
          </div>}
      </section>}
      <p className="mac-footnote">Draft marks are not approved or published results. Assessment publication is distinct from institutional result release; official transcript generation and student-facing released-results access remain separate delivery steps. All gradebook actions are tenant-scoped, permission-checked and audited.</p>
    </main>
  );
}


export default GradebookWorkspace;
