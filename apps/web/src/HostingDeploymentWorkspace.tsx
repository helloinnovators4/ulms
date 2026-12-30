import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { MetricCard, PageHeader, SectionCard, StatusBadge } from "./ui/Primitives";

type ProviderId = "aws" | "azure" | "gcp" | "cloudflare" | "vercel" | "netlify" | "github-pages" | "namecheap" | "bluehost" | "render" | "railway" | "digitalocean" | "node-host";
type ProviderRecord = { providerId:string; version:string; status:"draft"|"active"|"suspended"|"retired"; regions:string[]; resourceTypes:string[]; capabilities:string[]; credentialRef:string; publishedAt:string; registeredAt?:string };
type ProfileId = Exclude<ProviderId,"node-host">;
const providers: { id:ProviderId; name:string; frontend:string; api:string; notes:string; resources:string[]; capabilities:string[] }[] = [
 {id:"vercel",name:"Vercel",frontend:"Static React/Vite frontend with branch-based Preview deployments.",api:"Keep the ULMS NestJS API on a separately verified Node.js/container service unless a compatible API adapter is certified.",notes:"A new Vercel project’s first deployment can target Production. Verify a safe existing project before creating a preview.",resources:["static-site"],capabilities:["static-web","spa-fallback","custom-domain","managed-tls","logs","metrics","secret-manager"]},
 {id:"namecheap",name:"Namecheap",frontend:"Static frontend publishing to a verified shared-hosting document root.",api:"API hosting depends on the exact hosting plan; registrar/DNS API access does not deploy application files.",notes:"Verify cPanel, SFTP/FTP, plan limits and document-root ownership before enabling publishing.",resources:["static-site"],capabilities:["static-web","spa-fallback"]},
 {id:"bluehost",name:"Bluehost",frontend:"Static frontend publishing where the purchased plan exposes a supported web root.",api:"API hosting depends on the actual plan/runtime. Do not assume cPanel is available on Bluehost Cloud.",notes:"Discover cPanel UAPI or SSH/SFTP availability per account. Keep shared hosting separate from API and worker hosting.",resources:["static-site"],capabilities:["static-web","spa-fallback"]},
 {id:"cloudflare",name:"Cloudflare Pages / Workers",frontend:"Static frontend publishing through Pages; Workers are a separate runtime adapter.",api:"Do not infer compatibility with the ULMS NestJS API from Pages support alone.",notes:"Certify Pages and Workers independently; account, route, build and runtime limits are target-specific.",resources:["static-site"],capabilities:["static-web","spa-fallback","custom-domain","managed-tls","logs"]},
 {id:"netlify",name:"Netlify",frontend:"Static frontend publishing with branch deploy previews and SPA redirects.",api:"Use a separate verified Node.js service for the NestJS API unless a compatible functions adapter is certified.",notes:"Verify team/site permissions, build settings, deploy contexts and environment scopes per site.",resources:["static-site"],capabilities:["static-web","spa-fallback","custom-domain","managed-tls","logs","metrics","secret-manager"]},
 {id:"github-pages",name:"GitHub Pages",frontend:"Static frontend hosting from a configured GitHub Pages publishing source.",api:"Static hosting only; run the ULMS API and workers on a separate provider.",notes:"Validate SPA deep-link fallback, custom domain and HTTPS behavior before certification.",resources:["static-site"],capabilities:["static-web","custom-domain","managed-tls"]},
 {id:"aws",name:"Amazon Web Services",frontend:"Static site, CDN or container-backed frontend depending on the selected AWS services.",api:"Node.js API and workers require an explicitly selected and tested service topology.",notes:"Capabilities are service-specific (for example S3/CloudFront, ECS or App Runner); select exact services, region and network policy before activation.",resources:["static-site","api-service","worker"],capabilities:["provision","scale","backup","restore","network-policy","static-web","spa-fallback","custom-domain","managed-tls","node-runtime","oci-runtime","long-running-process","scheduled-jobs","websockets","private-network","object-storage","queue","secret-manager","metrics","logs","snapshots"]},
 {id:"azure",name:"Microsoft Azure",frontend:"Static Web Apps, storage/CDN or container hosting depending on the selected Azure services.",api:"Node.js API and workers require a separately validated App Service, Container Apps or equivalent topology.",notes:"Capabilities are service- and region-specific; verify identity, network, secrets, monitoring and recovery for the selected services.",resources:["static-site","api-service","worker"],capabilities:["provision","scale","backup","restore","network-policy","static-web","spa-fallback","custom-domain","managed-tls","node-runtime","oci-runtime","long-running-process","scheduled-jobs","websockets","private-network","object-storage","queue","secret-manager","metrics","logs","snapshots"]},
 {id:"gcp",name:"Google Cloud",frontend:"Cloud Storage/CDN or container-backed frontend depending on the selected GCP services.",api:"Node.js API and workers require an explicitly selected Cloud Run or GKE service topology.",notes:"Capabilities are service- and region-specific; verify IAM, VPC, Secret Manager, Cloud Logging and recovery before activation.",resources:["static-site","api-service","worker"],capabilities:["provision","scale","backup","restore","network-policy","static-web","spa-fallback","custom-domain","managed-tls","node-runtime","oci-runtime","long-running-process","scheduled-jobs","websockets","private-network","object-storage","queue","secret-manager","metrics","logs","snapshots"]},
 {id:"render",name:"Render",frontend:"Static sites and web services with branch-specific previews where configured.",api:"Node.js web services and background workers require a verified Render service configuration.",notes:"Verify service type, region, health check, environment groups, networking and plan limits for each target.",resources:["static-site","api-service","worker"],capabilities:["static-web","spa-fallback","custom-domain","managed-tls","node-runtime","oci-runtime","long-running-process","scheduled-jobs","websockets","secret-manager","metrics","logs"]},
 {id:"railway",name:"Railway",frontend:"Static or container-backed frontend deployment from a verified project.",api:"Node.js API and worker services require separate service definitions and environment scopes.",notes:"Verify project/team identity, service source, region, private networking, health checks and volume/backups per plan.",resources:["static-site","api-service","worker"],capabilities:["static-web","spa-fallback","custom-domain","managed-tls","node-runtime","oci-runtime","long-running-process","scheduled-jobs","websockets","private-network","secret-manager","metrics","logs"]},
 {id:"digitalocean",name:"DigitalOcean",frontend:"App Platform static sites or container-backed frontend deployments.",api:"App Platform or Droplet API/worker hosting depends on the selected service and operating model.",notes:"Verify App Platform component types, region, managed database/network, Spaces and monitoring capabilities per account.",resources:["static-site","api-service","worker","object-storage"],capabilities:["provision","scale","backup","restore","network-policy","static-web","spa-fallback","custom-domain","managed-tls","node-runtime","oci-runtime","long-running-process","scheduled-jobs","websockets","private-network","object-storage","secret-manager","metrics","logs","snapshots"]},
 {id:"node-host",name:"Generic Node.js / container host",frontend:"Serve the static build through a TLS-enabled web server or reverse proxy.",api:"Host the NestJS API only when Node.js/container runtime and process supervision are verified.",notes:"Verify TLS, secrets, health checks, backups, MongoDB access and identity-provider connectivity.",resources:["static-site","api-service","worker"],capabilities:["static-web","spa-fallback","node-runtime","oci-runtime","long-running-process","logs","secret-manager"]}
];
const API_BASE=(import.meta.env.VITE_API_BASE_URL as string|undefined)?.replace(/\/$/,"")||"/api";
const httpsUrl=(value:string)=>{try{return new URL(value).protocol==="https:";}catch{return false;}};
function isProviderList(value:unknown):value is {items:ProviderRecord[]} {
 return Boolean(value&&typeof value==="object"&&Array.isArray((value as {items?:unknown}).items)&&(value as {items:unknown[]}).items.every(item=>Boolean(item&&typeof item==="object"&&typeof (item as ProviderRecord).providerId==="string"&&Array.isArray((item as ProviderRecord).capabilities)&&typeof (item as ProviderRecord).credentialRef==="string")));
}

