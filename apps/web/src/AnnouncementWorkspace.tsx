import { useCallback, useEffect, useState, type FormEvent } from "react";
import { validateAnnouncementListResponse } from "./announcement-workspace-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Status = "DRAFT" | "SCHEDULED" | "PUBLISHED" | "WITHDRAWN";
type Announcement = { id:string; tenantId:string; title:string; body:string; visibility:"INTERNAL"|"PUBLIC"; audience:{kind:"TENANT"|"ROLE"|"COHORT"|"USER"|"DEPARTMENT"|"CAMPUS";tenantId:string;targetId?:string}[]; status:Status; version:number; createdBy:string; createdAt:string; updatedAt:string; publishAt:string|null; publishedAt:string|null; withdrawnAt:string|null };
type Props = { request:ApiRequest; tenantId:string };
const statusOptions:Status[]=["DRAFT","SCHEDULED","PUBLISHED","WITHDRAWN"];

export default function AnnouncementWorkspace({request,tenantId}:Props) {
 const [items,setItems]=useState<Announcement[]>([]);
 const [filter,setFilter]=useState<"ALL"|Status>("ALL");
 const [search,setSearch]=useState("");
 const [state,setState]=useState<"idle"|"loading"|"ready"|"unauthorized"|"unavailable">("idle");
 const [error,setError]=useState("");
 const [title,setTitle]=useState(""),[body,setBody]=useState("");
 const [visibility,setVisibility]=useState<"INTERNAL"|"PUBLIC">("INTERNAL");
 const [audienceKind,setAudienceKind]=useState<"TENANT"|"ROLE"|"COHORT"|"USER"|"DEPARTMENT"|"CAMPUS">("ROLE");
 const [targetId,setTargetId]=useState("STUDENT"),[publishAt,setPublishAt]=useState("");
 const [saving,setSaving]=useState(false);
 const visibleItems=items.filter(item=>!search.trim()||[item.title,item.body,item.status,item.visibility,...item.audience.map(scope=>scope.kind+" "+(scope.targetId??""))].join(" ").toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
 const refresh=useCallback(async()=>{
  setState("loading");setError("");
  try{
   const query=filter==="ALL"?"":"&status="+filter;
   const response=await request<unknown>("/announcements?limit=50&offset=0"+query);
   const validated=validateAnnouncementListResponse(response,tenantId);
   setItems(validated.items as Announcement[]);setState("ready");
  }catch(cause){
   const message=cause instanceof Error?cause.message:"Unable to load announcements.";
   setState(message==="AUTH"?"unauthorized":"unavailable");
   setError(message==="AUTH"?"Your account does not have permission to view announcements.":"The announcement service is unavailable. Retry when connectivity is restored.");
  }
 },[filter,request,tenantId]);
 useEffect(()=>{void refresh();},[refresh]);
 async function create(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setSaving(true);setError("");
  const audience=audienceKind==="TENANT"||visibility==="PUBLIC"
   ?[{kind:"TENANT",tenantId}]
   :[{kind:audienceKind,tenantId,targetId:targetId.trim()}];
  try{
   await request("/announcements",{method:"POST",body:JSON.stringify({title,body,visibility,audience,publishAt:publishAt?new Date(publishAt).toISOString():null})});
   setTitle("");setBody("");setPublishAt("");setVisibility("INTERNAL");setAudienceKind("ROLE");setTargetId("STUDENT");
   await refresh();
  }catch(cause){setError(cause instanceof Error&&cause.message==="AUTH"?"You are not authorized to create announcements.":"The announcement could not be saved. Check the fields and retry.");}
  finally{setSaving(false);}
 }
 async function transition(item:Announcement,action:"publish"|"withdraw"){
  setError("");
  try{
   await request("/announcements/"+encodeURIComponent(item.id)+"/"+action,{method:"POST",body:JSON.stringify({expectedVersion:item.version})});
   await refresh();
  }catch(cause){setError(cause instanceof Error&&cause.message==="AUTH"?"Your account is not permitted to perform that lifecycle action.":"The announcement changed or the service is unavailable. Refresh before retrying.");}
 }
 return <section className="announcement-workspace" aria-label="Announcement management">
  <div className="panel announcement-toolbar">
   <div><h2>Announcement register</h2><p>Tenant-scoped notices and publication lifecycle.</p></div>
   <div className="announcement-filters"><label>Search announcements<input aria-label="Search announcements" type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Title, message, audience or status"/></label>{search&&<button className="btn secondary" type="button" onClick={()=>setSearch("")}>Clear search</button>}<label>Lifecycle status<select value={filter} onChange={event=>setFilter(event.target.value as "ALL"|Status)}><option value="ALL">All statuses</option>{statusOptions.map(status=><option key={status} value={status}>{status}</option>)}</select></label><button className="btn secondary" type="button" onClick={()=>void refresh()}>↻ Refresh</button></div>
  </div>
  {error&&<div className="alert" role="alert">{error}</div>}
  {state==="loading"||state==="idle"?<div className="panel loading" role="status">Loading tenant announcements…</div>:
   state!=="ready"?<div className="panel"><div className="empty"><h3>{state==="unauthorized"?"Announcement access required":"Announcement service unavailable"}</h3><p>{error}</p></div><div className="center"><button className="btn secondary" type="button" onClick={()=>void refresh()}>Retry</button></div></div>:
   !visibleItems.length?<div className="panel"><div className="empty"><h3>{search?"No matching announcements":"No announcements found"}</h3><p>{search?"Try a different title, message, audience or status.":"Create a draft or scheduled notice for the active institution."}</p></div></div>:
   <div className="panel table-panel"><p className="sr-only" role="status" aria-live="polite">Showing {visibleItems.length} of {items.length} announcements</p><div className="table-scroll"><table><caption className="sr-only">Tenant announcements and lifecycle actions</caption><thead><tr><th>Announcement</th><th>Audience</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>
    {visibleItems.map(item=><tr key={item.id}><td><b>{item.title}</b><small>{item.visibility} · v{item.version}</small><small>{item.body}</small></td><td>{item.audience.map(scope=>scope.kind==="TENANT"?"Entire institution":scope.kind+": "+scope.targetId).join(", ")}</td><td><span className={"pill "+(item.status==="PUBLISHED"?"green":item.status==="SCHEDULED"?"amber":"")}>{item.status}</span></td><td>{new Date(item.updatedAt).toLocaleString()}</td><td><div className="row-actions">{item.status==="DRAFT"&&<button className="text-button" type="button" onClick={()=>void transition(item,"publish")}>Publish</button>}{item.status==="PUBLISHED"&&<button className="text-button" type="button" onClick={()=>void transition(item,"withdraw")}>Withdraw</button>}</div></td></tr>)}
   </tbody></table></div></div>}
  <form className="form-panel announcement-create" onSubmit={create}>
   <div className="panel-head"><div><h2>Create announcement</h2><p>Tenant ownership and actor identity are derived by the API from the authenticated session.</p></div></div>
   <div className="form-grid">
    <label>Title<input required minLength={1} maxLength={180} value={title} onChange={event=>setTitle(event.target.value)} /></label>
    <label>Visibility<select value={visibility} onChange={event=>{setVisibility(event.target.value as "INTERNAL"|"PUBLIC");if(event.target.value==="PUBLIC")setAudienceKind("TENANT");}}><option value="INTERNAL">Internal</option><option value="PUBLIC">Public</option></select></label>
    <label>Audience scope<select value={audienceKind} disabled={visibility==="PUBLIC"} onChange={event=>setAudienceKind(event.target.value as "TENANT"|"ROLE"|"COHORT"|"USER"|"DEPARTMENT"|"CAMPUS")}><option value="ROLE">Role</option><option value="COHORT">Cohort</option><option value="USER">Individual user</option><option value="DEPARTMENT">Department</option><option value="CAMPUS">Campus</option><option value="TENANT">Entire institution</option></select></label>
    {audienceKind!=="TENANT"&&visibility!=="PUBLIC"&&<label>{audienceKind.charAt(0)+audienceKind.slice(1).toLowerCase()} identifier<input required maxLength={128} value={targetId} onChange={event=>setTargetId(event.target.value)} /></label>}
    <label>Schedule publication (optional)<input type="datetime-local" value={publishAt} onChange={event=>setPublishAt(event.target.value)} /></label>
    <label className="announcement-body-field">Message<textarea required minLength={1} maxLength={20000} rows={5} value={body} onChange={event=>setBody(event.target.value)} /></label>
   </div>
   <div className="form-actions"><button className="btn primary" type="submit" disabled={saving||!title.trim()||!body.trim()||(audienceKind!=="TENANT"&&!targetId.trim())}>{saving?"Saving…":"Save announcement"}</button></div>
   <p className="inline-note">Scheduled items are stored with their publication time. Automatic scheduled publication and recipient delivery are not yet enabled.</p>
  </form>
 </section>;
}
