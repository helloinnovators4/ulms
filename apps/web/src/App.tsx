import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { beginSignIn, clearSession, completeSignIn, getAccessToken, getActiveTenantId, setActiveTenantId } from "./auth-client";
import ModuleCatalog from "./ModuleCatalog";
import DomainWorkspace from "./DomainWorkspace";
import GradebookWorkspace from "./GradebookWorkspace";
import AcademicCalendarPolicyWorkspace from "./AcademicCalendarPolicyWorkspace";
import AcademicTimetableWorkspace from "./AcademicTimetableWorkspace";
import AttendanceOperationsWorkspace from "./AttendanceOperationsWorkspace";
import AcademicTermDependenciesWorkspace from "./AcademicTermDependenciesWorkspace";
import { isCalendarList, isOrganizationList, hasDuplicateOrganizationIds, isCalendarMutationResult, isOrganizationMutationResult } from "./academic-admin-contract.mjs";
import { buildOrganizationCreatePayload, normalizeOrganizationName } from "./organization-input.mjs";
import { buildCalendarDraftPayload, buildCalendarMetadataPayload, buildCalendarTermsPayload } from "./calendar-input.mjs";
import { isPolicyList } from "./calendar-policy-contract.mjs";
import StudentReleasedResultsWorkspace from "./StudentReleasedResultsWorkspace";
import StudentProfileWorkspace from "./StudentProfileWorkspace";
import AnnouncementWorkspace from "./AnnouncementWorkspace";
import CommunicationAudienceWorkspace from "./CommunicationAudienceWorkspace";
import StudentEnrollmentWorkspace from "./StudentEnrollmentWorkspace";
import StudentRecordsWorkspace from "./StudentRecordsWorkspace";
import FacultyWorkspace from "./FacultyWorkspace";
import StaffProfileWorkspace from "./StaffProfileWorkspace";
import RoleWorkspace from "./RoleWorkspace";
import { MacDemoDataConsole } from "./MacDemoDataConsole";
import { MacAuthorizationPolicyConsole } from "./MacAuthorizationPolicyConsole";
import { MacPlatformAuditConsole } from "./MacPlatformAuditConsole";
import { MacGrantInventoryPanel } from "./MacGrantInventoryPanel";
import { MadOperationsOverview } from "./MadOperationsOverview";
import { MacEnvironmentConsole } from "./MacEnvironmentConsole";
import { TenantDemoFixtureConsumer } from "./TenantDemoFixtureConsumer";
import { filterWorkspaceGroups } from "./workspace-navigation.mjs";
import { getOverviewReadiness } from "./overview-readiness.mjs";
import PreferencesWorkspace from "./PreferencesWorkspace";
import NotificationPreferencesWorkspace from "./NotificationPreferencesWorkspace";
import DeviceWorkspace from "./DeviceWorkspace";
import HostingDeploymentWorkspace from "./HostingDeploymentWorkspace";
import InstitutionalResourceWorkspace from "./InstitutionalResourceWorkspace";
import LibraryWorkspace from "./LibraryWorkspace";
import FinanceWorkspace from "./FinanceWorkspace";
import CourseOfferingWorkspace from "./CourseOfferingWorkspace";
import CurriculumWorkspace from "./CurriculumWorkspace";
import EnrollmentWorkspace from "./EnrollmentWorkspace";
import AdmissionsWorkspace from "./AdmissionsWorkspace";
import LearningWorkspace from "./LearningWorkspace";
import StudentPortalNavigation from "./StudentPortalNavigation";
import AuthenticatedActivityWorkspace from "./AuthenticatedActivityWorkspace";
import AuthenticatedNotificationsWorkspace from "./AuthenticatedNotificationsWorkspace";
import ChatAgentWorkspace from "./ChatAgentWorkspace";
import AIEducationProductsWorkspace from "./AIEducationProductsWorkspace";
import { classifyAuthFailure } from "./auth-http-response.mjs";
import { announceSessionInvalidation, subscribeToSessionInvalidation } from "./session-invalidation.mjs";
import { bindScopedOfflineCacheLifecycle, createIndexedDbOfflineStorage, createScopedOfflineCache } from "./scoped-offline-cache.mjs";
import { WorkspaceTabs } from "./WorkspaceTabs";
import { addWorkspaceTab, closeWorkspaceTab } from "./workspace-tabs.mjs";

type View = "overview"|"catalog"|"calendar"|"timetable"|"calendarPolicies"|"organizations"|"institutionalResources"|"gradebook"|"courses"|"enrolment"|"learning"|"assessment"|"students"|"staff"|"records"|"finance"|"library"|"communications"|"tenant"|"integrations"|"developer"|"devices"|"settings"|"policies"|"audit"|"identityAccess"|"tenantLifecycle"|"admissions"|"academicStructure"|"learningContent"|"timetableAttendance"|"notifications"|"research"|"quality"|"facilities"|"reporting"|"search"|"recordsManagement"|"hosting"|"aiGateway"|"agents"|"aiEducation"|"marketplace"|"partners"|"billing"|"studentServices"|"mac"|"macEnvironment"|"grantInventory"|"mad"|"tenantFixtures"|"mywork"|"studentPortal"|"facultyPortal"|"academicAdmin"|"universityManagement"|"platformOperations";
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }> };
type ApiState = "idle"|"loading"|"ready"|"unauthorized"|"unavailable";
type Calendar = { _id:string; academicYearCode:string; name:string; timezone:string; startDate:string; endDate:string; status:string; updatedAt:string; policyRef?:{policyId:string;policyCode:string;version:number}; terms?:{code:string;name:string;startDate:string;endDate:string;status:string;registrationStartDate?:string;registrationEndDate?:string;examinationStartDate?:string;examinationEndDate?:string}[] };
type CalendarPolicy = { _id:string; policyCode:string; version:number; name:string; status:"draft"|"published"|"retired"; timezone:string; effectiveFrom:string; effectiveTo?:string|null; academicYearBoundary:{month:number;day:number}; termRules:{minimumTerms:number;maximumTerms:number;minimumDurationDays:number;maximumDurationDays:number;minimumGapDays:number;maximumGapDays:number}; registrationWindowDays:number; examinationWindowDays:number; holidays:{code:string;startDate:string;endDate:string;name:string}[] };
type CalendarRevision = { _id:string; calendarId:string; calendarUpdatedAt:string; action:string; recordedAt:string; recordedBy:string; snapshot:Calendar };
type TermDraft = { code:string; name:string; startDate:string; endDate:string; registrationStartDate?:string; registrationEndDate?:string; examinationStartDate?:string; examinationEndDate?:string };
type Organization = { _id:string; code:string; name:string; type:"campus"|"faculty"|"school"|"department"; status:"active"|"archived"; parentId:string|null; ancestorIds:string[]; depth:number; updatedAt:string };
const groups:{title:string;items:{id:View;label:string;icon:string;api?:boolean}[]}[]=[
{title:"MY WORKSPACE",items:[{id:"overview",label:"Overview",icon:"⌂"},{id:"mywork",label:"My work",icon:"▤"},{id:"catalog",label:"Module catalog",icon:"▦"}]},
{title:"ROLE WORKSPACES",items:[{id:"studentPortal",label:"Student workspace",icon:"♙"},{id:"facultyPortal",label:"Faculty workspace",icon:"♧"},{id:"academicAdmin",label:"Academic administration",icon:"▧"},{id:"universityManagement",label:"University management",icon:"⌂"},{id:"platformOperations",label:"Platform operations",icon:"◉"}]},
{title:"ACADEMIC",items:[{id:"calendar",label:"Academic calendars",icon:"▦",api:true},{id:"timetable",label:"Timetables",icon:"◷",api:true},{id:"calendarPolicies",label:"Academic calendar policies",icon:"⚖",api:true},{id:"organizations",label:"Organizations",icon:"⌘",api:true},{id:"institutionalResources",label:"Institutional resources",icon:"▦",api:true},{id:"courses",label:"Courses & offerings",icon:"▧",api:true},{id:"enrolment",label:"Enrolment",icon:"⇄",api:true}]},
{title:"TEACHING & LEARNING",items:[{id:"learning",label:"Learning spaces",icon:"◫"},{id:"assessment",label:"Assessment",icon:"✓",api:true},{id:"gradebook",label:"Gradebook",icon:"▤",api:true}]},
{title:"PEOPLE & RECORDS",items:[{id:"students",label:"Students",icon:"♙"},{id:"staff",label:"Staff & faculty",icon:"♧"},{id:"records",label:"Grades & transcripts",icon:"▤"}]},
{title:"UNIVERSITY SERVICES",items:[{id:"finance",label:"Finance",icon:"¤"},{id:"library",label:"Library",icon:"▥"},{id:"communications",label:"Communications",icon:"✉"}]},
{title:"PLATFORM",items:[{id:"tenant",label:"Institution settings",icon:"⚙"},{id:"tenantFixtures",label:"Tenant test fixtures",icon:"◇"},{id:"integrations",label:"Integrations",icon:"⤳"},{id:"developer",label:"Developer portal",icon:"</>"},{id:"devices",label:"Devices & offline",icon:"▣"},{id:"settings",label:"Preferences",icon:"☷"}]},
{title:"ADMISSIONS & ACADEMIC STRUCTURE",items:[{id:"admissions",label:"Admissions & applicants",icon:"⇥",api:true},{id:"academicStructure",label:"Academic structure & curriculum",icon:"▧",api:true},{id:"timetableAttendance",label:"Timetabling & attendance",icon:"▦"}]},
{title:"LEARNING & STUDENT SERVICES",items:[{id:"learningContent",label:"Learning content & resources",icon:"▤"},{id:"studentServices",label:"Student services & support",icon:"♡"},{id:"notifications",label:"Notifications & messaging",icon:"✉"}]},
{title:"INSTITUTIONAL OPERATIONS",items:[{id:"research",label:"Research administration",icon:"⌕"},{id:"quality",label:"Quality & accreditation",icon:"✓"},{id:"facilities",label:"Facilities & assets",icon:"⌂"},{id:"reporting",label:"Analytics & reporting",icon:"▥"},{id:"search",label:"Search & discovery",icon:"⌕"},{id:"recordsManagement",label:"Records management",icon:"▤"}]},
{title:"PLATFORM ECOSYSTEM",items:[{id:"identityAccess",label:"Identity & access management",icon:"♙"},{id:"policies",label:"Authorization policies",icon:"⚖"},{id:"audit",label:"Platform audit events",icon:"◷",api:true},{id:"tenantLifecycle",label:"Global tenant lifecycle",icon:"◇"},{id:"hosting",label:"Cloud & hosting",icon:"☁"},{id:"aiGateway",label:"AI gateway",icon:"✧"},{id:"agents",label:"Governed agents & automation",icon:"⟳"},{id:"aiEducation",label:"AI education products",icon:"✧"},{id:"marketplace",label:"Marketplace & extensions",icon:"▦"},{id:"partners",label:"Partner onboarding",icon:"⇄"},{id:"billing",label:"Platform billing & entitlements",icon:"¤"}]},
{title:"PLATFORM GOVERNANCE",items:[{id:"mac",label:"MAC · Demo data",icon:"⬡"},{id:"macEnvironment",label:"MAC · Environment",icon:"⚙"},{id:"grantInventory",label:"MAC · Platform grants",icon:"♙"},{id:"mad",label:"MAD · Operations",icon:"◉"}]}];
const meta:Record<View,{title:string;group:string;description:string}> = {
overview:{title:"University overview",group:"WORKSPACE",description:"A connected view of academic, learning and institutional operations."},
catalog:{title:"Atomic module catalog",group:"PROJECT SCOPE",description:"The complete 91-module scope register with dependencies and acceptance criteria."},
mywork:{title:"My work",group:"PERSONAL WORKSPACE",description:"Tasks and approvals assigned to your authenticated account."},
studentPortal:{title:"Student Workspace",group:"ROLE WORKSPACE",description:"A learner-centred home for courses, timetable, assessment, results, fees and student services."},
facultyPortal:{title:"Faculty Workspace",group:"ROLE WORKSPACE",description:"Teaching, course delivery, assessment, marking, advising and academic responsibilities."},
academicAdmin:{title:"Academic Administration",group:"ROLE WORKSPACE",description:"Academic calendars, curriculum, enrolment, organization structures and academic records."},
universityManagement:{title:"University Management",group:"ROLE WORKSPACE",description:"Institution-wide oversight of academic delivery, people, finance, services and performance."},
platformOperations:{title:"Platform Operations",group:"ROLE WORKSPACE",description:"Privileged platform operations, tenant lifecycle, integrations, reliability and operational governance."},
calendar:{title:"Academic calendars",group:"ACADEMIC OPERATIONS",description:"Create and manage institution academic years, terms and publication status."},
timetable:{title:"Timetable scheduling",group:"ACADEMIC OPERATIONS",description:"Build and publish weekly room, staff and cohort schedules against published academic terms."},
calendarPolicies:{title:"Academic calendar policies",group:"ACADEMIC GOVERNANCE",description:"Manage versioned institutional calendar policies, term rules, effective periods and audit history."},
organizations:{title:"Academic organizations",group:"ACADEMIC OPERATIONS",description:"Manage campuses, faculties, schools and departments."},
institutionalResources:{title:"Institutional resource registry",group:"ACADEMIC",description:"Tenant-scoped registry of student, enrollment, staff, course and organizational resource references."},
gradebook:{title:"Gradebook",group:"TEACHING & LEARNING",description:"Manage tenant-scoped assessment definitions and their controlled opening lifecycle."},
courses:{title:"Courses & offerings",group:"ACADEMIC OPERATIONS",description:"Tenant course catalogue, academic-term offerings, activation, closure and completion lifecycle."},
enrolment:{title:"Enrolment",group:"ACADEMIC OPERATIONS",description:"Admissions, registration, course selection and enrolment progression."},
learning:{title:"Learning spaces",group:"TEACHING & LEARNING",description:"Course spaces, learning materials, activities and learner engagement."},
assessment:{title:"Assessment",group:"TEACHING & LEARNING",description:"Assessment design, submissions, marking, moderation and feedback."},
students:{title:"Student records",group:"PEOPLE & RECORDS",description:"Student profiles, identity, status, support and lifecycle records."},
staff:{title:"Staff & faculty",group:"PEOPLE & RECORDS",description:"Academic and professional staff, appointments, roles and workload."},
records:{title:"Grades & transcripts",group:"PEOPLE & RECORDS",description:"Results, grading rules, progression, awards and verified transcripts."},
finance:{title:"Finance",group:"UNIVERSITY SERVICES",description:"Student accounts, fees, invoices, scholarships and payments."},
library:{title:"Library",group:"UNIVERSITY SERVICES",description:"Library catalogue, circulation, digital resources and access services."},
communications:{title:"Communications",group:"UNIVERSITY SERVICES",description:"Announcements, notifications, messaging and institution communications."},
tenant:{title:"Institution settings",group:"PLATFORM",description:"Tenant profile, academic configuration, membership and institutional policy."},
integrations:{title:"Integrations",group:"PLATFORM",description:"Provider connections, webhooks, event delivery and integration health."},
developer:{title:"Developer portal",group:"PLATFORM",description:"API documentation, application credentials, webhooks and SDK resources."},
devices:{title:"Devices & offline",group:"PLATFORM",description:"Registered devices, offline access and durable synchronization."},
admissions:{title:"Admissions & applicants",group:"ACADEMIC JOURNEY",description:"Applicant intake, application review, admission decisions and controlled enrollment hand-off."},
academicStructure:{title:"Academic structure & curriculum",group:"ACADEMIC JOURNEY",description:"Faculties, schools, departments, programmes, terms, curricula and course catalogue governance."},
learningContent:{title:"Learning content & resources",group:"LEARNING OPERATIONS",description:"Versioned learning materials, digital resources, content organization and access."},
timetableAttendance:{title:"Timetabling & attendance",group:"ACADEMIC OPERATIONS",description:"Timetables, room allocation, class sessions, attendance capture and corrections."},
studentServices:{title:"Student services & support",group:"UNIVERSITY SERVICES",description:"Student support cases, service requests, referrals and institution-approved service workflows."},
notifications:{title:"Notifications & messaging",group:"UNIVERSITY SERVICES",description:"Notification preferences, delivery channels, templates and message orchestration."},
research:{title:"Research administration",group:"UNIVERSITY OPERATIONS",description:"Research projects, proposals, grants, ethics review and institutional research records."},
quality:{title:"Quality & accreditation",group:"UNIVERSITY OPERATIONS",description:"Quality assurance, programme review, accreditation evidence and improvement plans."},
facilities:{title:"Facilities & assets",group:"UNIVERSITY OPERATIONS",description:"Facilities, rooms, assets, maintenance and resource allocation."},
reporting:{title:"Analytics & reporting",group:"UNIVERSITY OPERATIONS",description:"Institutional, academic, operational and management reporting."},
search:{title:"Search & discovery",group:"UNIVERSITY OPERATIONS",description:"Cross-workspace search, discovery, filtering and permission-aware relevance."},
recordsManagement:{title:"Records management",group:"UNIVERSITY OPERATIONS",description:"Institutional document lifecycle, retention, legal hold and controlled export."},
identityAccess:{title:"Identity & access management",group:"PLATFORM ECOSYSTEM",description:"Authentication, account/session lifecycle, RBAC, ABAC, MFA and access policy."},
policies:{title:"Authorization policies",group:"PLATFORM GOVERNANCE",description:"Governed tenant and platform policy inspection, review and approval workflows."},
audit:{title:"Platform audit events",group:"PLATFORM GOVERNANCE",description:"Privileged platform audit evidence, integrity verification and authorized event inspection."},
grantInventory:{title:"Platform administrator grants",group:"PLATFORM GOVERNANCE",description:"Read-only, audited inventory of privileged platform administrator grants."},
tenantLifecycle:{title:"Global tenant lifecycle",group:"PLATFORM ECOSYSTEM",description:"Tenant provisioning, onboarding, activation, suspension, retirement and deprovisioning."},
hosting:{title:"Cloud & hosting",group:"PLATFORM ECOSYSTEM",description:"Hosting orchestration, environments, deployments and infrastructure lifecycle."},
aiGateway:{title:"AI Gateway",group:"PLATFORM ECOSYSTEM",description:"Governed AI provider access, routing, policy and usage controls."},
agents:{title:"Governed agents & automation",group:"PLATFORM ECOSYSTEM",description:"Governed autonomous agents, workflows, approvals and execution controls."},
aiEducation:{title:"AI Education Products",group:"AI EDUCATION ECOSYSTEM",description:"Ten specialist education product experiences using the authenticated ULMS agent foundation."},
marketplace:{title:"Marketplace & extensions",group:"PLATFORM ECOSYSTEM",description:"Extension discovery, validation, distribution and lifecycle governance."},
partners:{title:"Partner onboarding",group:"PLATFORM ECOSYSTEM",description:"Provider adapters, partner registration, certification and onboarding."},
billing:{title:"Platform billing & entitlements",group:"PLATFORM ECOSYSTEM",description:"Platform subscriptions, entitlements, usage metering and billing."},
settings:{title:"Preferences",group:"PLATFORM",description:"Personal workspace, accessibility and notification preferences."},
tenantFixtures:{title:"Tenant test fixtures",group:"TENANT GOVERNANCE",description:"Read-only consumption of MAC-approved synthetic TEST and SANDBOX fixtures after server-verified tenant membership."},
mac:{title:"Master Admin Console",group:"PLATFORM GOVERNANCE · CONTROL",description:"Privileged platform configuration, tenant governance, security and ecosystem administration."},
macEnvironment:{title:"Environment configuration",group:"PLATFORM GOVERNANCE · CONTROL",description:"Governed environment-variable inventory, secret references and deployment synchronization to Vercel."},
mad:{title:"Master Admin Dashboard",group:"PLATFORM GOVERNANCE · VISIBILITY",description:"Operational visibility into platform health, tenant activity, service performance and alerts."}
};