export function HostingDeploymentWorkspace({accessToken}:{accessToken?:string}) {
 const [providerId,setProviderId]=useState<ProviderId>("vercel");
 const [profileProviderId,setProfileProviderId]=useState<ProfileId>("vercel");
 const [environment,setEnvironment]=useState<"development"|"staging"|"production">("staging");
 const [applicationUrl,setApplicationUrl]=useState("");
 const [apiUrl,setApiUrl]=useState("");
 const [issuer,setIssuer]=useState("");
 const [clientId,setClientId]=useState("");
 const [region,setRegion]=useState("global");
 const [credentialRef,setCredentialRef]=useState("");
 const [inventory,setInventory]=useState<ProviderRecord[]>([]);
 const [inventoryState,setInventoryState]=useState<"loading"|"ready"|"unavailable"|"unauthorized">("loading");
 const [inventoryMessage,setInventoryMessage]=useState("");
 const [saving,setSaving]=useState(false);
 const [profileMessage,setProfileMessage]=useState("");
 const provider=providers.find(item=>item.id===providerId)!;
 const profile=providers.find(item=>item.id===profileProviderId)!;

 const loadInventory=useCallback(async(signal?:AbortSignal)=>{
  if(!accessToken){setInventory([]);setInventoryState("unauthorized");return;}
  setInventoryState("loading");setInventoryMessage("");
  try{
   const response=await fetch(API_BASE+"/platform/mac/hosting/providers?limit=100&offset=0",{headers:{Authorization:`Bearer ${accessToken}`,Accept:"application/json"},credentials:"omit",cache:"no-store",signal});
   if(response.status===401||response.status===403){setInventory([]);setInventoryState("unauthorized");setInventoryMessage("Access denied. Verify the platform hosting grant and recent MFA step-up.");return;}
   if(!response.ok)throw new Error(`Provider registry request failed (${response.status}).`);
   const payload:unknown=await response.json();if(!isProviderList(payload))throw new Error("The provider registry returned an invalid response.");
   setInventory(payload.items);setInventoryState("ready");
  }catch(error){if(signal?.aborted)return;setInventory([]);setInventoryState("unavailable");setInventoryMessage(error instanceof Error?error.message:"The MAC provider registry is unavailable.");}
 },[accessToken]);
 useEffect(()=>{const controller=new AbortController();void loadInventory(controller.signal);return()=>controller.abort();},[loadInventory]);

 const checks=useMemo(()=>[
  {label:"Frontend build command",ready:true,detail:"pnpm --filter @ulms/web build → apps/web/dist"},
  {label:"API build command",ready:true,detail:"pnpm --filter @ulms/api build"},
  {label:"MAC provider profile active",ready:inventoryState==="ready"&&inventory.some(item=>item.providerId===provider.id&&item.status==="active"),detail:"Register, verify and activate this provider profile in MAC before deployment."},
  {label:"Provider supports static frontend hosting",ready:provider.capabilities.includes("static-web"),detail:"The selected provider profile must declare a compatible static web capability."},
  {label:"Provider credential reference registered",ready:Boolean(inventory.find(item=>item.providerId===provider.id)?.credentialRef),detail:"A server-side vault reference must exist; this does not prove provider authentication."},
  {label:"Public application URL",ready:httpsUrl(applicationUrl),detail:"A complete HTTPS URL is required."},
  {label:"Public API URL",ready:httpsUrl(apiUrl),detail:"A separately reachable HTTPS API origin is required."},
  {label:"OIDC issuer",ready:httpsUrl(issuer),detail:"Configure the public VITE_OIDC_ISSUER value."},
  {label:"OIDC public client ID",ready:clientId.trim().length>0,detail:"Configure VITE_OIDC_CLIENT_ID; never place a client secret in the browser."},
  {label:"Production MongoDB secret",ready:false,detail:"Provision MONGODB_URI in the API host's secret manager; never expose it as a VITE_ variable."},
  {label:"Provider account authorization",ready:false,detail:"A registered capability profile is not proof of an authenticated provider account connection."}
 ],[applicationUrl,apiUrl,issuer,clientId,inventory,inventoryState,provider]);
 const readyCount=checks.filter(check=>check.ready).length;
 const manifest={schemaVersion:1,project:"ULMS",provider:provider.id,environment,publicApplicationUrl:applicationUrl||null,publicApiBaseUrl:apiUrl||null,frontend:{root:"apps/web",buildCommand:"pnpm --filter @ulms/web build",outputDirectory:"apps/web/dist"},api:{root:"services/api",buildCommand:"pnpm --filter @ulms/api build",runtime:"Node.js >=20.19",productionStartCommand:"pnpm --filter @ulms/api start"},publicEnvironmentVariables:{VITE_OIDC_ISSUER:issuer||null,VITE_OIDC_CLIENT_ID:clientId||null},secretEnvironmentVariableNames:["MONGODB_URI","OIDC_API_AUDIENCE","OIDC_JWKS_URI"],execution:{credentialsConnected:false,deploymentExecuted:false}};

 async function registerDraft(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(!accessToken||saving||!credentialRef.trim())return;
  setSaving(true);setProfileMessage("");
  try{
   const response=await fetch(API_BASE+"/platform/mac/hosting/providers",{method:"POST",credentials:"omit",cache:"no-store",headers:{Authorization:`Bearer ${accessToken}`,Accept:"application/json","Content-Type":"application/json"},body:JSON.stringify({providerId:profile.id,version:"1.0.0",status:"draft",regions:[region],resourceTypes:profile.resources,capabilities:profile.capabilities,credentialRef:credentialRef.trim(),publishedAt:new Date().toISOString()})});
   if(response.status===401||response.status===403)throw new Error("Access denied. Verify the platform hosting grant and recent MFA step-up.");
   if(response.status===409)throw new Error("A provider profile with this identifier already exists. Refresh the inventory.");
   if(!response.ok)throw new Error(`Provider profile registration failed (${response.status}).`);
   setProfileMessage("Draft provider profile registered and audited. No provider credentials were tested and no deployment was started.");setCredentialRef("");await loadInventory();
  }catch(error){setProfileMessage(error instanceof Error?error.message:"Unable to register provider profile.");}
  finally{setSaving(false);}
 }

 return <div className="workspace-stack">
  <PageHeader eyebrow="ULMS ECOSYSTEM · MAC HOSTING CONTROL" title="Cloud & hosting" description="MAC-governed provider inventory, deployment readiness and environment planning across multiple hosting providers." status={<StatusBadge variant="warning">Provider execution gated</StatusBadge>}/>
  <div className="device-readiness-grid">
   <MetricCard label="Readiness checks passed" value={readyCount+"/ "+checks.length} context="Configuration evidence only; not a deployment acceptance result."/>
   <MetricCard label="Registered provider profiles" value={inventoryState==="ready"?inventory.length:"—"} context="Loaded from the authenticated MAC registry."/>
   <MetricCard label="Deployment execution" value="Not connected" context="No provider account authorization or deployment action is assumed." status={<StatusBadge>Execution blocked</StatusBadge>}/>
  </div>
  <SectionCard title="MAC provider registry" description="Provider profiles are persisted in MongoDB and audited by the existing platform-admin API. Draft registration declares capabilities; it does not connect an account or certify a hosting plan.">
   {inventoryState==="loading"&&<p role="status">Loading authorized provider inventory…</p>}
   {inventoryState==="unauthorized"&&<p role="alert">{inventoryMessage||"A verified platform administrator session is required."}</p>}
   {inventoryState==="unavailable"&&<p role="alert">{inventoryMessage} The registry is not treated as empty when the API is unavailable.</p>}
   {inventoryState==="ready"&&inventory.length===0&&<p>No provider profiles are registered yet. Register a draft profile below to begin capability governance.</p>}
   {inventory.length>0&&<div className="hosting-check-list">{inventory.map(item=><div className="hosting-check" key={item.providerId}><StatusBadge variant={item.status==="active"?"success":"warning"}>{item.status.toUpperCase()}</StatusBadge><div><strong>{item.providerId} · v{item.version}</strong><p>Regions: {item.regions.join(", ")} · Resources: {item.resourceTypes.join(", ")} · Capabilities: {item.capabilities.join(", ")}</p><p>Registered {item.registeredAt?new Date(item.registeredAt).toLocaleString():"date unavailable"} · Credential reference stored server-side.</p></div></div>)}</div>}
   <div className="form-actions"><button type="button" className="btn secondary" onClick={()=>void loadInventory()} disabled={inventoryState==="loading"}>Refresh provider inventory</button></div>
  </SectionCard>
  <SectionCard title="Register a provider capability profile" description="Requires the platform hosting grant and recent MFA. Enter only a vault/secret reference; never paste a provider token or password.">
   <form onSubmit={registerDraft}><div className="form-grid">
    <label className="mac-field">Provider<select value={profileProviderId} onChange={event=>setProfileProviderId(event.target.value as ProfileId)}>{providers.filter(item=>item.id!=="node-host").map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label className="mac-field">Declared region<input required maxLength={32} pattern="[a-z0-9][a-z0-9-]{0,31}" value={region} onChange={event=>setRegion(event.target.value.toLowerCase())}/></label>
    <label className="mac-field">Vault credential reference<input required maxLength={200} value={credentialRef} onChange={event=>setCredentialRef(event.target.value)} placeholder="vault://ulms/providers/provider/account"/></label>
   </div><p className="form-hint">Proposed profile: {profile.resources.join(", ")} · {profile.capabilities.join(", ")}. These are draft declarations and must be verified against the actual account, plan and API permissions before activation.</p>
   <div className="form-actions"><button className="btn primary" type="submit" disabled={!accessToken||saving||!credentialRef.trim()}>{saving?"Registering…":"Register draft provider profile"}</button></div></form>
   {profileMessage&&<p role="status" className="inline-note">{profileMessage}</p>}
  </SectionCard>
  <SectionCard title="Deployment target" description="Public configuration only. Values remain in this browser view and are not saved to ULMS or sent to a provider.">
   <div className="form-grid">
    <label className="mac-field">Hosting provider<select value={providerId} onChange={event=>setProviderId(event.target.value as ProviderId)}>{providers.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label className="mac-field">Environment<select value={environment} onChange={event=>setEnvironment(event.target.value as typeof environment)}><option value="development">Development</option><option value="staging">Staging</option><option value="production">Production</option></select></label>
    <label className="mac-field">Public application URL<input type="url" value={applicationUrl} onChange={event=>setApplicationUrl(event.target.value)} placeholder="https://lms.example.edu"/></label>
    <label className="mac-field">Public API URL<input type="url" value={apiUrl} onChange={event=>setApiUrl(event.target.value)} placeholder="https://api.example.edu"/></label>
    <label className="mac-field">OIDC issuer<input type="url" value={issuer} onChange={event=>setIssuer(event.target.value)} placeholder="https://identity.example.edu/"/></label>
    <label className="mac-field">OIDC public client ID<input value={clientId} onChange={event=>setClientId(event.target.value)} placeholder="ulms-web"/></label>
   </div>
  </SectionCard>
  <SectionCard title={provider.name+" deployment profile"}><p>{provider.frontend}</p><p>{provider.api}</p><p>{provider.notes}</p></SectionCard>
  <SectionCard title="Readiness validation" description="A passed check confirms repository/configuration evidence only, not a live deployment.">
   <ul className="hosting-check-list">{checks.map(check=><li className="hosting-check" key={check.label}><StatusBadge variant={check.ready?"success":"warning"}>{check.ready?"Ready":"Blocked"}</StatusBadge><div><strong>{check.label}</strong><p>{check.detail}</p></div></li>)}</ul>
  </SectionCard>
  <SectionCard title="Deployment manifest" description="Provider-neutral planning output. Contains public values and secret names, never secret values.">
   <pre className="hosting-manifest"><code>{JSON.stringify(manifest,null,2)}</code></pre>
   <p className="form-hint">This is not a provider API payload. No credentials, private keys, MongoDB URI or deployment action are stored or transmitted.</p>
  </SectionCard>
 </div>;
}


export default HostingDeploymentWorkspace;
