import { useState, type FormEvent } from "react";
import { getActiveTenantId } from "./auth-client";
type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type StaffProfile = { id: string; tenantId: string; staffId: string; version: number; displayName: string; preferredName: string | null; workEmail: string | null; workPhone: string | null; jobTitle: string | null; updatedAt: string };
type Draft = { displayName: string; preferredName: string; workEmail: string; workPhone: string; jobTitle: string };
function validate(value: unknown, tenantId: string, staffId: string): StaffProfile {
 if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid staff profile response");
 const row = value as Record<string, unknown>;
 if (row.tenantId !== tenantId || row.staffId !== staffId || typeof row.id !== "string" || !Number.isSafeInteger(row.version) || (row.version as number) < 1 ||
   typeof row.displayName !== "string" || !["preferredName","workEmail","workPhone","jobTitle"].every(key => row[key] === null || typeof row[key] === "string") || typeof row.updatedAt !== "string") throw new Error("Staff profile response does not match the active institution or contract");
 return row as StaffProfile;
}
function toDraft(profile: StaffProfile): Draft { return { displayName: profile.displayName, preferredName: profile.preferredName ?? "", workEmail: profile.workEmail ?? "", workPhone: profile.workPhone ?? "", jobTitle: profile.jobTitle ?? "" }; }
export default function StaffProfileWorkspace({ request }: { request: ApiRequest }) {
 const [staffId,setStaffId]=useState(""); const [profile,setProfile]=useState<StaffProfile|null>(null); const [draft,setDraft]=useState<Draft|null>(null);
 const [loading,setLoading]=useState(false); const [saving,setSaving]=useState(false); const [editing,setEditing]=useState(false); const [error,setError]=useState(""); const [notice,setNotice]=useState("");
 async function load(event?: FormEvent) {
  event?.preventDefault(); const id=staffId.trim(); const tenant=getActiveTenantId();
  if(!tenant){setError("Select an active institution before viewing staff profiles.");return;}
  if(!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(id)){setError("Enter a valid staff identifier.");return;}
  setLoading(true);setError("");setNotice("");setProfile(null);setDraft(null);setEditing(false);
  try { const result=validate(await request<unknown>("/people/staff/"+encodeURIComponent(id)+"/profile"),tenant,id);setProfile(result);setDraft(toDraft(result)); }
  catch { setError("The staff profile is unavailable in this institution or your account does not have permission to view it."); }
  finally { setLoading(false); }
 }
 function change<K extends keyof Draft>(key:K,value:Draft[K]){setDraft(current=>current?{...current,[key]:value}:current);}
 async function save(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!profile||!draft)return;
  const tenant=getActiveTenantId();if(!tenant||tenant!==profile.tenantId){setError("The active institution changed. Reload before saving.");return;}
  setSaving(true);setError("");setNotice("");
  try {
   const result=validate(await request<unknown>("/people/staff/"+encodeURIComponent(profile.staffId)+"/profile",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify({...draft,requestId:crypto.randomUUID(),expectedVersion:profile.version})}),tenant,profile.staffId);
   setProfile(result);setDraft(toDraft(result));setEditing(false);setNotice("Staff profile updated.");
  } catch { setError("The profile could not be saved. Check staff-profile permissions and record version, then reload."); }
  finally { setSaving(false); }
 }
 return <div className="workspace-stack">
  <section className="panel"><p className="eyebrow">PEOPLE & FACULTY</p><div className="panel-head"><div><h2>Staff & faculty profiles</h2><p>View and maintain a tenant-scoped staff profile with optimistic version control.</p></div><span className="pill"><i/>API-backed profile record</span></div><p className="inline-note">Access is enforced by server-side people.staff.profile.read/manage permissions. Enter a staff resource identifier; directory search and employment lifecycle workflows are not yet available.</p></section>
  <section className="panel"><form className="form-panel" onSubmit={load}><label>Staff identifier<input required maxLength={128} pattern="[A-Za-z0-9][A-Za-z0-9._:-]{0,127}" value={staffId} onChange={e=>setStaffId(e.target.value)} placeholder="Enter an existing staff resource ID"/></label><div className="form-actions"><button className="btn primary" disabled={loading||!staffId.trim()}>{loading?"Loading…":"Load staff profile"}</button></div></form>
  {error&&<p className="inline-note" role="alert">{error}</p>}{notice&&<p className="inline-note" role="status">{notice}</p>}
  {profile&&draft&&!editing?<><dl className="student-profile-grid"><div><dt>Display name</dt><dd>{profile.displayName}</dd></div><div><dt>Preferred name</dt><dd>{profile.preferredName||"Not provided"}</dd></div><div><dt>Work email</dt><dd>{profile.workEmail||"Not provided"}</dd></div><div><dt>Work phone</dt><dd>{profile.workPhone||"Not provided"}</dd></div><div><dt>Job title</dt><dd>{profile.jobTitle||"Not provided"}</dd></div><div><dt>Version</dt><dd>{profile.version}</dd></div></dl><div className="form-actions"><button type="button" className="btn secondary" onClick={()=>setEditing(true)}>Edit profile</button></div></>:
  profile&&draft&&editing?<form className="form-panel" onSubmit={save}><div className="form-grid">
   <label>Display name<input required maxLength={160} value={draft.displayName} onChange={e=>change("displayName",e.target.value)}/></label>
   <label>Preferred name<input maxLength={160} value={draft.preferredName} onChange={e=>change("preferredName",e.target.value)}/></label>
   <label>Work email<input type="email" maxLength={254} value={draft.workEmail} onChange={e=>change("workEmail",e.target.value)}/></label>
   <label>Work phone<input type="tel" maxLength={40} value={draft.workPhone} onChange={e=>change("workPhone",e.target.value)}/></label>
   <label>Job title<input maxLength={120} value={draft.jobTitle} onChange={e=>change("jobTitle",e.target.value)}/></label>
  </div><div className="form-actions"><button className="btn primary" disabled={saving||!draft.displayName.trim()}>{saving?"Saving…":"Save changes"}</button><button type="button" className="btn secondary" disabled={saving} onClick={()=>{setDraft(toDraft(profile));setEditing(false);setError("");}}>Cancel</button></div><p className="inline-note">Updates use the current profile version. Concurrent changes require reloading before retry.</p></form>:null}
  </section>
 </div>;
}
