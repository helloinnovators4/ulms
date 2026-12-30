import { useEffect, useRef, useState } from "react";
import { isPlatformAdminGrantInventory, nextGrantOffset } from "./mac-grant-inventory-contract.mjs";
import { isMacSessionCurrent } from "./mac-session-contract.mjs";
type Grant = { actorId: string; permission: string; status: "ACTIVE" | "SUSPENDED" | "REVOKED"; validFrom: string; validUntil: string; grantedBy: string; grantReference: string };
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "/api";
const PAGE_SIZE = 25;
export function MacGrantInventoryPanel({ accessToken }: { accessToken?: string }) {
  const [items, setItems] = useState<Grant[]>([]);
  const [offset, setOffset] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unauthorized" | "unavailable">("loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Grant["status"]>("all");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleItems = items.filter(item =>
    (statusFilter === "all" || item.status === statusFilter) &&
    [item.actorId, item.permission, item.status, item.grantedBy, item.grantReference].join(" ").toLocaleLowerCase().includes(normalizedQuery)
  );
  const sequence = useRef(0);
  const sessionToken = useRef(accessToken);
  sessionToken.current = accessToken;
  const refreshInventory = () => {
    setItems([]);
    setNextOffset(null);
    setOffset(0);
    setState("loading");
    setError("");
    setRefreshKey(current => current + 1);
  };
  useEffect(() => {
    const current = ++sequence.current;
    const controller = new AbortController();
    if (!accessToken) {
      setItems([]); setNextOffset(null); setState("unauthorized");
      setError("A verified platform administrator OIDC session is required.");
      return () => { sequence.current++; controller.abort(); };
    }
    const expectedSession = accessToken;
    setState("loading"); setError("");
    void (async () => {
      try {
        const response = await fetch(API_BASE + "/platform/mac/grants?limit=" + PAGE_SIZE + "&offset=" + offset, {
          method: "GET", credentials: "omit", cache: "no-store", signal: controller.signal,
          headers: { Authorization: "Bearer " + accessToken, Accept: "application/json" }
        });
        if (!isMacSessionCurrent(expectedSession, sessionToken.current)) return;
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) throw new Error("unauthorized");
          throw new Error("unavailable");
        }
        const payload: unknown = await response.json();
        if (current !== sequence.current || !isMacSessionCurrent(expectedSession, sessionToken.current)) return;
        if (!isPlatformAdminGrantInventory(payload, PAGE_SIZE, offset)) throw new Error("The platform grant inventory response failed integrity validation.");
        const inventory = payload as { items: Grant[] };
        setItems(inventory.items);
        setNextOffset(nextGrantOffset(offset, PAGE_SIZE, inventory.items.length));
        setState("ready");
      } catch (cause) {
        if (controller.signal.aborted || current !== sequence.current) return;
        setItems([]); setNextOffset(null);
        setState(cause instanceof Error && cause.message === "unauthorized" ? "unauthorized" : "unavailable");
        setError(cause instanceof Error && cause.message !== "unauthorized" && cause.message !== "unavailable"
          ? cause.message : cause instanceof Error && cause.message === "unauthorized"
            ? "Grant inventory access requires the platform grant-management permission and recent MFA."
            : "Platform grant inventory is unavailable. No cached or sample grant records are displayed.");
      }
    })();
    return () => { sequence.current++; controller.abort(); };
  }, [accessToken, offset, refreshKey]);
  useEffect(() => { setOffset(0); }, [accessToken]);
  return <section className="mac-panel" aria-labelledby="mac-grant-inventory-title">
    <div><h2 id="mac-grant-inventory-title">Platform administrator grant inventory</h2>
      <p className="mac-muted">Read-only, bounded inventory. Access requires an active platform grant-management grant and recent MFA; every read is audited.</p>
      <span className="mac-count">{state === "ready" ? "Verified API data" : state === "loading" ? "Loading" : state === "unauthorized" ? "Restricted" : "Unavailable"}</span>
      <button type="button" onClick={refreshInventory} disabled={!accessToken || state === "loading"} aria-label="Refresh platform grant inventory">{state === "loading" ? "Refreshing…" : "Refresh inventory"}</button>
    </div>
    {error && <p className="mac-muted" role="alert">{error}</p>}
    {state === "loading" && <p className="mac-muted" role="status">Loading platform grants…</p>}
    {state === "ready" && <>
      <div className="mac-actions" aria-label="Grant inventory filters">
        <label className="mac-muted">Search this page
          <input type="search" aria-label="Search grants on this page" value={query} onChange={event => setQuery(event.target.value)} placeholder="Permission, administrator or reference" />
        </label>
        <label className="mac-muted">Status
          <select aria-label="Filter grants by status" value={statusFilter} onChange={event => setStatusFilter(event.target.value as typeof statusFilter)}>
            <option value="all">All statuses</option><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option><option value="REVOKED">Revoked</option>
          </select>
        </label>
        {(query || statusFilter !== "all") && <button type="button" onClick={() => { setQuery(""); setStatusFilter("all"); }}>Clear filters</button>}
      </div>
      <p className="mac-muted" role="status">Showing {visibleItems.length} of {items.length} verified grants on this page. Filters do not search other server pages.</p>
      <div className="mac-dataset-list">
        {visibleItems.map(item => <article className="mac-dataset" key={item.grantReference}>
          <div className="mac-dataset-top"><strong>{item.permission}</strong><span className="mac-count">{item.status}</span></div>
          <p className="mac-muted">Administrator: {item.actorId}</p>
          <p className="mac-muted">Valid: {new Date(item.validFrom).toLocaleString()} – {new Date(item.validUntil).toLocaleString()}</p>
          <p className="mac-muted">Granted by: {item.grantedBy}</p><p className="mac-id">Reference: {item.grantReference}</p>
        </article>)}
        {items.length === 0 && <p className="mac-muted">No platform grants were returned for this page.</p>}
        {items.length > 0 && visibleItems.length === 0 && <p className="mac-muted">No grants on this page match the current filters.</p>}
      </div>
    </>}
    <div className="mac-actions">
      <button type="button" disabled={state !== "ready" || offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Previous page</button>
      <span className="mac-muted">Records {offset + 1}–{offset + items.length}</span>
      <button type="button" disabled={state !== "ready" || nextOffset === null} onClick={() => { if (nextOffset !== null) setOffset(nextOffset); }}>Next page</button>
    </div>
  </section>;
}
