import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { parseActiveLearningOfferings } from "./learning-offerings.mjs";
import type { AcademicCourseOffering } from "./course-offering-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Session = { _id:string; courseOfferingId:string; calendarId:string; termCode:string; title:string; startsAt:string; endsAt:string; status:"scheduled"|"open"|"closed"|"cancelled"; revision:number; createdAt:string; updatedAt:string; closedAt?:string; cancelledAt?:string; cancellationReason?:string };
type RecordRow = { _id:string; sessionId:string; courseOfferingId:string; enrollmentId:string; studentResourceId:string; status:"present"|"late"|"absent"|"excused"; revision:number; recordedAt:string; updatedAt:string; reason?:string };
type Props = { request:ApiRequest };
const STATUSES = ["present","late","absent","excused"] as const;
function iso(value:unknown):value is string{return typeof value==="string"&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value;}
function isSession(value:unknown):value is Session{
 if(!value||typeof value!=="object")return false;const x=value as Record<string,unknown>;
 return typeof x._id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x._id)&&
 typeof x.courseOfferingId==="string"&&typeof x.calendarId==="string"&&typeof x.termCode==="string"&&typeof x.title==="string"&&
 iso(x.startsAt)&&iso(x.endsAt)&&new Date(x.endsAt)>new Date(x.startsAt)&&
 ["scheduled","open","closed","cancelled"].includes(String(x.status))&&Number.isSafeInteger(x.revision)&&Number(x.revision)>0&&iso(x.createdAt)&&iso(x.updatedAt);
}
function isSessionList(value:unknown):value is {items:Session[];limit:number}{if(!value||typeof value!=="object")return false;const x=value as Record<string,unknown>;return x.limit===100&&Array.isArray(x.items)&&x.items.length<=100&&x.items.every(isSession);}
function isRecord(value:unknown):value is RecordRow{if(!value||typeof value!=="object")return false;const x=value as Record<string,unknown>;return typeof x._id==="string"&&typeof x.sessionId==="string"&&typeof x.courseOfferingId==="string"&&typeof x.enrollmentId==="string"&&typeof x.studentResourceId==="string"&&STATUSES.includes(x.status as typeof STATUSES[number])&&Number.isSafeInteger(x.revision)&&Number(x.revision)>0&&iso(x.recordedAt)&&iso(x.updatedAt)&&(x.reason===undefined||typeof x.reason==="string");}
function isRecordList(value:unknown):value is {items:RecordRow[];limit:number}{if(!value||typeof value!=="object")return false;const x=value as Record<string,unknown>;return typeof x.limit==="number"&&x.limit<=500&&Array.isArray(x.items)&&x.items.length<=x.limit&&x.items.every(isRecord);}
function errorMessage(error:unknown,fallback:string){return error instanceof Error?error.message:fallback;}
export default function AttendanceOperationsWorkspace({request}:Props){
 const sequence=useRef(0);
 const [offerings,setOfferings]=useState<AcademicCourseOffering[]>([]);
 const [sessions,setSessions]=useState<Session[]>([]);
 const [selectedOffering,setSelectedOffering]=useState("");
 const [selectedSession,setSelectedSession]=useState("");
 const [records,setRecords]=useState<RecordRow[]>([]);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [title,setTitle]=useState("");
 const [startsAt,setStartsAt]=useState("");
 const [endsAt,setEndsAt]=useState("");
 const [enrollmentId,setEnrollmentId]=useState("");
 const [status,setStatus]=useState<RecordRow["status"]>("present");
 const [reason,setReason]=useState("");
 
 const [cancelReason,setCancelReason]=useState("");
 const refresh=useCallback(async()=>{
  const current=++sequence.current;setLoading(true);setMessage("");setRecords([]);setSelectedSession("");setSelectedOffering("");
  try{
   const [offeringResult,sessionResult]:[unknown,unknown]=await Promise.all([
    request("/academic/course-offerings?status=active&limit=100"),
    request("/learning/attendance/sessions?limit=100")
   ]);
   if(current!==sequence.current)return;
   const parsed=parseActiveLearningOfferings(offeringResult);
   if(!parsed.valid||!isSessionList(sessionResult))throw new Error("The attendance response failed tenant-scope or schema validation.");
   setOfferings(parsed.items);setSessions(sessionResult.items);setLoading(false);
  }catch(error){if(current!==sequence.current)return;setOfferings([]);setSessions([]);setLoading(false);setMessage(errorMessage(error,"Attendance operations are unavailable."));}
 },[request]);
 useEffect(()=>{
  void refresh();
  const tenantChanged=()=>{sequence.current+=1;setSessions([]);setOfferings([]);setRecords([]);setSelectedSession("");setSelectedOffering("");void refresh();};
  const expired=()=>{sequence.current+=1;setSessions([]);setOfferings([]);setRecords([]);setSelectedSession("");setSelectedOffering("");setLoading(false);setMessage("Your session expired. Sign in again to manage attendance.");};
  window.addEventListener("ulms:tenant-context-changed",tenantChanged);
  window.addEventListener("ulms:session-expired",expired);
  return()=>{sequence.current+=1;window.removeEventListener("ulms:tenant-context-changed",tenantChanged);window.removeEventListener("ulms:session-expired",expired);};
 },[refresh]);
 async function create(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const offering=offerings.find(x=>x._id===selectedOffering);
  if(!offering||title.trim().length<2||!startsAt||!endsAt||new Date(endsAt)<=new Date(startsAt)){setMessage("Choose a verified active course offering and a valid session time range.");return;}
  const current=sequence.current;setBusy(true);setMessage("");
  try{const created:unknown=await request("/learning/attendance/sessions",{method:"POST",body:JSON.stringify({courseOfferingId:offering._id,title:title.trim(),startsAt:new Date(startsAt).toISOString(),endsAt:new Date(endsAt).toISOString()})});
   if(current!==sequence.current)return;if(!isSession(created)||created.courseOfferingId!==offering._id||created.status!=="scheduled")throw new Error("The created session response failed validation.");
   setTitle("");setStartsAt("");setEndsAt("");await refresh();setSelectedSession(created._id);setMessage("Attendance session scheduled. It can only be opened within its scheduled time window.");
  }catch(error){if(current===sequence.current)setMessage(errorMessage(error,"Attendance session could not be created."));}
  finally{if(current===sequence.current)setBusy(false);}
 }
 async function lifecycle(session:Session,action:"open"|"close"|"cancel"){
  if(busy)return;if(action==="cancel"&&cancelReason.trim().length<10){setMessage("Provide a cancellation reason of 10–500 characters.");return;}
  const current=sequence.current;setBusy(true);setMessage("");
  try{const result:unknown=await request("/learning/attendance/sessions/"+encodeURIComponent(session._id)+"/"+action,{method:"POST",body:JSON.stringify({expectedUpdatedAt:session.updatedAt,...(action==="cancel"?{reason:cancelReason.trim()}:{})})});
   if(current!==sequence.current)return;if(!isSession(result)||result._id!==session._id)throw new Error("The attendance session lifecycle response failed validation.");
   setSessions(rows=>rows.map(row=>row._id===result._id?result:row));setCancelReason("");setMessage("Attendance session "+action+" operation completed.");
  }catch(error){if(current===sequence.current)setMessage(errorMessage(error,"Session state could not be changed. Reload and verify its current status."));}
  finally{if(current===sequence.current)setBusy(false);}
 }
 async function loadRecords(session:Session){
  const current=sequence.current;setSelectedSession(session._id);setRecords([]);setMessage("");setBusy(true);
  try{const result:unknown=await request("/learning/attendance/sessions/"+encodeURIComponent(session._id)+"/records?limit=500");
   if(current!==sequence.current)return;if(!isRecordList(result)||result.items.some(row=>row.sessionId!==session._id))throw new Error("Attendance records failed session-scope validation.");
   setRecords(result.items);
  }catch(error){if(current===sequence.current)setMessage(errorMessage(error,"Attendance records are unavailable."));}
  finally{if(current===sequence.current)setBusy(false);}
 }
 async function record(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const session=sessions.find(x=>x._id===selectedSession);
  if(!session||!enrollmentId.trim()){setMessage("Select a session and provide the active enrollment identifier.");return;}
  const existing=records.find(x=>x.enrollmentId===enrollmentId.trim());
  if(existing&&reason.trim().length<10){setMessage("Corrections require the current record revision and a reason of 10–500 characters.");return;}
  const current=sequence.current;setBusy(true);setMessage("");
  try{const result:unknown=await request("/learning/attendance/sessions/"+encodeURIComponent(session._id)+"/records",{method:"POST",body:JSON.stringify({enrollmentId:enrollmentId.trim(),status,...(existing?{expectedRevision:existing.revision,reason:reason.trim()}:{})})});
   if(current!==sequence.current)return;if(!isRecord(result)||result.sessionId!==session._id||result.enrollmentId!==enrollmentId.trim())throw new Error("The attendance record response failed validation.");
   setRecords(rows=>[...rows.filter(x=>x.enrollmentId!==result.enrollmentId),result].sort((a,b)=>a.enrollmentId.localeCompare(b.enrollmentId)));
   setEnrollmentId("");setReason("");setMessage(existing?"Attendance correction saved with an audit reason.":"Attendance recorded.");
  }catch(error){if(current===sequence.current)setMessage(errorMessage(error,"Attendance could not be recorded. Verify the active enrollment, session window and permissions."));}
  finally{if(current===sequence.current)setBusy(false);}
 }
 const activeSession=sessions.find(x=>x._id===selectedSession);
 const existingRecord=records.find(x=>x.enrollmentId===enrollmentId.trim());
 return <section className="workspace-stack" aria-label="Attendance operations">
  <div className="panel"><div className="panel-head"><div><h2>Attendance sessions</h2><p>Schedule and manage attendance against active course offerings and published academic terms.</p></div><button className="btn secondary" type="button" onClick={()=>void refresh()} disabled={loading||busy}>↻ Refresh</button></div>
   {message&&<div className="alert" role="status">{message}</div>}
   {loading?<p role="status">Loading attendance sessions…</p>:sessions.length===0?<div className="empty"><h3>No attendance sessions found</h3><p>Create a scheduled session for an active course offering below.</p></div>:
   <div className="table-scroll"><table><caption className="sr-only">Attendance sessions in the active institution</caption><thead><tr><th>Session</th><th>Course offering</th><th>Schedule</th><th>Status</th><th>Actions</th></tr></thead><tbody>
    {sessions.map(session=><tr key={session._id}><td><b>{session.title}</b><small>{session.termCode}</small></td><td>{offerings.find(x=>x._id===session.courseOfferingId)?.code??session.courseOfferingId}</td><td>{new Date(session.startsAt).toLocaleString()} – {new Date(session.endsAt).toLocaleString()}</td><td><span className="pill">{session.status}</span></td><td><div className="row-actions"><button className="text-button" type="button" disabled={busy} onClick={()=>void loadRecords(session)}>Records</button>
     {session.status==="scheduled"&&<button className="text-button" type="button" disabled={busy} onClick={()=>void lifecycle(session,"open")}>Open</button>}
     {session.status==="open"&&<button className="text-button" type="button" disabled={busy} onClick={()=>void lifecycle(session,"close")}>Close</button>}
     {session.status==="scheduled"&&<button className="text-button" type="button" disabled={busy} onClick={()=>{setSelectedSession(session._id);setMessage("Enter a cancellation reason below, then cancel this empty scheduled session.");}}>Cancel</button>}
    </div></td></tr>)}
   </tbody></table></div>}
  </div>
  <form className="form-panel" onSubmit={create}><div className="panel-head"><div><h2>Schedule attendance session</h2><p>The API verifies the offering, published calendar, term dates and institutional holidays before creation.</p></div></div>
   <div className="form-grid"><label>Active course offering<select required value={selectedOffering} onChange={e=>setSelectedOffering(e.target.value)}><option value="">Select a course offering</option>{offerings.map(o=><option key={o._id} value={o._id}>{o.code??o._id} · {o.title??o._id}</option>)}</select></label>
    <label>Session title<input required minLength={2} maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Week 4 lecture attendance"/></label>
    <label>Starts at<input required type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)}/></label>
    <label>Ends at<input required type="datetime-local" min={startsAt||undefined} value={endsAt} onChange={e=>setEndsAt(e.target.value)}/></label></div>
   <div className="form-actions"><button className="btn primary" type="submit" disabled={busy||loading||!offerings.length}>{busy?"Working…":"Schedule session"}</button></div>
  </form>
  {activeSession&&<div className="panel"><div className="panel-head"><div><h2>Attendance register</h2><p>{activeSession.title} · {activeSession.status} · {records.length} records loaded</p></div></div>
   {activeSession.status==="open"||activeSession.status==="closed"?<form className="form-panel" onSubmit={record}><div className="form-grid">
    <label>Active enrollment identifier<input required maxLength={128} value={enrollmentId} onChange={e=>setEnrollmentId(e.target.value)} placeholder="Enrollment resource identifier"/></label>
    <label>Attendance status<select value={status} onChange={e=>setStatus(e.target.value as RecordRow["status"])}>{STATUSES.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
    {existingRecord&&<><label>Current record revision<input value={String(existingRecord.revision)} readOnly/></label><label>Correction reason (10–500 characters)<input required minLength={10} maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Explain why this record changes"/></label></>}
   </div><div className="form-actions"><button className="btn primary" type="submit" disabled={busy||!enrollmentId.trim()||activeSession.status==="closed"&&(!existingRecord||reason.trim().length<10)}>{existingRecord?"Correct attendance":"Record attendance"}</button></div>
    <p className="inline-note">New records require an open session. Corrections require the current record revision, authorized correction permission and a reason; the server retains an append-only correction history.</p>
   </form>:<p className="inline-note">Attendance can be recorded only after the session is open. Scheduled sessions must be opened during their time window.</p>}
   {activeSession.status==="scheduled"&&<div className="form-panel"><label>Cancellation reason (10–500 characters)<input minLength={10} maxLength={500} value={cancelReason} onChange={e=>setCancelReason(e.target.value)} placeholder="Reason for cancelling this scheduled session"/></label><button className="btn secondary" type="button" disabled={busy||cancelReason.trim().length<10} onClick={()=>void lifecycle(activeSession,"cancel")}>Cancel empty session</button></div>}
   {records.length>0&&<div className="table-scroll"><table><caption className="sr-only">Attendance records for selected session</caption><thead><tr><th>Enrollment</th><th>Status</th><th>Revision</th><th>Last updated</th></tr></thead><tbody>{records.map(row=><tr key={row._id}><td>{row.enrollmentId}</td><td>{row.status}</td><td>{row.revision}</td><td>{new Date(row.updatedAt).toLocaleString()}</td></tr>)}</tbody></table></div>}
  </div>}
 </section>;
}