function viewFromLocation(): View {
 const requested = new URLSearchParams(window.location.search).get("workspace");
 return requested && Object.prototype.hasOwnProperty.call(meta, requested) ? requested as View : "overview";
}

let tenantReadController = new AbortController();
function replaceActiveTenantContext(tenantId:string|null):void{
 tenantReadController.abort();
 tenantReadController=new AbortController();
 setActiveTenantId(tenantId);
}
async function request<T>(path:string,init?:RequestInit):Promise<T>{
 const base=(import.meta.env.VITE_API_BASE_URL as string|undefined)?.replace(/\/$/,"")||"/api";
 const headers=new Headers(init?.headers);
 if(!headers.has("content-type"))headers.set("content-type","application/json");
 const token=getAccessToken();
 if(token)headers.set("authorization","Bearer "+token);
 const tenantId=getActiveTenantId();
 if(tenantId&&path!=="/auth/session"&&path!=="/auth/logout"&&path!=="/platform/mac/access/hosting")headers.set("x-tenant-id",tenantId);
 const method=(init?.method||"GET").toUpperCase();
 const signal=init?.signal||(method==="GET"?tenantReadController.signal:undefined);
 const response=await fetch(base+path,{...init,signal,credentials:"omit",cache:"no-store",headers});
 const authFailure=classifyAuthFailure(response.status);
 if(authFailure==="session-expired"){
  clearSession();
  replaceActiveTenantContext(null);
  announceSessionInvalidation();
  window.dispatchEvent(new Event("ulms:session-expired"));
  throw new Error("AUTH");
 }
 if(authFailure==="forbidden")throw new Error("AUTH");
 if(!response.ok)throw new Error("API");
 if(response.status===204)return undefined as T;
 return response.json() as Promise<T>;
}
type AgentStreamHandler = (eventId: string, data: unknown) => void;
const MAX_AGENT_EVENT_BYTES = 131072;
async function streamAgentEvents(path: string, signal: AbortSignal, onEvent: AgentStreamHandler): Promise<void> {
 const base=(import.meta.env.VITE_API_BASE_URL as string|undefined)?.replace(/\/$/,"")||"/api";
 const headers=new Headers({ accept: "text/event-stream" });
 const token=getAccessToken();
 if(token)headers.set("authorization","Bearer "+token);
 const tenantId=getActiveTenantId();
 if(tenantId)headers.set("x-tenant-id",tenantId);
 const response=await fetch(base+path,{method:"GET",signal,credentials:"omit",cache:"no-store",headers});
 const authFailure=classifyAuthFailure(response.status);
 if(authFailure==="session-expired"){
  clearSession();
  replaceActiveTenantContext(null);
  announceSessionInvalidation();
  window.dispatchEvent(new Event("ulms:session-expired"));
  throw new Error("AUTH");
 }
 if(authFailure==="forbidden")throw new Error("AUTH");
 if(!response.ok||!response.body)throw new Error("STREAM");
 const reader=response.body.getReader();
 const decoder=new TextDecoder();
 let buffer="";
 let eventId="";
 let eventName="message";
 let dataBytes=0;
 let dataLines:string[]=[];
 const dispatch=()=>{
  if(dataLines.length&&eventName==="message")onEvent(eventId,JSON.parse(dataLines.join("\n")));
  eventId="";
  eventName="message";
  dataBytes=0;
  dataLines=[];
 };
 const consumeLine=(raw:string)=>{
  const line=raw.endsWith("\r")?raw.slice(0,-1):raw;
  if(!line){dispatch();return;}
  if(line.startsWith(":"))return;
  const separator=line.indexOf(":");
  const field=separator<0?line:line.slice(0,separator);
  let value=separator<0?"":line.slice(separator+1);
  if(value.startsWith(" "))value=value.slice(1);
  if(field==="id"){
   if(value.length>256)throw new Error("STREAM");
   eventId=value;
  }
  else if(field==="event")eventName=value;
  else if(field==="data"){
   dataBytes+=value.length;
   if(dataBytes>MAX_AGENT_EVENT_BYTES)throw new Error("STREAM");
   dataLines.push(value);
  }
 };
 try{
  while(!signal.aborted){
   const chunk=await reader.read();
   if(chunk.done)break;
   buffer+=decoder.decode(chunk.value,{stream:true});
   if(buffer.length>MAX_AGENT_EVENT_BYTES)throw new Error("STREAM");
   let newline:number;
   while((newline=buffer.indexOf("\n"))>=0){
    consumeLine(buffer.slice(0,newline));
    buffer=buffer.slice(newline+1);
   }
  }
  buffer+=decoder.decode();
  if(buffer)consumeLine(buffer);
  dispatch();
 } finally {
  reader.releaseLock();
 }
}
function Pill({children,tone="neutral"}:{children:ReactNode;tone?:"neutral"|"green"|"amber"|"red"}){return <span className={"pill "+tone}><i/>{children}</span>}
function Heading({view,action}:{view:View;action?:ReactNode}){return <div className="page-heading"><div><p className="eyebrow">{meta[view].group}</p><h1>{meta[view].title}</h1><p>{meta[view].description}</p></div>{action}</div>}
function Empty({title,detail}:{title:string;detail:string}){return <div className="empty"><span>⌁</span><h3>{title}</h3><p>{detail}</p></div>}
export default function App(){
 const [view,setView]=useState<View>(()=>viewFromLocation()),[tab,setTab]=useState<"workspace"|"activity">("workspace"),[search,setSearch]=useState(""),[mobile,setMobile]=useState(false);
 const [openWorkspaces,setOpenWorkspaces]=useState<View[]>(()=>[viewFromLocation()]);
 const workspaceTabRefs=useRef<Array<HTMLButtonElement|null>>([]),mobileMenuButton=useRef<HTMLButtonElement|null>(null),mobileWasOpen=useRef(false);
 const handleWorkspaceTabKeyDown=(event:KeyboardEvent<HTMLButtonElement>,index:number)=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
  event.preventDefault();
  const nextIndex=event.key==="Home"?0:event.key==="End"?1:(index+(event.key==="ArrowRight"?1:-1)+2)%2;
  setTab(nextIndex===0?"workspace":"activity");
  workspaceTabRefs.current[nextIndex]?.focus();
 };
 const [online,setOnline]=useState(()=>navigator.onLine),[installPrompt,setInstallPrompt]=useState<InstallPromptEvent|null>(null),[installing,setInstalling]=useState(false),[installed,setInstalled]=useState(()=>window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & {standalone?:boolean}).standalone)),[installStatus,setInstallStatus]=useState<"idle"|"accepted"|"dismissed"|"unavailable">("idle");
 useEffect(()=>{const onOnline=()=>setOnline(true),onOffline=()=>setOnline(false),onInstall=(event:Event)=>{event.preventDefault();setInstallPrompt(event as InstallPromptEvent);},onInstalled=()=>{setInstalled(true);setInstallPrompt(null);setInstallStatus("accepted");};window.addEventListener("online",onOnline);window.addEventListener("offline",onOffline);window.addEventListener("beforeinstallprompt",onInstall);window.addEventListener("appinstalled",onInstalled);return()=>{window.removeEventListener("online",onOnline);window.removeEventListener("offline",onOffline);window.removeEventListener("beforeinstallprompt",onInstall);window.removeEventListener("appinstalled",onInstalled);};},[]);
 async function installApp(){if(!installPrompt||installing||installed)return;setInstalling(true);const promptEvent=installPrompt;try{await promptEvent.prompt();const choice=await promptEvent.userChoice;setInstallPrompt(null);setInstallStatus(choice.outcome);}catch{setInstallPrompt(null);setInstallStatus("unavailable");}finally{setInstalling(false);}}
 useEffect(()=>{if(!mobile){if(mobileWasOpen.current){mobileWasOpen.current=false;mobileMenuButton.current?.focus();}return;}mobileWasOpen.current=true;const closeOnEscape=(event:globalThis.KeyboardEvent)=>{if(event.key==="Escape"){event.preventDefault();setMobile(false);}};window.addEventListener("keydown",closeOnEscape);return()=>window.removeEventListener("keydown",closeOnEscape);},[mobile]);
 const [calState,setCalState]=useState<ApiState>("idle"),[orgState,setOrgState]=useState<ApiState>("idle"),[calendars,setCalendars]=useState<Calendar[]>([]),[policies,setPolicies]=useState<CalendarPolicy[]>([]),[policyState,setPolicyState]=useState<ApiState>("idle"),[orgs,setOrgs]=useState<Organization[]>([]),[archivedOrgs,setArchivedOrgs]=useState<Organization[]>([]);
 const calendarLoadSequence=useRef(0),policyLoadSequence=useRef(0),organizationLoadSequence=useRef(0),calendarGovernanceSequence=useRef(0);
 const [message,setMessage]=useState(""),[calendarForm,setCalendarForm]=useState(false),[orgForm,setOrgForm]=useState(false),[saving,setSaving]=useState(false);
 const [authenticated,setAuthenticated]=useState(Boolean(getAccessToken())),[authMessage,setAuthMessage]=useState("");
 const [platformHostingAccess,setPlatformHostingAccess]=useState(false);
 useEffect(()=>{
  if((view!=="hosting"&&view!=="macEnvironment")||!authenticated){setPlatformHostingAccess(false);return;}
  const controller=new AbortController();let current=true;
  setPlatformHostingAccess(false);
  void request<{authorized:boolean}>("/platform/mac/access/hosting",{signal:controller.signal})
   .then(result=>{if(current)setPlatformHostingAccess(result.authorized===true);})
   .catch(()=>{if(current)setPlatformHostingAccess(false);});
  return ()=>{current=false;controller.abort();};
 },[view,authenticated]);
 const [tenantIds,setTenantIds]=useState<string[]>([]),[activeTenant,setActiveTenant]=useState<string|null>(getActiveTenantId()),[activeSubjectId,setActiveSubjectId]=useState<string|null>(null);
 const [offlineCacheWarning,setOfflineCacheWarning]=useState(false);
 useEffect(()=>{
  if(!activeSubjectId)return;
  let binding:ReturnType<typeof bindScopedOfflineCacheLifecycle>|undefined;
  try{
   const cache=createScopedOfflineCache({storage:createIndexedDbOfflineStorage()});
   binding=bindScopedOfflineCacheLifecycle({
    cache,
    getScope:()=>{const tenantId=getActiveTenantId();return tenantId?{tenantId,subjectId:activeSubjectId}:null;},
    onError:()=>setOfflineCacheWarning(true)
   });
  }catch{
   setOfflineCacheWarning(true);
  }
  return()=>{if(binding)void binding.dispose();};
 },[activeSubjectId]);
 const callbackHandled=useRef(false);
 useEffect(()=>{const params=new URLSearchParams(window.location.search);if(callbackHandled.current||(!params.has("code")&&!params.has("error")))return;callbackHandled.current=true;void completeSignIn(window.location.search).then(async completed=>{if(completed){const session=await request<{subjectId:string;tenantIds:string[];activeTenantId?:string}>("/auth/session");setActiveSubjectId(session.subjectId);setTenantIds(session.tenantIds);const selected=session.activeTenantId||(session.tenantIds.length===1?session.tenantIds[0]:null);setActiveTenantId(selected);setActiveTenant(selected);setAuthenticated(true);setAuthMessage("");}}).catch(error=>{setAuthMessage(error instanceof Error?error.message:"Sign-in failed. Please try again.");});},[]);
 async function signIn(){setAuthMessage("");try{await beginSignIn();}catch(error){setAuthMessage(error instanceof Error?error.message:"Unable to start sign-in.");}}
 async function signOut(broadcast=true){setAuthMessage("");try{if(getAccessToken())await request<{loggedOut:true}>("/auth/logout",{method:"POST"});}catch(error){setAuthMessage(error instanceof Error&&error.message==="AUTH"?"The session has expired; local sign-in state was cleared.":"The server could not confirm logout. Local credentials were cleared.");}finally{if(broadcast)announceSessionInvalidation();replaceActiveTenantContext(null);clearSession();setAuthenticated(false);setActiveSubjectId(null);setTenantIds([]);setActiveTenant(null);setCalendars([]);setPolicies([]);setPolicyState("idle");setCalendarPolicyId("");setCalendarTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC");setTermEditId(null);setTermEditDrafts([]);setTermEditExpectedUpdatedAt(null);setCalendarEditId(null);setCalendarEditDraft(null);setCalendarEditExpectedUpdatedAt(null);setCalendarHistoryId(null);setCalendarHistory([]);setCalendarHistoryState("idle");setCalendarHistoryCursor(null);setCalendarHistoryHasMore(false);setCalendarHistoryLoadingMore(false);setCalendarForm(false);setOrgs([]);setArchivedOrgs([]);setOrgEditId(null);setOrgEditName("");setOrgView("active");setOrgMoveId(null);setOrgMoveParentId("");setCalState("idle");setOrgState("idle");}}
 useEffect(()=>{
  const handleSessionExpired=()=>{
   void signOut(false).finally(()=>setAuthMessage("Your session expired. Sign in again to continue."));
  };
  const stopSessionBroadcast=subscribeToSessionInvalidation(()=>{
   clearSession();
   replaceActiveTenantContext(null);
   window.dispatchEvent(new Event("ulms:session-expired"));
  });
  window.addEventListener("ulms:session-expired",handleSessionExpired);
  return()=>{stopSessionBroadcast();window.removeEventListener("ulms:session-expired",handleSessionExpired);};
 },[]);
 const [termEditId,setTermEditId]=useState<string|null>(null),[termEditDrafts,setTermEditDrafts]=useState<TermDraft[]>([]),[termEditExpectedUpdatedAt,setTermEditExpectedUpdatedAt]=useState<string|null>(null);
 const [calendarEditId,setCalendarEditId]=useState<string|null>(null),[calendarEditDraft,setCalendarEditDraft]=useState<{academicYearCode:string;name:string;timezone:string;startDate:string;endDate:string}|null>(null),[calendarEditExpectedUpdatedAt,setCalendarEditExpectedUpdatedAt]=useState<string|null>(null);
 const [calendarHistoryId,setCalendarHistoryId]=useState<string|null>(null),[calendarHistory,setCalendarHistory]=useState<CalendarRevision[]>([]),[calendarHistoryState,setCalendarHistoryState]=useState<ApiState>("idle"),[calendarHistoryCursor,setCalendarHistoryCursor]=useState<string|null>(null),[calendarHistoryHasMore,setCalendarHistoryHasMore]=useState(false),[calendarHistoryLoadingMore,setCalendarHistoryLoadingMore]=useState(false);
 const [termDependencyTarget,setTermDependencyTarget]=useState<{calendarId:string;termCode:string;termName:string;termStatus:string}|null>(null);
 const [termCancellationTarget,setTermCancellationTarget]=useState<{calendar:Calendar;term:{code:string;name:string;status:string}}|null>(null);
 const [termCancellationReason,setTermCancellationReason]=useState("");
 const [revisionRestoreTarget,setRevisionRestoreTarget]=useState<CalendarRevision|null>(null);
 const [revisionRestoreReason,setRevisionRestoreReason]=useState("");
 useEffect(()=>{calendarGovernanceSequence.current++;setSaving(false);setTermDependencyTarget(null);setTermCancellationTarget(null);setTermCancellationReason("");setRevisionRestoreTarget(null);setRevisionRestoreReason("");},[activeTenant]);
 const [calName,setCalName]=useState(""),[calCode,setCalCode]=useState(""),[calStart,setCalStart]=useState(""),[calEnd,setCalEnd]=useState(""),[calendarPolicyId,setCalendarPolicyId]=useState(""),[calendarTimezone,setCalendarTimezone]=useState(Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC");
 const [termDrafts,setTermDrafts]=useState<TermDraft[]>([{code:"TERM1",name:"Term 1",startDate:"",endDate:""}]);
 const [orgName,setOrgName]=useState(""),[orgCode,setOrgCode]=useState(""),[orgType,setOrgType]=useState("campus"),[orgParentId,setOrgParentId]=useState("");
 const [orgEditId,setOrgEditId]=useState<string|null>(null),[orgEditName,setOrgEditName]=useState(""),[orgView,setOrgView]=useState<"active"|"archived">("active"),[orgMoveId,setOrgMoveId]=useState<string|null>(null),[orgMoveParentId,setOrgMoveParentId]=useState("");
 const loadCalendars=useCallback(async()=>{
  const sequence=++calendarLoadSequence.current;
  setCalState("loading");
  try{
   const result:unknown=await request<unknown>("/academic/calendars?limit=50");
   if(sequence!==calendarLoadSequence.current)return;
   if(!isCalendarList(result))throw new Error("The academic calendar response failed integrity validation.");
   setCalendars(result);setCalState("ready");setMessage("");
  }catch(e){
   if(sequence!==calendarLoadSequence.current||(e instanceof Error&&e.name==="AbortError"))return;
   setCalState(e instanceof Error&&e.message==="AUTH"?"unauthorized":"unavailable");
   setMessage(e instanceof Error&&e.message==="AUTH"?"Institutional sign-in and academic.calendar.read permission are required.":e instanceof Error?e.message:"Academic calendar API is unavailable. Check VITE_API_BASE_URL and API health.");
  }
 },[]);
 const loadPolicies=useCallback(async()=>{
  const sequence=++policyLoadSequence.current;
  setPolicyState("loading");
  try{
   const result:unknown=await request<unknown>("/academic/calendar-policies?status=published&limit=100");
   if(sequence!==policyLoadSequence.current)return;
   if(!isPolicyList(result))throw new Error("The published calendar policy response failed integrity validation.");
   setPolicies(result);setPolicyState("ready");
  }catch(e){
   if(sequence!==policyLoadSequence.current||(e instanceof Error&&e.name==="AbortError"))return;
   setPolicies([]);setPolicyState(e instanceof Error&&e.message==="AUTH"?"unauthorized":"unavailable");
  }
 },[]);
 const loadOrgs=useCallback(async()=>{
  const sequence=++organizationLoadSequence.current;
  setOrgState("loading");
  try{
   const loadHierarchy=async(status:"active"|"archived",activeParents:Organization[] = [])=>{
    const rootResult:unknown=await request<unknown>("/academic/organizations?status="+status);
    if(!isOrganizationList(rootResult))throw new Error("The "+status+" organization root response failed integrity validation.");
    let all=[...rootResult],frontier=status==="archived"?[...rootResult,...activeParents]:rootResult;
    for(let level=0;level<3&&frontier.length&&all.length<500;level++){
     const childResults=await Promise.all(frontier.map(parent=>request<unknown>("/academic/organizations?parentId="+encodeURIComponent(parent._id)+"&status="+status)));
     if(childResults.some(result=>!isOrganizationList(result)))throw new Error("An organization hierarchy response failed integrity validation.");
     const childLists=childResults as Organization[][];
     const known=new Set(all.map(item=>item._id));
     frontier=childLists.flat().filter(item=>!known.has(item._id));
     all=all.concat(frontier);
     if(hasDuplicateOrganizationIds(all))throw new Error("The organization hierarchy returned duplicate identifiers.");
    }
    if(frontier.length)throw new Error("The organization hierarchy exceeded the supported depth or 500-record safety limit; no partial hierarchy was displayed.");
    return all;
   };
   const active=await loadHierarchy("active");
   const archived=await loadHierarchy("archived",active);
   if(sequence!==organizationLoadSequence.current)return;
   if(hasDuplicateOrganizationIds([...active,...archived]))throw new Error("Active and archived organization records contained duplicate identifiers.");
   setOrgs(active);setArchivedOrgs(archived);setOrgState("ready");setMessage("");
  }catch(e){
   if(sequence!==organizationLoadSequence.current||(e instanceof Error&&e.name==="AbortError"))return;
   setOrgs([]);setArchivedOrgs([]);
   setOrgState(e instanceof Error&&e.message==="AUTH"?"unauthorized":"unavailable");
   setMessage(e instanceof Error&&e.message==="AUTH"?"Institutional sign-in and academic.organization.read permission are required.":e instanceof Error?e.message:"Academic organization API is unavailable. Check VITE_API_BASE_URL and API health.");
  }
 },[]);
 useEffect(()=>{if(view==="calendar"){void loadCalendars();void loadPolicies();}if(view==="organizations"){setOrgEditId(null);setOrgEditName("");void loadOrgs();}},[view,activeTenant,loadCalendars,loadPolicies,loadOrgs]);
 const searchableGroups=useMemo(()=>groups.map(group=>({...group,items:group.items.map(item=>({...item,description:meta[item.id].description}))})),[]);
 const nav=useMemo(()=>filterWorkspaceGroups(searchableGroups,search),[search,searchableGroups]);
 useEffect(()=>{
  const restoreWorkspace=()=>{const restored=viewFromLocation();setView(restored);setOpenWorkspaces(current=>addWorkspaceTab(current,restored));setTab("workspace");setMobile(false);setMessage("");};
  window.addEventListener("popstate",restoreWorkspace);
  return()=>window.removeEventListener("popstate",restoreWorkspace);
 },[]);
 const go=(id:View)=>{
  setView(id);setOpenWorkspaces(current=>addWorkspaceTab(current,id));setTab("workspace");setMobile(false);setMessage("");
  const url=new URL(window.location.href);
  if(id==="overview")url.searchParams.delete("workspace");else url.searchParams.set("workspace",id);
  const next=url.pathname+url.search+url.hash;
  const current=window.location.pathname+window.location.search+window.location.hash;
  if(next!==current)window.history.pushState({workspace:id},"",next);
 };
 async function loadCalendarHistory(calendarId:string,before?:string){
  if(before)setCalendarHistoryLoadingMore(true);else setCalendarHistoryState("loading");
  try{
   const url="/academic/calendars/"+encodeURIComponent(calendarId)+"/revisions?limit=25"+(before?"&before="+encodeURIComponent(before):"");
   const page=await request<CalendarRevision[]>(url);
   setCalendarHistory(current=>before?[...current,...page]:page);
   setCalendarHistoryCursor(page.length?page[page.length-1].calendarUpdatedAt:(before||null));
   setCalendarHistoryHasMore(page.length===25);
   setCalendarHistoryState("ready");
  }catch(error){
   if(before){setMessage("Could not load older calendar versions. Check connectivity and retry.");}
   else setCalendarHistoryState(error instanceof Error&&error.message==="AUTH"?"unauthorized":"unavailable");
  }finally{setCalendarHistoryLoadingMore(false);}
 }
 function viewCalendarHistory(calendar:Calendar){
  setCalendarHistoryId(calendar._id);setCalendarHistory([]);setCalendarHistoryCursor(null);setCalendarHistoryHasMore(false);
  setCalendarEditId(null);setCalendarEditDraft(null);setCalendarEditExpectedUpdatedAt(null);
  setTermEditId(null);setTermEditDrafts([]);setTermEditExpectedUpdatedAt(null);setCalendarForm(false);setMessage("");
  void loadCalendarHistory(calendar._id);
 }
 function closeCalendarHistory(){setCalendarHistoryId(null);setCalendarHistory([]);setCalendarHistoryCursor(null);setCalendarHistoryHasMore(false);setCalendarHistoryState("idle");setRevisionRestoreTarget(null);setRevisionRestoreReason("");}
 async function restoreCalendarRevision(event:FormEvent){
  event.preventDefault();
  const revision=revisionRestoreTarget;
  const current=revision?calendars.find(calendar=>calendar._id===revision.calendarId):undefined;
  if(!revision||!current||current.status!=="draft"||revisionRestoreReason.trim().length<10||revisionRestoreReason.trim().length>500)return;
  if(!window.confirm("Restore this historical draft snapshot as a new immutable revision? This replaces the current draft metadata and terms."))return;
  const tenantId=getActiveTenantId();
  const mutation=++calendarGovernanceSequence.current;
  setSaving(true);setMessage("");
  try{
   const restored: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(current._id)+"/revisions/restore",{method:"POST",body:JSON.stringify({sourceRevisionId:revision._id,expectedUpdatedAt:current.updatedAt,reason:revisionRestoreReason.trim()})});
   if(mutation!==calendarGovernanceSequence.current||tenantId!==getActiveTenantId())return;
   if(!isCalendarMutationResult(restored,{_id:current._id,status:"draft",updatedAfter:current.updatedAt,academicYearCode:revision.snapshot.academicYearCode,name:revision.snapshot.name,timezone:revision.snapshot.timezone,startDate:revision.snapshot.startDate,endDate:revision.snapshot.endDate,terms:revision.snapshot.terms}))throw new Error("INVALID_RESPONSE");
   setRevisionRestoreTarget(null);setRevisionRestoreReason("");
   await loadCalendars();
   if(mutation!==calendarGovernanceSequence.current||tenantId!==getActiveTenantId())return;
   await loadCalendarHistory(current._id);
   if(mutation!==calendarGovernanceSequence.current||tenantId!==getActiveTenantId())return;
   setMessage("Historical draft snapshot restored as a new immutable calendar revision.");
  }catch(error){
   if(mutation!==calendarGovernanceSequence.current||tenantId!==getActiveTenantId())return;
   setMessage(error instanceof Error&&error.message==="AUTH"?"You are not authorized to restore academic calendar revisions.":error instanceof Error&&error.message==="API"?"The calendar changed, has downstream dependencies, or the selected snapshot is not restorable. Refresh history and retry.":"Calendar revision restore failed. Refresh the current draft and review its dependencies.");
  }finally{if(mutation===calendarGovernanceSequence.current&&tenantId===getActiveTenantId())setSaving(false);}
 }
 async function saveCalendar(e:FormEvent){
  e.preventDefault();
  let payload:ReturnType<typeof buildCalendarDraftPayload>;
  try {
   payload=buildCalendarDraftPayload({academicYearCode:calCode,name:calName,timezone:calendarTimezone,startDate:calStart,endDate:calEnd,terms:termDrafts,policyId:calendarPolicyId});
  } catch(error) {
   const code=error instanceof Error?error.message:"";
   setMessage(code==="CALENDAR_CODE_INVALID"?"Academic year code must contain 2–32 letters, numbers, underscores or hyphens."
    :code==="CALENDAR_NAME_INVALID"?"Academic year name must contain 2–120 characters."
    :code==="CALENDAR_TIMEZONE_INVALID"?"Choose a valid IANA timezone."
    :code==="CALENDAR_DATE_RANGE_INVALID"?"Enter real calendar dates and ensure the end date is not before the start date."
    :code==="CALENDAR_TERM_OVERLAP"?"Academic term date ranges must not overlap."
    :"Check term codes, names, date ranges and registration/examination windows.");
   return;
  }
  setSaving(true);setMessage("");
  try {
   const created: unknown = await request<unknown>("/academic/calendars",{method:"POST",body:JSON.stringify(payload)});
   if(!isCalendarMutationResult(created,{status:"draft",academicYearCode:payload.academicYearCode,name:payload.name,timezone:payload.timezone,startDate:payload.startDate,endDate:payload.endDate,terms:payload.terms,...(payload.policyId?{policyId:payload.policyId}:{})}))throw new Error("INVALID_RESPONSE");
   setCalendarForm(false);setCalName("");setCalCode("");setCalStart("");setCalEnd("");setCalendarPolicyId("");setCalendarTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC");setTermDrafts([{code:"TERM1",name:"Term 1",startDate:"",endDate:""}]);await loadCalendars();
  } catch(error) {
   setMessage(error instanceof Error&&error.message==="AUTH"?"You are not authorized to create academic calendars.":"Calendar creation failed. The server remains authoritative for policy, tenant and lifecycle constraints.");
  } finally {setSaving(false);}
 }



 async function activateTerm(calendar:Calendar,term:{code:string;name:string;status:string}){
  if(calendar.status!=="published"||term.status!=="scheduled"||!window.confirm("Activate "+term.name+"? Only one term may be active in this calendar."))return;
  setSaving(true);setMessage("");
  try{
   const activated: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(calendar._id)+"/terms/"+encodeURIComponent(term.code)+"/activate",{method:"PATCH",body:JSON.stringify({expectedUpdatedAt:calendar.updatedAt})});
   if(!isCalendarMutationResult(activated,{_id:calendar._id,status:"published",termCode:term.code,termStatus:"active",updatedAfter:calendar.updatedAt}))throw new Error("INVALID_RESPONSE");
   await loadCalendars();setMessage(term.name+" is now active.");
  }catch(e){
   setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to activate academic terms.":e instanceof Error&&e.message==="API"?"The calendar changed, or another term is already active. Refresh and retry.":"Term activation failed. Refresh the calendar and retry.");
  }finally{setSaving(false);}
 }
 async function completeTerm(calendar:Calendar,term:{code:string;name:string;status:string}){
  if(calendar.status!=="published"||term.status!=="active"||!window.confirm("Mark "+term.name+" as completed?"))return;
  setSaving(true);setMessage("");
  try{
   const completed: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(calendar._id)+"/terms/"+encodeURIComponent(term.code)+"/complete",{method:"PATCH",body:JSON.stringify({expectedUpdatedAt:calendar.updatedAt})});
   if(!isCalendarMutationResult(completed,{_id:calendar._id,status:"published",termCode:term.code,termStatus:"completed",updatedAfter:calendar.updatedAt}))throw new Error("INVALID_RESPONSE");
   await loadCalendars();setMessage(term.name+" has been completed.");
  }catch(e){
   setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to complete academic terms.":e instanceof Error&&e.message==="API"?"The calendar changed, or the term is no longer active. Refresh and retry.":"Term completion failed. Refresh the calendar and retry.");
  }finally{setSaving(false);}
 }
 function beginTermCancellation(calendar:Calendar,term:{code:string;name:string;status:string}){if(calendar.status!=="published"||term.status!=="scheduled")return;setTermCancellationTarget({calendar,term});setTermCancellationReason("");setMessage("");}
 async function submitTermCancellation(event:FormEvent){
  event.preventDefault();
  if(!termCancellationTarget||termCancellationReason.trim().length<10||termCancellationReason.trim().length>500)return;
  const {calendar,term}=termCancellationTarget;
  const tenantId=getActiveTenantId();
  const mutation=++calendarGovernanceSequence.current;
  setSaving(true);setMessage("");
  try{
   const cancelled: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(calendar._id)+"/terms/"+encodeURIComponent(term.code)+"/cancel",{method:"PATCH",body:JSON.stringify({expectedUpdatedAt:calendar.updatedAt,reason:termCancellationReason.trim()})});
   if(mutation!==calendarGovernanceSequence.current||tenantId!==getActiveTenantId())return;
   if(!isCalendarMutationResult(cancelled,{_id:calendar._id,status:"published",termCode:term.code,termStatus:"cancelled",updatedAfter:calendar.updatedAt}))throw new Error("INVALID_RESPONSE");
   setTermCancellationTarget(null);setTermCancellationReason("");
   await loadCalendars();
   if(mutation!==calendarGovernanceSequence.current||tenantId!==getActiveTenantId())return;
   setMessage(term.name+" was cancelled. Its reason is retained in the immutable calendar revision history.");
  }catch(error){
   if(mutation!==calendarGovernanceSequence.current||tenantId!==getActiveTenantId())return;
   setMessage(error instanceof Error&&error.message==="AUTH"?"You are not authorized to cancel academic terms.":error instanceof Error&&error.message==="API"?"The term changed or has active downstream dependencies. Refresh the calendar and review its dependencies before retrying.":"Term cancellation failed. Confirm the reason and current calendar version, then retry.");
  }finally{if(mutation===calendarGovernanceSequence.current&&tenantId===getActiveTenantId())setSaving(false);}
 }
 async function archiveCalendar(calendar:Calendar){
  if(calendar.status!=="published"||!window.confirm("Archive "+calendar.name+"? Calendars with an active term cannot be archived. This is a reversible lifecycle action."))return;
  setSaving(true);setMessage("");
  try{
   const archived: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(calendar._id)+"/archive",{method:"PATCH",body:JSON.stringify({expectedUpdatedAt:calendar.updatedAt})});
   if(!isCalendarMutationResult(archived,{_id:calendar._id,status:"archived",updatedAfter:calendar.updatedAt}))throw new Error("INVALID_RESPONSE");
   await loadCalendars();setMessage("Academic calendar archived. Its history and terms are retained.");
  }catch(e){
   setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to archive academic calendars.":e instanceof Error&&e.message==="API"?"The calendar changed, or has an active term. Refresh and retry after checking its lifecycle.":"Calendar archival failed. Refresh the record and retry.");
  }finally{setSaving(false);}
 }
 async function reopenCalendar(calendar:Calendar){
  if(calendar.status!=="archived"||!window.confirm("Reopen "+calendar.name+" and return it to published status?"))return;
  setSaving(true);setMessage("");
  try{
   const reopened: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(calendar._id)+"/reopen",{method:"PATCH",body:JSON.stringify({expectedUpdatedAt:calendar.updatedAt})});
   if(!isCalendarMutationResult(reopened,{_id:calendar._id,status:"published",updatedAfter:calendar.updatedAt}))throw new Error("INVALID_RESPONSE");
   await loadCalendars();setMessage("Academic calendar reopened and returned to published status.");
  }catch(e){
   setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to reopen academic calendars.":e instanceof Error&&e.message==="API"?"The calendar changed or is not eligible to reopen. Refresh and retry.":"Calendar reopening failed. Refresh the record and retry.");
  }finally{setSaving(false);}
 }
 function editCalendarMetadata(calendar:Calendar){
  if(calendar.status!=="draft")return;
  setCalendarEditId(calendar._id);
  setCalendarEditExpectedUpdatedAt(calendar.updatedAt);
  setCalendarEditDraft({
   academicYearCode:calendar.academicYearCode,
   name:calendar.name,
   timezone:calendar.timezone||"UTC",
   startDate:String(calendar.startDate).slice(0,10),
   endDate:String(calendar.endDate).slice(0,10)
  });
  setTermEditId(null);setTermEditDrafts([]);setTermEditExpectedUpdatedAt(null);setCalendarForm(false);setMessage("");
 }
 function cancelCalendarMetadataEdit(){setCalendarEditId(null);setCalendarEditDraft(null);setCalendarEditExpectedUpdatedAt(null);}
 async function saveCalendarMetadata(e:FormEvent){
  e.preventDefault();
  if(!calendarEditId||!calendarEditDraft||!calendarEditExpectedUpdatedAt)return;
  const current=calendars.find(calendar=>calendar._id===calendarEditId);
  let payload:ReturnType<typeof buildCalendarMetadataPayload>;
  try {
   if(!current)throw new TypeError("CALENDAR_CONTEXT_INVALID");
   payload=buildCalendarMetadataPayload(calendarEditDraft,(current.terms||[]).map(term=>({...term,startDate:String(term.startDate).slice(0,10),endDate:String(term.endDate).slice(0,10)})));
  } catch(error) {
   const code=error instanceof Error?error.message:"";
   setMessage(code==="CALENDAR_DATE_RANGE_INVALID"?"Enter real calendar dates and ensure the end date is not before the start date or any existing term."
    :code==="CALENDAR_TIMEZONE_INVALID"?"Choose a valid IANA timezone."
    :"Check the academic year code, name, timezone and existing term boundaries.");
   return;
  }
  setSaving(true);setMessage("");
  try{
   const updated: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(calendarEditId),{method:"PATCH",body:JSON.stringify({...payload,endDate:payload.endDate+"T23:59:59.999Z",expectedUpdatedAt:calendarEditExpectedUpdatedAt})});
   if(!isCalendarMutationResult(updated,{_id:calendarEditId,status:"draft",updatedAfter:calendarEditExpectedUpdatedAt,...payload}))throw new Error("INVALID_RESPONSE");
   cancelCalendarMetadataEdit();await loadCalendars();setMessage("Draft calendar details updated.");
  }catch(error){
   setMessage(error instanceof Error&&error.message==="AUTH"?"You are not authorized to update academic calendar details.":error instanceof Error&&error.message==="API"?"This calendar changed after editing began, is no longer a draft, or its dates no longer contain every term. Refresh and reapply your changes.":"Calendar metadata update failed. Check the year code, timezone and date boundaries.");
  }finally{setSaving(false);}
 }
 async function saveTerms(e:FormEvent){
  e.preventDefault();
  if(!termEditId||!termEditExpectedUpdatedAt)return;
  const current=calendars.find(calendar=>calendar._id===termEditId);
  let terms:ReturnType<typeof buildCalendarTermsPayload>;
  try {
   terms=buildCalendarTermsPayload(termEditDrafts,current||null);
  } catch(error) {
   const code=error instanceof Error?error.message:"";
   setMessage(code==="CALENDAR_TERM_OVERLAP"?"Academic term date ranges must not overlap."
    :code==="CALENDAR_TERM_DATE_INVALID"?"Every term must use real dates contained within the academic year."
    :"Check unique term codes, names and complete registration/examination date windows.");
   return;
  }
  setSaving(true);setMessage("");
  try{
   const updated: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(termEditId)+"/terms",{method:"PATCH",body:JSON.stringify({terms,expectedUpdatedAt:termEditExpectedUpdatedAt})});
   if(!isCalendarMutationResult(updated,{_id:termEditId,status:"draft",updatedAfter:termEditExpectedUpdatedAt,terms}))throw new Error("INVALID_RESPONSE");
   setTermEditId(null);setTermEditDrafts([]);setTermEditExpectedUpdatedAt(null);await loadCalendars();
  }catch(error){
   setMessage(error instanceof Error&&error.message==="AUTH"?"You are not authorized to update academic calendar terms.":error instanceof Error&&error.message==="API"?"This calendar changed after the editor was opened, or is no longer a draft. Refresh the calendar and reapply your changes.":"Term update failed. Check the current calendar version and term rules.");
  }finally{setSaving(false);}
 }
 function editTerms(calendar:Calendar){setCalendarEditId(null);setCalendarEditDraft(null);setCalendarEditExpectedUpdatedAt(null);setTermEditId(calendar._id);setTermEditExpectedUpdatedAt(calendar.updatedAt);setTermEditDrafts((calendar.terms||[]).map(term=>({code:term.code,name:term.name,startDate:String(term.startDate).slice(0,10),endDate:String(term.endDate).slice(0,10),...(term.registrationStartDate?{registrationStartDate:String(term.registrationStartDate).slice(0,10)}:{}),...(term.registrationEndDate?{registrationEndDate:String(term.registrationEndDate).slice(0,10)}:{}),...(term.examinationStartDate?{examinationStartDate:String(term.examinationStartDate).slice(0,10)}:{}),...(term.examinationEndDate?{examinationEndDate:String(term.examinationEndDate).slice(0,10)}:{})})));setCalendarForm(false);}
 async function saveOrg(e:FormEvent){
  e.preventDefault();
  let payload:ReturnType<typeof buildOrganizationCreatePayload>;
  try{
   payload=buildOrganizationCreatePayload({code:orgCode,name:orgName,type:orgType,parentId:orgParentId},orgs);
  }catch(error){
   const code=error instanceof Error?error.message:"";
   setMessage(code==="ORGANIZATION_NAME_INVALID"?"Organization name must contain 2–120 characters."
    :code==="ORGANIZATION_CODE_INVALID"?"Organization code must contain 2–32 letters, numbers, underscores or hyphens."
    :code==="ORGANIZATION_TYPE_INVALID"?"Choose a supported organization type."
    :code==="ORGANIZATION_PARENT_INVALID"?"Choose an active parent of the required type before creating this organization."
    :code==="ORGANIZATION_CODE_DUPLICATE"?"An active sibling organization already uses this code."
    :"Check the organization details and active hierarchy.");
   return;
  }
  setSaving(true);setMessage("");
  try{
   const created: unknown = await request<unknown>("/academic/organizations",{method:"POST",body:JSON.stringify(payload)});
   if(!isOrganizationMutationResult(created,{code:payload.code,name:payload.name,type:payload.type,parentId:payload.parentId,status:"active"}))throw new Error("INVALID_RESPONSE");
   setOrgForm(false);setOrgName("");setOrgCode("");setOrgParentId("");await loadOrgs();
  }catch(error){
   setMessage(error instanceof Error&&error.message==="AUTH"?"You are not authorized to create academic organizations.":"Organization creation failed. The server remains authoritative for tenant scope and hierarchy rules.");
  }finally{setSaving(false);}
 }
 function editOrg(org:Organization){setOrgMoveId(null);setOrgMoveParentId("");setOrgEditId(org._id);setOrgEditName(org.name);setMessage("");}
 function cancelOrgEdit(){setOrgEditId(null);setOrgEditName("");}
 function moveOrg(org:Organization){if(org.status!=="active"||org.type==="campus")return;setOrgForm(false);setOrgEditId(null);setOrgEditName("");setOrgMoveId(org._id);setOrgMoveParentId(org.parentId||"");setMessage("");}
 function cancelOrgMove(){setOrgMoveId(null);setOrgMoveParentId("");}
 async function saveOrgUpdate(org:Organization){
  if(orgEditId!==org._id)return;
  let name:string;
  try{name=normalizeOrganizationName(orgEditName);}
  catch{setMessage("Organization name must contain 2–120 characters.");return;}
  setSaving(true);setMessage("");
  try{
   const updated: unknown = await request<unknown>("/academic/organizations/"+encodeURIComponent(org._id),{method:"PATCH",body:JSON.stringify({name,expectedUpdatedAt:org.updatedAt})});
   if(!isOrganizationMutationResult(updated,{_id:org._id,name,status:"active"}))throw new Error("INVALID_RESPONSE");
   cancelOrgEdit();await loadOrgs();
  }catch(e){
   setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to update this academic organization.":e instanceof Error&&e.message==="API"?"The organization changed or could not be saved. Refresh the hierarchy and retry.":"Organization update failed. Check the name and latest record version.");
  }finally{setSaving(false);}
 }
 async function archiveOrg(org:Organization){
  if(org.status!=="active"||orgs.some(child=>child.parentId===org._id&&child.status==="active"))return;
  if(!window.confirm("Archive "+org.name+"? This is a soft archive. The record and audit history are retained. You can restore it later from the Archived view after its parent is active."))return;
  setSaving(true);setMessage("");
  try{
   const archived: unknown = await request<unknown>("/academic/organizations/"+encodeURIComponent(org._id)+"/archive",{method:"PATCH",body:JSON.stringify({expectedUpdatedAt:org.updatedAt})});
   if(!isOrganizationMutationResult(archived,{_id:org._id,status:"archived"}))throw new Error("INVALID_RESPONSE");
   if(orgEditId===org._id)cancelOrgEdit();
   await loadOrgs();
   setMessage("Organization archived. Its record and audit history are retained.");
  }catch(e){
   setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to archive this academic organization.":e instanceof Error&&e.message==="API"?"The organization changed or has active child units. Refresh the hierarchy and retry.":"Organization archival failed. Check the latest record version and active children.");
  }finally{setSaving(false);}
 }
 async function restoreOrg(org:Organization){
  if(org.status!=="archived")return;
  if(org.parentId&&!orgs.some(parent=>parent._id===org.parentId&&parent.status==="active")){
   setMessage("Restore the parent organization before restoring this child unit.");return;
  }
  if(!window.confirm("Restore "+org.name+"? Its active status will be reinstated and recorded in the audit event stream."))return;
  setSaving(true);setMessage("");
  try{
   const restored: unknown = await request<unknown>("/academic/organizations/"+encodeURIComponent(org._id)+"/restore",{method:"PATCH",body:JSON.stringify({expectedUpdatedAt:org.updatedAt})});
   if(!isOrganizationMutationResult(restored,{_id:org._id,status:"active"}))throw new Error("INVALID_RESPONSE");
   await loadOrgs();
   setOrgView("active");
   setMessage("Organization restored. Refresh the hierarchy to review its active parent-child relationships.");
  }catch(e){
   setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to restore this academic organization.":e instanceof Error&&e.message==="API"?"The parent must be active and the organization version must be current. Refresh the hierarchy and retry.":"Organization restoration failed. Check the latest record version and parent status.");
  }finally{setSaving(false);}
 }
 async function saveOrgMove(org:Organization){
  if(orgMoveId!==org._id||org.status!=="active")return;
  const newParentId=orgMoveParentId||null;
  if(org.type==="department"&&!newParentId){setMessage("A department must remain under a faculty or school.");return;}
  if(newParentId===org.parentId){setMessage("Choose a different valid parent before saving.");return;}
  if(!window.confirm("Move "+org.name+" to "+(newParentId?orgs.find(parent=>parent._id===newParentId)?.name||"the selected parent":"the university root")+"? Its complete descendant hierarchy will move with it."))return;
  setSaving(true);setMessage("");
  try{
   const parent = newParentId ? orgs.find(item=>item._id===newParentId) : undefined;
   const expectedAncestors = parent ? [...parent.ancestorIds,parent._id] : [];
   const moved: unknown = await request<unknown>("/academic/organizations/"+encodeURIComponent(org._id)+"/reparent",{method:"PATCH",body:JSON.stringify({newParentId,expectedUpdatedAt:org.updatedAt})});
   if(!isOrganizationMutationResult(moved,{_id:org._id,status:"active",parentId:newParentId,ancestorIds:expectedAncestors,depth:expectedAncestors.length}))throw new Error("INVALID_RESPONSE");
   cancelOrgMove();
   await loadOrgs();
   setMessage("Organization subtree moved successfully. The active and archived hierarchy records have been reloaded where available.");
  }catch(e){
   setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to reparent this academic organization.":e instanceof Error&&e.message==="API"?"The hierarchy changed or the requested parent is invalid. Refresh the hierarchy and retry.":"Organization reparenting failed. Check parent type, maximum depth and current record version.");
  }finally{setSaving(false);}
 }
 async function publish(id:string){try{const published: unknown = await request<unknown>("/academic/calendars/"+encodeURIComponent(id)+"/publish",{method:"POST"});if(!isCalendarMutationResult(published,{_id:id,status:"published"}))throw new Error("INVALID_RESPONSE");await loadCalendars();}catch(e){setMessage(e instanceof Error&&e.message==="AUTH"?"You are not authorized to publish this calendar.":e instanceof Error&&e.message==="INVALID_RESPONSE"?"The publication response failed calendar identity and published-state validation. Refresh before assuming publication completed.":"Calendar publication failed. Check validation and API.");}}
 const closeWorkspace=(closing:View)=>{
  const result=closeWorkspaceTab(openWorkspaces,view,closing);
  if(result.openTabs===openWorkspaces)return;
  setOpenWorkspaces(result.openTabs);
  if(result.active!==view){
   setView(result.active);
   const url=new URL(window.location.href);
   if(result.active==="overview")url.searchParams.delete("workspace");else url.searchParams.set("workspace",result.active);
   window.history.pushState({workspace:result.active},"",url.pathname+url.search+url.hash);
  }
 };
 const action=view==="calendar"?<button className="btn primary" onClick={()=>setCalendarForm(!calendarForm)}>＋ New calendar</button>:view==="organizations"?<button className="btn primary" onClick={()=>setOrgForm(!orgForm)}>＋ Add organization</button>:null;
 return <div className="app-shell">
 <aside id="ulms-sidebar" aria-label="ULMS workspace navigation" className={"sidebar "+(mobile?"mobile-open":"")}><a className="brand" href="#overview" onClick={e=>{e.preventDefault();go("overview");}}><span className="brand-mark">U</span><span>ULMS<small>UNIVERSITY PLATFORM</small></span></a>
 <div className="tenant"><span className="tenant-icon">I</span><span><b>{activeTenant||"Institution workspace"}</b><small>{authenticated?(activeTenant?"Verified tenant context":"Select an institution"):"Tenant context required"}</small></span><span className="chevron">⌄</span></div>
 <label className="nav-search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search workspaces" aria-controls="ulms-primary-navigation" placeholder="Find a workspace..." value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={event=>{if(event.key==="Escape"&&search){setSearch("");event.currentTarget.blur();}}}/></label>
 <nav id="ulms-primary-navigation" aria-label="Primary navigation">{nav.length===0?<p className="nav-empty" role="status">No workspaces match “{search.trim()}”. Press Escape to clear search.</p>:nav.map(g=><div className="nav-group" key={g.title}><p>{g.title}</p>{g.items.map(i=><button key={i.id} type="button" className={"nav-item "+(view===i.id?"active":"")} aria-current={view===i.id?"page":undefined} onClick={()=>go(i.id)}><span className="nav-icon" aria-hidden="true">{i.icon}</span>{i.label}{i.api&&<small>API</small>}</button>)}</div>)}</nav>
 <div className="sidebar-bottom"><div className={"connection "+(online?"online":"offline")}><i/>{online?"Network available":"Offline — cached shell only"}</div><div className="guest"><span>{authenticated?"✓":"?"}</span><div><b>{authenticated?"Authenticated session":"Guest workspace"}</b><small>{authenticated?"Bearer token in memory":"Sign-in required for tenant data"}</small></div></div></div></aside>
 {mobile&&<button type="button" className="sidebar-backdrop" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
 <main className="main-area"><header className="topbar"><button ref={mobileMenuButton} type="button" className="mobile-menu" onClick={()=>setMobile(open=>!open)} aria-label={mobile?"Close navigation":"Open navigation"} aria-expanded={mobile} aria-controls="ulms-sidebar">☰</button><div className="breadcrumb">ULMS <span>/</span><b>{meta[view].title}</b></div><div className="top-actions">{authenticated&&tenantIds.length>1&&<label className="tenant-switcher"><span>Institution</span><select aria-label="Select institution" value={activeTenant||""} onChange={event=>{const value=event.target.value||null;replaceActiveTenantContext(value);setActiveTenant(value);setCalendars([]);setPolicies([]);setOrgs([]);setArchivedOrgs([]);setCalState("idle");setOrgState("idle");setPolicyState("idle");setCalendarForm(false);setOrgForm(false);setCalendarEditId(null);setCalendarEditDraft(null);setCalendarEditExpectedUpdatedAt(null);setTermEditId(null);setTermEditDrafts([]);setTermEditExpectedUpdatedAt(null);setOrgEditId(null);setOrgEditName("");setOrgMoveId(null);setOrgMoveParentId("");setCalendarHistoryId(null);setCalendarHistory([]);setCalendarHistoryState("idle");setCalendarHistoryCursor(null);setCalendarHistoryHasMore(false);setCalendarHistoryLoadingMore(false);setMessage("Institution changed. Tenant-scoped data is being reloaded.");}}><option value="">Select institution</option>{tenantIds.map(id=><option key={id} value={id}>{id}</option>)}</select></label>}{offlineCacheWarning&&<span className="offline-chip" role="status">OFFLINE CACHE CLEANUP NEEDS ATTENTION</span>}{!online&&<span className="offline-chip" role="status">OFFLINE · READ-ONLY SHELL</span>}{view!=="devices"&&installPrompt&&!installed&&<button className="install-app" onClick={()=>void installApp()} disabled={installing}>{installing?"Opening…":"Install ULMS"}</button>}<span className="environment">FOUNDATION BUILD</span><button className="notify" type="button" aria-label="Open notifications workspace" onClick={()=>go("notifications")}>♧</button><button className="guest-chip" onClick={()=>void (authenticated?signOut():signIn())}><span>{authenticated?"✓":"?"}</span> {authenticated?"Sign out":"Sign in"} ⌄</button></div></header>
 
 <div className="content">{!online&&<div className="offline-notice" role="status"><b>You are offline.</b> ULMS can display its cached application shell, but live records, sign-in, and changes require a network connection. No edits are queued for later submission.</div>}{authMessage&&<div className="alert" role="alert">{authMessage}</div>}<div className="tabs" role="tablist" aria-label="Primary workspace views">
 <button ref={node=>{workspaceTabRefs.current[0]=node;}} id="ulms-app-tab-workspace" type="button" role="tab" aria-selected={tab==="workspace"} aria-controls="ulms-app-panel-workspace" tabIndex={tab==="workspace"?0:-1} className={tab==="workspace"?"selected":""} onClick={()=>setTab("workspace")} onKeyDown={event=>handleWorkspaceTabKeyDown(event,0)}>Workspace</button>
 <button ref={node=>{workspaceTabRefs.current[1]=node;}} id="ulms-app-tab-activity" type="button" role="tab" aria-selected={tab==="activity"} aria-controls="ulms-app-panel-activity" tabIndex={tab==="activity"?0:-1} className={tab==="activity"?"selected":""} onClick={()=>setTab("activity")} onKeyDown={event=>handleWorkspaceTabKeyDown(event,1)}>Activity</button>
 </div>
 {tab==="workspace"&&<WorkspaceTabs openTabs={openWorkspaces} active={view} onSelect={id=>{if(id!==view)go(id);}} onClose={closeWorkspace} panelId="ulms-app-panel-workspace"/>}
 <section id="ulms-app-panel-activity" role="tabpanel" aria-labelledby="ulms-app-tab-activity" tabIndex={0} hidden={tab!=="activity"}>{tab==="activity"&&<><Heading view="mywork"/><AuthenticatedActivityWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>}</section>
 <section id="ulms-app-panel-workspace" role="tabpanel" aria-labelledby="ulms-app-tab-workspace" tabIndex={0} hidden={tab!=="workspace"}>{tab==="workspace"&&<>{view==="overview"?<Overview go={go} authenticated={authenticated} activeTenant={activeTenant} oidcConfigured={Boolean((import.meta.env.VITE_OIDC_ISSUER as string|undefined)?.trim()&&(import.meta.env.VITE_OIDC_CLIENT_ID as string|undefined)?.trim())}/>:view==="catalog"?<ModuleCatalog onNavigate={next=>go(next as View)}/>:
 view==="notifications"?<><Heading view={view}/><AuthenticatedNotificationsWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="agents"?<><Heading view={view}/><ChatAgentWorkspace key={activeTenant||"no-active-tenant"} request={request} stream={streamAgentEvents}/></>:
 view==="aiEducation"?<><Heading view={view}/><AIEducationProductsWorkspace key={activeTenant||"no-active-tenant"} request={request} stream={streamAgentEvents}/></>:
 view==="calendarPolicies"?<><Heading view={view}/><AcademicCalendarPolicyWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="timetable"?<><Heading view={view}/><AcademicTimetableWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="timetableAttendance"?<><Heading view={view}/><AcademicTimetableWorkspace key={(activeTenant||"no-active-tenant")+"-attendance-timetable"} request={request}/><AttendanceOperationsWorkspace key={(activeTenant||"no-active-tenant")+"-attendance"} request={request}/></>:
 view==="library"?<><Heading view={view}/><LibraryWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="finance"?<><Heading view={view}/><FinanceWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="calendar"?<><Heading view={view} action={action}/>{message&&<div className="alert" role="status">{message}</div>}{termCancellationTarget&&<form className="form-panel" onSubmit={submitTermCancellation}><div className="panel-head"><div><h2>Cancel {termCancellationTarget.term.name}</h2><p>{termCancellationTarget.calendar.name} · {termCancellationTarget.term.code}. Only scheduled terms without active downstream dependencies can be cancelled.</p></div><button type="button" className="close" onClick={()=>{setTermCancellationTarget(null);setTermCancellationReason("");}}>×</button></div><label>Cancellation reason (10–500 characters)<textarea required minLength={10} maxLength={500} rows={3} value={termCancellationReason} onChange={event=>setTermCancellationReason(event.target.value)}/></label><div className="form-actions"><button type="button" className="btn secondary" onClick={()=>{setTermCancellationTarget(null);setTermCancellationReason("");}}>Keep term</button><button type="submit" className="btn primary" disabled={saving||termCancellationReason.trim().length<10}>{saving?"Cancelling…":"Confirm cancellation"}</button></div><p className="inline-note">The server rechecks the current calendar revision and all active term dependencies. Cancellation reason and lifecycle change are committed together with immutable history and the transactional event.</p></form>}{calendarForm&&<form className="form-panel" onSubmit={saveCalendar}><div className="panel-head"><div><h2>Create academic calendar</h2><p>Create a draft calendar with at least one non-overlapping term.</p></div><button type="button" className="close" onClick={()=>setCalendarForm(false)}>×</button></div><div className="form-grid"><label>Calendar name<input required minLength={2} maxLength={120} value={calName} onChange={e=>setCalName(e.target.value)} placeholder="Academic year 2027/28"/></label><label>Academic year code<input required pattern="[A-Z0-9_-]{2,32}" value={calCode} onChange={e=>setCalCode(e.target.value.toUpperCase())} placeholder="2027-2028"/></label><label>Calendar start date<input type="date" required value={calStart} onChange={e=>setCalStart(e.target.value)}/></label><label>Calendar end date<input type="date" min={calStart||undefined} required value={calEnd} onChange={e=>setCalEnd(e.target.value)}/></label><label>Institutional date policy<select value={calendarPolicyId} onChange={e=>{const value=e.target.value;setCalendarPolicyId(value);const selected=policies.find(policy=>policy._id===value);setCalendarTimezone(selected?.timezone||Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC");}}><option value="">No policy pin</option>{policies.map(policy=><option key={policy._id} value={policy._id}>{policy.policyCode} v{policy.version} · {policy.name}</option>)}</select></label><label>Calendar timezone<input required maxLength={100} value={calendarTimezone} disabled={Boolean(calendarPolicyId)} onChange={e=>setCalendarTimezone(e.target.value)} placeholder="Europe/Amsterdam"/></label></div>{policyState==="unavailable"&&<p className="form-hint">Published institutional policies could not be loaded. A policy may be pinned only when its current version is published and available to this tenant.</p>}{calendarPolicyId&&(()=>{const selected=policies.find(policy=>policy._id===calendarPolicyId);return selected?<p className="form-hint">Pinned policy timezone: {selected.timezone}. Calendar start must match policy month {selected.academicYearBoundary.month}, day {selected.academicYearBoundary.day}; calendar and term dates must fall within the policy effective period. Allowed term count: {selected.termRules.minimumTerms}–{selected.termRules.maximumTerms}; term duration: {selected.termRules.minimumDurationDays}–{selected.termRules.maximumDurationDays} days. Registration limit: {selected.registrationWindowDays} day(s); examination limit: {selected.examinationWindowDays} day(s). Institutional holidays: {selected.holidays.length} configured range(s).</p>:null;})()}<div className="terms-heading"><div><b>Academic terms</b><small>Up to 16 terms; dates must fall within the calendar and must not overlap.</small></div><button type="button" className="btn secondary" disabled={termDrafts.length>=16} onClick={()=>setTermDrafts(current=>[...current,{code:"TERM"+(current.length+1),name:"Term "+(current.length+1),startDate:"",endDate:""}])}>＋ Add term</button></div><div className="term-list">{termDrafts.map((term,index)=><div className="term-editor" key={index}><div className="term-editor-title"><b>Term {index+1}</b><button type="button" className="text-button" disabled={termDrafts.length===1} onClick={()=>setTermDrafts(current=>current.filter((_,i)=>i!==index))}>Remove</button></div><div className="term-grid"><label>Term code<input required pattern="[A-Z0-9_-]{1,24}" value={term.code} onChange={e=>setTermDrafts(current=>current.map((item,i)=>i===index?{...item,code:e.target.value.toUpperCase()}:item))}/></label><label>Term name<input required minLength={2} maxLength={100} value={term.name} onChange={e=>setTermDrafts(current=>current.map((item,i)=>i===index?{...item,name:e.target.value}:item))}/></label><label>Start date<input type="date" required min={calStart||undefined} max={calEnd||undefined} value={term.startDate} onChange={e=>setTermDrafts(current=>current.map((item,i)=>i===index?{...item,startDate:e.target.value}:item))}/></label><label>End date<input type="date" required min={term.startDate||calStart||undefined} max={calEnd||undefined} value={term.endDate} onChange={e=>setTermDrafts(current=>current.map((item,i)=>i===index?{...item,endDate:e.target.value}:item))}/></label><label>Registration opens<input type="date" value={term.registrationStartDate||""} onChange={e=>setTermDrafts(current=>current.map((item,i)=>i===index?{...item,registrationStartDate:e.target.value}:item))}/></label><label>Registration closes<input type="date" min={term.registrationStartDate||undefined} value={term.registrationEndDate||""} onChange={e=>setTermDrafts(current=>current.map((item,i)=>i===index?{...item,registrationEndDate:e.target.value}:item))}/></label><label>Examination opens<input type="date" min={term.endDate||undefined} value={term.examinationStartDate||""} onChange={e=>setTermDrafts(current=>current.map((item,i)=>i===index?{...item,examinationStartDate:e.target.value}:item))}/></label><label>Examination closes<input type="date" min={term.examinationStartDate||term.endDate||undefined} value={term.examinationEndDate||""} onChange={e=>setTermDrafts(current=>current.map((item,i)=>i===index?{...item,examinationEndDate:e.target.value}:item))}/></label></div></div>)}</div><div className="form-actions"><button type="button" className="btn secondary" onClick={()=>setCalendarForm(false)}>Cancel</button><button className="btn primary" disabled={saving}>{saving?"Creating…":"Create draft"}</button></div></form>}{calendarEditId&&calendarEditDraft&&<form className="form-panel" onSubmit={saveCalendarMetadata}><div className="panel-head"><div><h2>Edit draft calendar details</h2><p>Changes are version-checked. Existing terms must remain inside the revised calendar dates.</p></div><button type="button" className="close" onClick={cancelCalendarMetadataEdit}>×</button></div><div className="form-grid"><label>Calendar name<input required minLength={2} maxLength={120} value={calendarEditDraft.name} onChange={e=>setCalendarEditDraft(current=>current?{...current,name:e.target.value}:current)}/></label><label>Academic year code<input required pattern="[A-Z0-9_-]{2,32}" value={calendarEditDraft.academicYearCode} onChange={e=>setCalendarEditDraft(current=>current?{...current,academicYearCode:e.target.value.toUpperCase()}:current)}/></label><label>Timezone<input required maxLength={100} value={calendarEditDraft.timezone} onChange={e=>setCalendarEditDraft(current=>current?{...current,timezone:e.target.value}:current)} placeholder="Europe/Amsterdam"/></label><label>Calendar start date<input type="date" required value={calendarEditDraft.startDate} onChange={e=>setCalendarEditDraft(current=>current?{...current,startDate:e.target.value}:current)}/></label><label>Calendar end date<input type="date" required min={calendarEditDraft.startDate||undefined} value={calendarEditDraft.endDate} onChange={e=>setCalendarEditDraft(current=>current?{...current,endDate:e.target.value}:current)}/></label></div><div className="form-actions"><button type="button" className="btn secondary" onClick={cancelCalendarMetadataEdit}>Cancel</button><button className="btn primary" disabled={saving}>{saving?"Saving…":"Save details"}</button></div></form>}{termEditId&&<form className="form-panel" onSubmit={saveTerms}><div className="panel-head"><div><h2>Edit academic terms</h2><p>Only draft calendars can be changed. Dates must remain within the calendar and terms must not overlap.</p></div><button type="button" className="close" onClick={()=>{setTermEditId(null);setTermEditDrafts([]);setTermEditExpectedUpdatedAt(null);}}>×</button></div><div className="term-list">{termEditDrafts.map((term,index)=><div className="term-editor" key={index}><div className="term-editor-title"><b>Term {index+1}</b><button type="button" className="text-button" disabled={termEditDrafts.length===1} onClick={()=>setTermEditDrafts(current=>current.filter((_,i)=>i!==index))}>Remove</button></div><div className="term-grid"><label>Term code<input required pattern="[A-Z0-9_-]{1,24}" value={term.code} onChange={e=>setTermEditDrafts(current=>current.map((item,i)=>i===index?{...item,code:e.target.value.toUpperCase()}:item))}/></label><label>Term name<input required minLength={2} maxLength={100} value={term.name} onChange={e=>setTermEditDrafts(current=>current.map((item,i)=>i===index?{...item,name:e.target.value}:item))}/></label><label>Start date<input type="date" required value={term.startDate} onChange={e=>setTermEditDrafts(current=>current.map((item,i)=>i===index?{...item,startDate:e.target.value}:item))}/></label><label>End date<input type="date" required min={term.startDate||undefined} value={term.endDate} onChange={e=>setTermEditDrafts(current=>current.map((item,i)=>i===index?{...item,endDate:e.target.value}:item))}/></label><label>Registration opens<input type="date" value={term.registrationStartDate||""} onChange={e=>setTermEditDrafts(current=>current.map((item,i)=>i===index?{...item,registrationStartDate:e.target.value}:item))}/></label><label>Registration closes<input type="date" min={term.registrationStartDate||undefined} value={term.registrationEndDate||""} onChange={e=>setTermEditDrafts(current=>current.map((item,i)=>i===index?{...item,registrationEndDate:e.target.value}:item))}/></label><label>Examination opens<input type="date" min={term.endDate||undefined} value={term.examinationStartDate||""} onChange={e=>setTermEditDrafts(current=>current.map((item,i)=>i===index?{...item,examinationStartDate:e.target.value}:item))}/></label><label>Examination closes<input type="date" min={term.examinationStartDate||term.endDate||undefined} value={term.examinationEndDate||""} onChange={e=>setTermEditDrafts(current=>current.map((item,i)=>i===index?{...item,examinationEndDate:e.target.value}:item))}/></label></div></div>)}</div><div className="terms-heading"><button type="button" className="btn secondary" disabled={termEditDrafts.length>=16} onClick={()=>setTermEditDrafts(current=>[...current,{code:"TERM"+(current.length+1),name:"Term "+(current.length+1),startDate:"",endDate:""}])}>＋ Add term</button><small>{termEditDrafts.length} / 16 terms</small></div><div className="form-actions"><button type="button" className="btn secondary" onClick={()=>{setTermEditId(null);setTermEditDrafts([]);setTermEditExpectedUpdatedAt(null);}}>Cancel</button><button className="btn primary" disabled={saving||termEditDrafts.length===0}>{saving?"Saving…":"Save terms"}</button></div></form>}{calendarHistoryId&&<CalendarHistoryPanel calendarId={calendarHistoryId} state={calendarHistoryState} rows={calendarHistory} hasMore={calendarHistoryHasMore} loadingMore={calendarHistoryLoadingMore} currentCalendar={calendars.find(calendar=>calendar._id===calendarHistoryId)} restoreTarget={revisionRestoreTarget} restoreReason={revisionRestoreReason} saving={saving} onRestoreSelect={revision=>{setRevisionRestoreTarget(revision);setRevisionRestoreReason("");}} onRestoreReasonChange={setRevisionRestoreReason} onRestoreSubmit={restoreCalendarRevision} onRestoreCancel={()=>{setRevisionRestoreTarget(null);setRevisionRestoreReason("");}} onLoadMore={()=>{if(calendarHistoryCursor)void loadCalendarHistory(calendarHistoryId,calendarHistoryCursor);}} onClose={closeCalendarHistory}/>}<CalendarPanel state={calState} rows={calendars} retry={loadCalendars} publish={publish} editTerms={editTerms} editMetadata={editCalendarMetadata} archiveCalendar={archiveCalendar} reopenCalendar={reopenCalendar} activateTerm={activateTerm} completeTerm={completeTerm} viewHistory={viewCalendarHistory} manageDependencies={(calendar,term)=>setTermDependencyTarget({calendarId:calendar._id,termCode:term.code,termName:term.name,termStatus:term.status})} cancelTerm={beginTermCancellation}/>{termDependencyTarget&&<AcademicTermDependenciesWorkspace key={(activeTenant||"no-active-tenant")+":"+termDependencyTarget.calendarId+":"+termDependencyTarget.termCode} request={request} {...termDependencyTarget} onClose={()=>setTermDependencyTarget(null)}/>}</>:
 view==="organizations"?<><Heading view={view} action={action}/>{message&&<div className="alert">{message}</div>}{orgForm&&<form className="form-panel" onSubmit={saveOrg}><div className="panel-head"><div><h2>Add academic organization</h2><p>Create a valid parent-child unit in the active tenant hierarchy.</p></div><button type="button" className="close" onClick={()=>setOrgForm(false)}>×</button></div><div className="form-grid"><label>Organization name<input required minLength={2} maxLength={120} value={orgName} onChange={e=>setOrgName(e.target.value)} placeholder="Faculty of Science"/></label><label>Organization code<input required pattern="[A-Z0-9_-]{2,32}" value={orgCode} onChange={e=>setOrgCode(e.target.value.toUpperCase())} placeholder="SCI"/></label><label>Organization type<select value={orgType} onChange={e=>{setOrgType(e.target.value);setOrgParentId("");}}><option value="campus">Campus · root</option><option value="faculty">Faculty · under campus</option><option value="school">School · under campus</option><option value="department">Department · under faculty or school</option></select></label>{orgType!=="campus"&&<label>Parent organization<select required value={orgParentId} onChange={e=>setOrgParentId(e.target.value)}><option value="">Select a valid parent</option>{orgs.filter(o=>orgType==="department"?["faculty","school"].includes(o.type):(orgType==="faculty"||orgType==="school")?o.type==="campus":false).map(o=><option key={o._id} value={o._id}>{o.name} · {o.code} ({o.type})</option>)}</select></label>}</div>{orgType!=="campus"&&orgs.filter(o=>orgType==="department"?["faculty","school"].includes(o.type):o.type==="campus").length===0&&<p className="form-hint">Create the required parent organization first. A faculty or school must belong to a campus; a department must belong to a faculty or school.</p>}<div className="form-actions"><button type="button" className="btn secondary" onClick={()=>setOrgForm(false)}>Cancel</button><button className="btn primary" disabled={saving}>{saving?"Creating…":"Create organization"}</button></div></form>}<OrganizationPanel state={orgState} rows={orgView==="active"?orgs:archivedOrgs} activeRows={orgs} archivedRows={archivedOrgs} view={orgView} onViewChange={setOrgView} retry={loadOrgs} editingId={orgEditId} editName={orgEditName} onEditNameChange={setOrgEditName} onEdit={editOrg} onCancelEdit={cancelOrgEdit} onSaveEdit={saveOrgUpdate} onArchive={archiveOrg} onRestore={restoreOrg} movingId={orgMoveId} moveParentId={orgMoveParentId} onMoveParentIdChange={setOrgMoveParentId} onMove={moveOrg} onCancelMove={cancelOrgMove} onSaveMove={saveOrgMove} saving={saving}/></>:
 view==="institutionalResources"?<><Heading view={view}/><InstitutionalResourceWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 (view==="gradebook"||view==="assessment")?<GradebookWorkspace key={activeTenant||"no-active-tenant"} accessToken={authenticated?getAccessToken()??undefined:undefined}/> :
 view==="learning"?<><Heading view={view}/><LearningWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:view==="courses"?<CourseOfferingWorkspace key={activeTenant||"no-active-tenant"} request={request}/>:
 view==="academicStructure"?<><Heading view={view}/><CurriculumWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="enrolment"?<><Heading view={view}/><EnrollmentWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:view==="admissions"?<><Heading view={view}/><AdmissionsWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="studentPortal"?<><StudentPortalNavigation onNavigate={next=>go(next as View)}/><StudentProfileWorkspace key={activeTenant||"no-active-tenant"} request={request}/><StudentReleasedResultsWorkspace key={activeTenant||"no-active-tenant"} accessToken={authenticated?getAccessToken()??undefined:undefined}/><LearningWorkspace key={(activeTenant||"no-active-tenant")+"-learning"} request={request}/><StudentEnrollmentWorkspace key={(activeTenant||"no-active-tenant")+"-self-enrolment"} request={request}/></>:
 view==="students"?<><Heading view={view}/><StudentRecordsWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="staff"?<><Heading view={view}/><StaffProfileWorkspace key={activeTenant||"no-active-tenant"} request={request}/></>:
 view==="facultyPortal"?<FacultyWorkspace onNavigate={next=>go(next)}/>:
 (view==="academicAdmin"||view==="universityManagement"||view==="platformOperations")?<RoleWorkspace view={view} onNavigate={next=>go(next)}/>:
 view==="settings"?<><PreferencesWorkspace/><NotificationPreferencesWorkspace request={request}/></>:view==="devices"?<DeviceWorkspace installAvailable={Boolean(installPrompt)} installed={installed} installStatus={installStatus} installing={installing} onInstall={installApp}/>:view==="tenantFixtures"?<TenantDemoFixtureConsumer key={activeTenant??"no-active-tenant"} accessToken={authenticated?getAccessToken()??undefined:undefined} tenantId={activeTenant??undefined}/>:view==="macEnvironment"?<MacEnvironmentConsole accessToken={authenticated?getAccessToken()??undefined:undefined} platformAdminVerified={platformHostingAccess}/>:view==="mac"?<MacDemoDataConsole accessToken={authenticated?getAccessToken()??undefined:undefined}/>:view==="mad"?<MadOperationsOverview accessToken={authenticated?getAccessToken()??undefined:undefined}/>:view==="policies"?<MacAuthorizationPolicyConsole accessToken={authenticated?getAccessToken()??undefined:undefined}/>:view==="audit"?<MacPlatformAuditConsole accessToken={authenticated?getAccessToken()??undefined:undefined}/>:view==="grantInventory"?<MacGrantInventoryPanel accessToken={authenticated?getAccessToken()??undefined:undefined}/>:
 view==="hosting"?<MacEnvironmentConsole accessToken={authenticated?getAccessToken()??undefined:undefined} platformAdminVerified={platformHostingAccess}><HostingDeploymentWorkspace accessToken={authenticated?getAccessToken()??undefined:undefined}/></MacEnvironmentConsole>:
 view==="communications"&&activeTenant?<><AnnouncementWorkspace key={activeTenant} request={request} tenantId={activeTenant}/><CommunicationAudienceWorkspace key={activeTenant+"-audiences"} request={request}/></>:
 <DomainWorkspace key={`${activeTenant??"no-active-tenant"}:${view}`} view={view as "courses"|"enrolment"|"learning"|"assessment"|"students"|"staff"|"records"|"finance"|"library"|"communications"|"tenant"|"integrations"|"settings"|"mywork"|"studentPortal"|"facultyPortal"|"academicAdmin"|"universityManagement"|"platformOperations"|"developer"|"devices"|"policies"|"audit"|"identityAccess"|"tenantLifecycle"|"admissions"|"academicStructure"|"learningContent"|"timetableAttendance"|"notifications"|"research"|"quality"|"facilities"|"reporting"|"search"|"recordsManagement"|"hosting"|"aiGateway"|"agents"|"marketplace"|"partners"|"billing"|"studentServices"} onNavigate={next=>go(next as View)}/> }</>}</section>
 <footer className="footer"><span>ULMS · University Learning Management System</span><span>Architecture-aligned foundation · No synthetic production data</span></footer></div></main></div>;
}
function Overview({go,authenticated,activeTenant,oidcConfigured}:{go:(v:View)=>void;authenticated:boolean;activeTenant:string|null;oidcConfigured:boolean}){
 const connectedSlices=new Set<View>(["calendar","timetable","calendarPolicies","organizations","institutionalResources","gradebook","courses","enrolment","academicStructure"]);
 const partialSlices=new Set<View>(["learning","assessment","admissions"]);
 const cards=groups
  .filter(group=>group.title!=="MY WORKSPACE")
  .flatMap(group=>group.items
   .filter(item=>item.id!=="mac"&&item.id!=="mad")
   .map(item=>({id:item.id,title:meta[item.id].title,detail:meta[item.id].description,tag:group.title,readiness:connectedSlices.has(item.id)?"connected":partialSlices.has(item.id)?"partial":"planned"})));
 return <><section className="hero"><div><p className="eyebrow light">ONE CONNECTED UNIVERSITY ECOSYSTEM</p><h1>Good work starts with a connected campus.</h1><p>One modular workspace for academic operations, teaching and learning, people, records and institutional services.</p><button className="btn hero-btn" onClick={()=>go("calendar")}>Open academic operations →</button><small>Tenant data appears after secure sign-in</small></div><div className="orbit" aria-hidden="true"><div className="orbit-core">U</div><i>A</i><b>L</b><em>P</em></div></section>
 <div className="section-title"><div><p className="eyebrow">YOUR UNIVERSITY</p><h2>All workspaces</h2><p>{cards.length} destinations across academic, learning, role-based and platform operations.</p></div><Pill tone="amber">Foundation environment</Pill></div>
 <section className="domain-grid" aria-label="All university workspaces">{cards.map((c,i)=><button className="domain-card" key={c.id} onClick={()=>go(c.id)}><div className="card-top"><span>{String(i+1).padStart(2,"0")}</span><b>{c.tag}</b></div><h3>{c.title}</h3><p>{c.detail}</p><div className="card-bottom"><Pill tone={c.readiness==="connected"?"green":"amber"}>{c.readiness==="connected"?"API-backed slice · broader lifecycle pending":c.readiness==="partial"?"Partial API coverage · workflows pending":"Foundation only · API integration pending"}</Pill><span>↗</span></div></button>)}</section>
 <div className="section-title lower"><div><p className="eyebrow">PLATFORM GOVERNANCE</p><h2>Control and operational visibility</h2><p>Distinct responsibilities on shared platform foundations.</p></div></div>
 <section className="governance-grid"><button className="governance-card" onClick={()=>go("mac")}><span className="gov-icon">⬡</span><div><p className="eyebrow">PLATFORM CONTROL</p><h3>MAC</h3><b>Master Admin Console</b><p>Controls and configures tenants, platform policy, integrations and ecosystem governance.</p><strong>Explore control surface →</strong></div></button><button className="governance-card" onClick={()=>go("mad")}><span className="gov-icon">◉</span><div><p className="eyebrow">OPERATIONAL VISIBILITY</p><h3>MAD</h3><b>Master Admin Dashboard</b><p>Shows verified platform grants, pending demo-data approvals, tenant memberships, demo-data lifecycle counts and recent platform-admin action outcomes. Broader health, resource, finance and alert metrics remain pending authoritative integrations.</p><strong>Explore operations view →</strong></div></button></section>
 <section className="bottom-grid"><div className="panel"><div className="panel-head"><h3>Quick access</h3></div><div className="quick-links">{(["calendar","organizations","learning","records"] as View[]).map(v=><button key={v} onClick={()=>go(v)}>{meta[v].title}<b>→</b></button>)}</div></div><div className="panel"><div className="panel-head"><h3>Environment readiness</h3><Pill tone="amber">Not verified</Pill></div>{getOverviewReadiness({authenticated,activeTenant,oidcConfigured}).map(({label,value})=><div className="readiness" key={label}><span>{label}</span><small>{value}</small></div>)}</div></section></>;
}
function CalendarPanel({state,rows,retry,publish,editTerms,editMetadata,archiveCalendar,reopenCalendar,activateTerm,completeTerm,viewHistory,manageDependencies,cancelTerm}:{state:ApiState;rows:Calendar[];retry:()=>void;publish:(id:string)=>void;editTerms:(calendar:Calendar)=>void;editMetadata:(calendar:Calendar)=>void;archiveCalendar:(calendar:Calendar)=>void;reopenCalendar:(calendar:Calendar)=>void;activateTerm:(calendar:Calendar,term:{code:string;name:string;status:string})=>void;completeTerm:(calendar:Calendar,term:{code:string;name:string;status:string})=>void;viewHistory:(calendar:Calendar)=>void;manageDependencies:(calendar:Calendar,term:{code:string;name:string;status:string})=>void;cancelTerm:(calendar:Calendar,term:{code:string;name:string;status:string})=>void}){
 const [query,setQuery]=useState("");
 const [statusFilter,setStatusFilter]=useState("all");
 const normalizedQuery=query.trim().toLocaleLowerCase();
 const visibleRows=rows.filter(calendar=>
  (statusFilter==="all"||calendar.status===statusFilter)&&
  [calendar.name,calendar.academicYearCode,calendar.policyRef?.policyCode||"",...(calendar.terms||[]).flatMap(term=>[term.code,term.name,term.status])]
   .join(" ").toLocaleLowerCase().includes(normalizedQuery)
 );
 if(state==="loading"||state==="idle")return <div className="panel loading" role="status" aria-live="polite" aria-atomic="true">Loading academic calendars…</div>;
 if(state!=="ready")return <div className="panel"><Empty title={state==="unauthorized"?"Institutional sign-in required":"Academic calendar service unavailable"} detail="No sample records are displayed. Connect an authenticated tenant session to retrieve real calendars."/><div className="center"><button className="btn secondary" onClick={retry}>Retry connection</button></div></div>;
 if(!rows.length)return <div className="panel"><Empty title="No academic calendars yet" detail="Create the first draft calendar for the active institution."/></div>;
 return <div className="panel table-panel"><div className="panel-head"><div><h2>Academic calendars</h2><p>{rows.length} tenant-scoped record(s)</p></div><button className="btn secondary" onClick={retry}>↻ Refresh</button></div>
 <div className="calendar-register-filters">
  <label>Search calendars<input type="search" aria-label="Search academic calendars" placeholder="Search year, name, policy or term…" value={query} onChange={event=>setQuery(event.target.value)}/></label>
  <label>Lifecycle status<select aria-label="Filter academic calendars by status" value={statusFilter} onChange={event=>setStatusFilter(event.target.value)}><option value="all">All statuses</option><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
  {(query||statusFilter!=="all")&&<button type="button" className="btn secondary" onClick={()=>{setQuery("");setStatusFilter("all");}}>Clear filters</button>}
 </div>
 <p className="calendar-register-count" role="status" aria-live="polite">Showing {visibleRows.length} of {rows.length} academic calendars</p>
 {visibleRows.length===0?<div className="empty calendar-filter-empty"><h3>No matching calendars</h3><p>Change the search text or lifecycle filter to see other tenant calendars.</p></div>:<div className="table-scroll"><table><caption className="sr-only">Tenant-scoped academic calendars with academic year, date period, terms, lifecycle status and available actions</caption><thead><tr><th scope="col">Academic year</th><th scope="col">Period</th><th scope="col">Terms</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>{visibleRows.map(r=><tr key={r._id}><td><b>{r.name}</b><small>{r.academicYearCode}</small>{r.policyRef&&<small>Policy {r.policyRef.policyCode} · v{r.policyRef.version}</small>}</td><td>{new Date(r.startDate).toLocaleDateString()} – {new Date(r.endDate).toLocaleDateString()}</td><td>{r.terms?.length?<div className="term-list">{r.terms.map(term=><div key={term.code}><span>{term.name} <small>{term.status} · {new Date(term.startDate).toLocaleDateString()} – {new Date(term.endDate).toLocaleDateString()}</small>{(term.registrationStartDate||term.examinationStartDate)&&<small>{term.registrationStartDate&&term.registrationEndDate?"Registration "+new Date(term.registrationStartDate).toLocaleDateString()+" – "+new Date(term.registrationEndDate).toLocaleDateString():""}{term.registrationStartDate&&term.examinationStartDate?" · ":""}{term.examinationStartDate&&term.examinationEndDate?"Exams "+new Date(term.examinationStartDate).toLocaleDateString()+" – "+new Date(term.examinationEndDate).toLocaleDateString():""}</small>}</span>{r.status==="published"&&term.status==="scheduled"&&<button className="text-button" aria-label={"Activate term "+term.name+" ("+term.code+")"} onClick={()=>activateTerm(r,term)}>Activate</button>}{r.status==="published"&&<button type="button" className="text-button" aria-label={"Manage dependencies for term "+term.name+" ("+term.code+")"} onClick={()=>manageDependencies(r,term)}>Dependencies</button>}{r.status==="published"&&term.status==="active"&&<button className="text-button" aria-label={"Complete term "+term.name+" ("+term.code+")"} onClick={()=>completeTerm(r,term)}>Complete</button>}{r.status==="published"&&term.status==="scheduled"&&<button type="button" className="text-button muted-action" aria-label={"Cancel term "+term.name+" ("+term.code+")"} onClick={()=>cancelTerm(r,term)}>Cancel term</button>}</div>)}</div>:"No terms"}</td><td><Pill tone={r.status==="published"?"green":"amber"}>{r.status}</Pill></td><td><button className="text-button" aria-label={"View history for academic calendar "+r.name} onClick={()=>viewHistory(r)}>History</button>{r.status==="draft"?<><button className="text-button" aria-label={"Edit details for academic calendar "+r.name} onClick={()=>editMetadata(r)}>Edit details</button><button className="text-button" aria-label={"Edit terms for academic calendar "+r.name} onClick={()=>editTerms(r)}>Edit terms</button><button className="text-button" aria-label={"Publish academic calendar "+r.name} onClick={()=>publish(r._id)}>Publish</button></>:r.status==="published"?(r.terms?.some(term=>term.status==="active")?<span className="muted">Archive blocked by active term</span>:<button className="text-button" aria-label={"Archive academic calendar "+r.name} onClick={()=>archiveCalendar(r)}>Archive</button>):<button className="text-button" aria-label={"Reopen academic calendar "+r.name} onClick={()=>reopenCalendar(r)}>Reopen</button>}</td></tr>)}</tbody></table></div>}</div>;
}
function CalendarHistoryPanel({calendarId,state,rows,hasMore,loadingMore,currentCalendar,restoreTarget,restoreReason,saving,onRestoreSelect,onRestoreReasonChange,onRestoreSubmit,onRestoreCancel,onLoadMore,onClose}:{calendarId:string;state:ApiState;rows:CalendarRevision[];hasMore:boolean;loadingMore:boolean;currentCalendar?:Calendar;restoreTarget:CalendarRevision|null;restoreReason:string;saving:boolean;onRestoreSelect:(revision:CalendarRevision)=>void;onRestoreReasonChange:(value:string)=>void;onRestoreSubmit:(event:FormEvent)=>void;onRestoreCancel:()=>void;onLoadMore:()=>void;onClose:()=>void}){
 const canRestoreCurrent=!!currentCalendar&&currentCalendar.status==="draft"&&(currentCalendar.terms??[]).every(term=>term.status==="scheduled");
 return <section className="panel calendar-history" aria-labelledby="calendar-history-title">
  <div className="panel-head"><div><h2 id="calendar-history-title">Calendar version history</h2><p>Immutable tenant-scoped snapshots · {calendarId}</p></div><button type="button" className="btn secondary" onClick={onClose}>Close history</button></div>
  {state==="loading"||state==="idle"?<p className="loading" role="status" aria-live="polite" aria-atomic="true">Loading calendar history…</p>:state!=="ready"?<Empty title={state==="unauthorized"?"History permission required":"Version history unavailable"} detail="The history endpoint could not be loaded. Refresh the calendar and retry."/>:!rows.length?<Empty title="No historical versions" detail="No calendar snapshots were returned for this tenant."/>:
   <div className="calendar-history-list">{rows.map((revision)=> {
    const restorable=canRestoreCurrent&&revision.snapshot.status==="draft"&&revision.snapshot.terms?.every(term=>term.status==="scheduled")&&revision.snapshot._id===calendarId;
    return <article className="calendar-history-card" key={revision._id}>
    <div className="calendar-history-meta"><div><b>{revision.action.replace(/-/g," ")}</b><small>{new Date(revision.calendarUpdatedAt).toLocaleString()}</small></div><Pill tone={revision.snapshot.status==="published"?"green":"amber"}>{revision.snapshot.status}</Pill></div>
    <p><b>{revision.snapshot.name}</b> · {revision.snapshot.academicYearCode}</p>
    <p>{new Date(revision.snapshot.startDate).toLocaleDateString()} – {new Date(revision.snapshot.endDate).toLocaleDateString()} · {revision.snapshot.timezone}</p>
    <small>Recorded by {revision.recordedBy} · {new Date(revision.recordedAt).toLocaleString()}</small>
    <details><summary>Snapshot terms ({revision.snapshot.terms?.length||0})</summary><ul>{(revision.snapshot.terms||[]).map(term=><li key={term.code}>{term.code} · {term.name}: {new Date(term.startDate).toLocaleDateString()} – {new Date(term.endDate).toLocaleDateString()} ({term.status})</li>)}</ul></details>
    {restorable&&<button type="button" className="text-button" disabled={saving} onClick={()=>onRestoreSelect(revision)}>Restore this draft snapshot</button>}
   </article>;
   })}</div>}
  {restoreTarget&&<form className="form-panel" onSubmit={onRestoreSubmit}><div className="panel-head"><div><h3>Restore historical draft</h3><p>{restoreTarget.snapshot.name} · {restoreTarget.snapshot.academicYearCode}. This creates a new revision; existing history is retained.</p></div><button type="button" className="close" onClick={onRestoreCancel}>×</button></div><label>Reason for restore (10–500 characters)<textarea required minLength={10} maxLength={500} rows={3} value={restoreReason} onChange={event=>onRestoreReasonChange(event.target.value)}/></label><div className="form-actions"><button type="button" className="btn secondary" onClick={onRestoreCancel}>Cancel</button><button type="submit" className="btn primary" disabled={saving||restoreReason.trim().length<10}>{saving?"Restoring…":"Restore snapshot"}</button></div><p className="inline-note">The server rechecks revision permissions, current draft version, snapshot eligibility and active downstream dependencies. Published calendars and calendars with activated, completed or cancelled terms cannot be restored.</p></form>}
  {state==="ready"&&hasMore&&<div className="center"><button type="button" className="btn secondary" onClick={onLoadMore} disabled={loadingMore}>{loadingMore?<span role="status" aria-live="polite" aria-atomic="true">Loading older versions…</span>:"Load older versions"}</button></div>}
 </section>;
}

function OrganizationPanel({state,rows,activeRows,archivedRows,view,onViewChange,retry,editingId,editName,onEditNameChange,onEdit,onCancelEdit,onSaveEdit,onArchive,onRestore,movingId,moveParentId,onMoveParentIdChange,onMove,onCancelMove,onSaveMove,saving}:{state:ApiState;rows:Organization[];activeRows:Organization[];archivedRows:Organization[];view:"active"|"archived";onViewChange:(view:"active"|"archived")=>void;retry:()=>void;editingId:string|null;editName:string;onEditNameChange:(value:string)=>void;onEdit:(org:Organization)=>void;onCancelEdit:()=>void;onSaveEdit:(org:Organization)=>void;onArchive:(org:Organization)=>void;onRestore:(org:Organization)=>void;movingId:string|null;moveParentId:string;onMoveParentIdChange:(value:string)=>void;onMove:(org:Organization)=>void;onCancelMove:()=>void;onSaveMove:(org:Organization)=>void;saving:boolean}){
 const [query,setQuery]=useState("");
 const [typeFilter,setTypeFilter]=useState("all");
 const normalizedQuery=query.trim().toLocaleLowerCase();
 const visibleRows=rows.filter(org=>(typeFilter==="all"||org.type===typeFilter)&&[org.name,org.code,org.type,org.parentId||""].join(" ").toLocaleLowerCase().includes(normalizedQuery));
 if(state==="loading"||state==="idle")return <div className="panel loading" role="status" aria-live="polite" aria-atomic="true">Loading academic organization hierarchy…</div>;
 if(state!=="ready")return <div className="panel"><Empty title="Institutional access required" detail="Organization records are not fabricated. Connect an authenticated tenant session to retrieve the real hierarchy."/><div className="center"><button className="btn secondary" onClick={retry}>Retry connection</button></div></div>;
 return <div className="panel table-panel">
  <div className="panel-head">
   <div><h2>{view==="active"?"Organization hierarchy":"Archived organizations"}</h2><p>{rows.length} tenant-scoped {view} record(s), including descendants</p></div>
   <div className="row-actions">
    <button type="button" className={view==="active"?"btn primary":"btn secondary"} onClick={()=>onViewChange("active")}>Active</button>
    <button type="button" className={view==="archived"?"btn primary":"btn secondary"} onClick={()=>onViewChange("archived")}>Archived</button>
    <button type="button" className="btn secondary" onClick={retry} disabled={saving}>↻ Refresh</button>
   </div>
  </div>
  {!rows.length?<Empty title={view==="active"?"No root organizations found":"No archived organizations"} detail={view==="active"?"Create the first campus or other root-level organization to begin the hierarchy.":"Archived organization records will appear here. Restore root units first, then restore their children."}/>:<>
  <div className="calendar-register-filters organization-register-filters">
   <label>Search organizations<input type="search" aria-label="Search academic organizations" placeholder="Search name, code, type or parent…" value={query} onChange={event=>setQuery(event.target.value)}/></label>
   <label>Organization type<select aria-label="Filter organizations by type" value={typeFilter} onChange={event=>setTypeFilter(event.target.value)}><option value="all">All types</option><option value="campus">Campus</option><option value="faculty">Faculty</option><option value="school">School</option><option value="department">Department</option></select></label>
   {(query||typeFilter!=="all")&&<button type="button" className="btn secondary" onClick={()=>{setQuery("");setTypeFilter("all");}}>Clear filters</button>}
  </div>
  <p className="calendar-register-count" role="status" aria-live="polite">Showing {visibleRows.length} of {rows.length} {view} organizations</p>
  {visibleRows.length===0?<div className="empty calendar-filter-empty"><h3>No matching organizations</h3><p>Change the search text or organization type to see other units in this hierarchy.</p></div>:<div className="table-scroll"><table><caption className="sr-only">Tenant-scoped academic organization hierarchy with name, code, organization type, lifecycle status and available actions</caption><thead><tr><th scope="col">Name</th><th scope="col">Code</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>{visibleRows.map(r=>{
   const allRows=[...activeRows,...archivedRows];
   const descendantIds=new Set(allRows.filter(candidate=>candidate.ancestorIds?.includes(r._id)).map(candidate=>candidate._id));
   const subtreeDepth=Math.max(0,...allRows.filter(candidate=>descendantIds.has(candidate._id)).map(candidate=>candidate.depth-r.depth));
   const allowedTypes=r.type==="department"?["faculty","school"]:["campus"];
   const validTargets=activeRows.filter(candidate=>!descendantIds.has(candidate._id)&&candidate._id!==r._id&&allowedTypes.includes(candidate.type)&&candidate.depth+1+subtreeDepth<=3);
   const canMove=r.type!=="campus"&&(validTargets.some(candidate=>candidate._id!==r.parentId)||((r.type==="faculty"||r.type==="school")&&r.parentId!==null));
   return <tr key={r._id}>
    <td style={{paddingLeft:14+(r.depth||0)*20}}>{editingId===r._id?<div className="org-edit"><input aria-label={"Organization name for "+r.code} maxLength={120} value={editName} onChange={e=>onEditNameChange(e.target.value)}/><button type="button" className="text-button" disabled={saving||editName.trim().length<2} aria-label={"Save organization name for "+r.code} onClick={()=>onSaveEdit(r)}>{saving?"Saving…":"Save"}</button><button type="button" className="text-button muted-action" disabled={saving} aria-label={"Cancel editing organization "+r.code} onClick={onCancelEdit}>Cancel</button></div>:<b>{r.depth>0?"↳ ":""}{r.name}</b>}</td>
    <td>{r.code}</td><td className="capitalize">{r.type}</td><td><Pill tone={r.status==="active"?"green":"amber"}>{r.status}</Pill></td>
    <td>{view==="active"&&r.status==="active"&&movingId===r._id?<div className="org-edit">
      <select aria-label={"New parent for "+r.code} value={moveParentId} onChange={e=>onMoveParentIdChange(e.target.value)}>
       {(r.type==="faculty"||r.type==="school")&&<option value="">University root</option>}
       {validTargets.map(parent=><option key={parent._id} value={parent._id}>{parent.name} · {parent.code} ({parent.type})</option>)}
      </select>
      <button type="button" className="text-button" disabled={saving||moveParentId===(r.parentId||"")||(r.type==="department"&&!moveParentId)} aria-label={"Save parent move for organization "+r.code} onClick={()=>onSaveMove(r)}>{saving?"Moving…":"Save move"}</button>
      <button type="button" className="text-button muted-action" disabled={saving} aria-label={"Cancel parent move for organization "+r.code} onClick={onCancelMove}>Cancel</button>
     </div>:view==="active"&&r.status==="active"&&editingId!==r._id?<><button type="button" className="text-button" disabled={saving||editingId!==null||movingId!==null} aria-label={"Edit name for organization "+r.code} onClick={()=>onEdit(r)}>Edit name</button>{canMove&&<button type="button" className="text-button" disabled={saving||editingId!==null||movingId!==null} aria-label={"Move organization "+r.code} onClick={()=>onMove(r)}>Move</button>}{!activeRows.some(child=>child.parentId===r._id&&child.status==="active")&&<button type="button" className="text-button muted-action" disabled={saving||editingId!==null||movingId!==null} aria-label={"Archive organization "+r.code} onClick={()=>onArchive(r)}>Archive</button>}</>:view==="archived"&&r.status==="archived"?(!r.parentId||activeRows.some(parent=>parent._id===r.parentId&&parent.status==="active"))?<button type="button" className="text-button" disabled={saving} aria-label={"Restore organization "+r.code} onClick={()=>onRestore(r)}>Restore</button>:<span className="muted-action">Restore parent first</span>:editingId===r._id?"Editing":"—"}</td>
   </tr>;
  })}</tbody></table></div>}
  </>}
 </div>;
}
