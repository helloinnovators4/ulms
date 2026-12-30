import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { isStudentLedger, isStudentLedgerList } from "./student-ledger-contract.mjs";
import { formatCurrencyMinorUnits } from "./currency-minor-units.mjs";

type ApiRequest=<T>(path:string,init?:RequestInit)=>Promise<T>;
type Entry={entryId:string;direction:"debit"|"credit";amountMinor:number;currency:string;sourceType:string;sourceId:string;idempotencyKey:string;effectiveAt:string;recordedAt:string;actorId:string;reason:string;reversesEntryId?:string};
type Ledger={accountId:string;currency:string;entries:Entry[];balanceMinor:number;revision:number;updatedAt:string};
type LedgerList={items:Ledger[];limit:number};
const identifier=/^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}$/;
function isLedger(value:unknown):value is Ledger{return isStudentLedger(value);}
function isLedgerList(value:unknown):value is LedgerList{return isStudentLedgerList(value);}
const today=()=>new Date().toISOString().slice(0,10);

export default function StudentLedgerWorkspace({request}:{request:ApiRequest}){
 const loadSequence=useRef(0),selectionSequence=useRef(0),mutationSequence=useRef(0);
 const [rows,setRows]=useState<Ledger[]>([]),[accountId,setAccountId]=useState(""),[selected,setSelected]=useState<Ledger|null>(null);
 const [currency,setCurrency]=useState("EUR"),[direction,setDirection]=useState<"debit"|"credit">("debit");
 const [amountMinor,setAmountMinor]=useState(""),[sourceType,setSourceType]=useState("fee_charge"),[sourceId,setSourceId]=useState("");
 const [idempotencyKey,setIdempotencyKey]=useState(""),[effectiveAt,setEffectiveAt]=useState(today()),[reason,setReason]=useState("");
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[state,setState]=useState<"loading"|"ready"|"unavailable"|"unauthorized">("loading");
 const load=useCallback(async()=>{
  const current=++loadSequence.current;
  setState("loading");
  try{const result:unknown=await request("/finance/student-ledgers?limit=100");if(current!==loadSequence.current)return;if(!isLedgerList(result))throw new Error("INVALID");
   setRows(result.items);setState("ready");setMessage("");
  }catch(error){if(current!==loadSequence.current)return;setRows([]);setState(error instanceof Error&&error.message==="AUTH"?"unauthorized":"unavailable");
   setMessage(error instanceof Error&&error.message==="AUTH"?"Your role cannot read student ledgers.":"Student ledgers are unavailable. Confirm finance API availability and permissions; no sample records are shown.");}
 },[request]);
 useEffect(()=>{const invalidate=(clearBusy=true)=>{loadSequence.current++;selectionSequence.current++;mutationSequence.current++;if(clearBusy)setBusy(false);};
  const clear=()=>{invalidate();setRows([]);setSelected(null);setAccountId("");void load();};
  const expired=()=>{invalidate();setRows([]);setSelected(null);setAccountId("");setState("unauthorized");setMessage("Session expired. Sign in again.");};
  window.addEventListener("ulms:tenant-context-changed",clear);window.addEventListener("ulms:session-expired",expired);void load();
  return()=>{invalidate(false);window.removeEventListener("ulms:tenant-context-changed",clear);window.removeEventListener("ulms:session-expired",expired);};
 },[load]);
 async function openLedger(id:string){
  if(!identifier.test(id)){setMessage("Enter a valid student account identifier.");return;}
  const current=++selectionSequence.current;setBusy(true);setMessage("");
  try{const result:unknown=await request("/finance/student-ledgers/"+encodeURIComponent(id));
   if(current!==selectionSequence.current)return;
   if(!isLedger(result))throw new Error("INVALID");setSelected(result);setAccountId(id);setCurrency(result.currency);
  }catch(error){if(current!==selectionSequence.current)return;setSelected(null);setMessage(error instanceof Error&&error.message==="AUTH"?"You are not authorized to view this ledger.":"Ledger not found or unavailable in the active institution.");}
  finally{if(current===selectionSequence.current)setBusy(false);}
 }
 async function postEntry(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const amount=Number(amountMinor);
  if(!selected||!identifier.test(sourceId)||!identifier.test(idempotencyKey)||!Number.isSafeInteger(amount)||amount<=0||!reason.trim()){
   setMessage("Complete all fields with valid identifiers, a positive integer minor-unit amount and a reason.");return;
  }
  const current=++mutationSequence.current;setBusy(true);setMessage("");
  try{const result:unknown=await request("/finance/student-ledgers/"+encodeURIComponent(selected.accountId)+"/entries",{method:"POST",
   body:JSON.stringify({currency,direction,amountMinor:amount,sourceType,sourceId,idempotencyKey,effectiveAt:new Date(effectiveAt+"T00:00:00.000Z").toISOString(),reason:reason.trim()})});
   if(current!==mutationSequence.current)return;
   if(!isLedger(result)||result.accountId!==selected.accountId||result.revision!==selected.revision+1)throw new Error("INVALID");
   setSelected(result);setAmountMinor("");setSourceId("");setIdempotencyKey("");setReason("");await load();
   if(current===mutationSequence.current)setMessage("Ledger entry posted. The updated balance and revision were returned by the authenticated finance API.");
  }catch(error){if(current===mutationSequence.current)setMessage(error instanceof Error&&error.message==="AUTH"?"Your role cannot post ledger entries.":"Entry was not posted. Check permissions, unique idempotency key, currency, and ledger revision before retrying.");}
  finally{if(current===mutationSequence.current)setBusy(false);}
 }
 const money=(minor:number,code:string)=>formatCurrencyMinorUnits(minor,code);
 return <section className="workspace-stack" aria-label="Student account ledgers">
  <div className="panel">
   <div className="panel-head"><div><h2>Student account ledgers</h2><p>Tenant-scoped, append-only financial entries with minor-unit balances, idempotency and transaction-backed events.</p></div>
    <button className="btn secondary" type="button" onClick={()=>void load()} disabled={busy}>↻ Refresh</button></div>
   {message&&<div className="alert" role="status" aria-live="polite">{message}</div>}
   {state==="loading"&&<p>Loading student ledgers…</p>}
   {state==="ready"&&<><div className="calendar-register-filters"><label>Open student account<input value={accountId} maxLength={128} onChange={e=>setAccountId(e.target.value)} placeholder="Student account identifier"/></label>
    <button className="btn secondary" type="button" disabled={busy} onClick={()=>void openLedger(accountId)}>Open ledger</button></div>
    <div className="table-wrap"><table><thead><tr><th>Account</th><th>Currency</th><th>Balance</th><th>Entries</th><th>Revision</th><th>Updated</th></tr></thead>
     <tbody>{rows.map(row=><tr key={row.accountId}><td><button className="text-button" type="button" onClick={()=>void openLedger(row.accountId)}>{row.accountId}</button></td><td>{row.currency}</td><td>{money(row.balanceMinor,row.currency)}</td><td>{row.entries.length}</td><td>{row.revision}</td><td>{new Date(row.updatedAt).toLocaleString()}</td></tr>)}
      {!rows.length&&<tr><td colSpan={6}>No student ledgers are available in this institution.</td></tr>}</tbody></table></div></>}
  </div>
  {selected&&<div className="panel"><div className="panel-head"><div><h3>Ledger · {selected.accountId}</h3><p>Current balance <strong>{money(selected.balanceMinor,selected.currency)}</strong> · {selected.entries.length} entries · revision {selected.revision}</p></div></div>
   <form className="form-panel" onSubmit={postEntry}><h4>Append ledger entry</h4><div className="form-grid">
    <label>Direction<select value={direction} onChange={e=>setDirection(e.target.value as "debit"|"credit")}><option value="debit">Debit</option><option value="credit">Credit</option></select></label>
    <label>Amount (minor units)<input required type="number" min="1" step="1" value={amountMinor} onChange={e=>setAmountMinor(e.target.value)}/></label>
    <label>Currency<input required maxLength={3} value={currency} readOnly aria-readonly="true"/></label>
    <label>Source type<select value={sourceType} onChange={e=>setSourceType(e.target.value)}>{["fee_charge","payment","scholarship","waiver","adjustment","refund"].map(v=><option key={v}>{v}</option>)}</select></label>
    <label>Source identifier<input required value={sourceId} onChange={e=>setSourceId(e.target.value)} maxLength={128}/></label>
    <label>Idempotency key<input required value={idempotencyKey} onChange={e=>setIdempotencyKey(e.target.value)} maxLength={128}/></label>
    <label>Effective date<input required type="date" value={effectiveAt} onChange={e=>setEffectiveAt(e.target.value)}/></label>
    <label>Reason<input required value={reason} onChange={e=>setReason(e.target.value)} maxLength={500}/></label>
   </div><button className="btn primary" type="submit" disabled={busy}>Post ledger entry</button></form>
   <div className="table-wrap"><table><thead><tr><th>Recorded</th><th>Direction</th><th>Amount</th><th>Source</th><th>Reason</th></tr></thead><tbody>
    {[...selected.entries].reverse().map(entry=><tr key={entry.entryId}><td>{new Date(entry.recordedAt).toLocaleString()}</td><td>{entry.direction}</td><td>{money(entry.amountMinor,entry.currency)}</td><td>{entry.sourceType} · {entry.sourceId}</td><td>{entry.reason}</td></tr>)}
   </tbody></table></div>
  </div>}
 </section>;
}
