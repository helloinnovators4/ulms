import { useCallback, useEffect, useRef, useState } from "react";
import { isActivityResponse } from "./activity-contract.mjs";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type ActivityItem = {
  eventId: string;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  occurredAt: string;
};
function label(value: string): string {
  return value.split(/[._-]+/).filter(Boolean).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

export default function AuthenticatedActivityWorkspace({ request }: { request: ApiRequest }) {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [message, setMessage] = useState("");
  const requestGeneration = useRef(0);
  const activeRequest = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    const generation = ++requestGeneration.current;
    setState("loading");
    setLoadingMore(false);
    setNextCursor(null);
    setMessage("");
    try {
      const result: unknown = await request("/activity/me?limit=25", { signal: controller.signal });
      if (generation !== requestGeneration.current) return;
      if (!isActivityResponse(result)) throw new Error("The activity response failed validation.");
      setItems(result.items);
      setNextCursor(result.nextCursor);
      setState("ready");
    } catch (error) {
      if (generation !== requestGeneration.current || isAbortError(error)) return;
      setItems([]);
      setNextCursor(null);
      setMessage(error instanceof Error ? error.message : "Activity is unavailable.");
      setState("unavailable");
    }
  }, [request]);

  const loadMore = useCallback(async () => {
    const cursor = nextCursor;
    if (!cursor || loadingMore || state !== "ready") return;
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    const generation = requestGeneration.current;
    setLoadingMore(true);
    setMessage("");
    try {
      const result: unknown = await request("/activity/me?limit=25&cursor=" + encodeURIComponent(cursor), { signal: controller.signal });
      if (generation !== requestGeneration.current) return;
      if (!isActivityResponse(result)) throw new Error("The activity response failed validation.");
      setItems(current => {
        const existing = new Set(current.map(item => item.eventId));
        return [...current, ...result.items.filter(item => !existing.has(item.eventId))];
      });
      setNextCursor(result.nextCursor);
    } catch (error) {
      if (generation !== requestGeneration.current || isAbortError(error)) return;
      setMessage(error instanceof Error ? error.message : "More activity could not be loaded.");
    } finally {
      if (generation === requestGeneration.current) setLoadingMore(false);
      if (activeRequest.current === controller) activeRequest.current = null;
    }
  }, [nextCursor, loadingMore, state, request]);

  useEffect(() => {
    const handleTenantChange = () => { void load(); };
    const handleSessionExpiry = () => {
      activeRequest.current?.abort();
      activeRequest.current = null;
      ++requestGeneration.current;
      setItems([]);
      setNextCursor(null);
      setLoadingMore(false);
      setMessage("Your session has expired. Sign in again to view activity.");
      setState("unavailable");
    };
    window.addEventListener("ulms:tenant-context-changed", handleTenantChange);
    window.addEventListener("ulms:session-expired", handleSessionExpiry);
    void load();
    return () => {
      activeRequest.current?.abort();
      activeRequest.current = null;
      ++requestGeneration.current;
      window.removeEventListener("ulms:tenant-context-changed", handleTenantChange);
      window.removeEventListener("ulms:session-expired", handleSessionExpiry);
    };
  }, [load]);

  return <div className="panel activity-panel">
    <div className="panel-head">
      <div><h2>Recent activity</h2><p>Actions recorded for your account in the active institution.</p></div>
      <button type="button" className="btn secondary" onClick={() => void load()} disabled={state === "loading"}>{state === "loading" ? "Refreshing…" : "Refresh"}</button>
    </div>
    {state === "loading" && <p role="status">Loading your activity…</p>}
    {state === "unavailable" && <div className="alert" role="alert">{message} This feed requires an authenticated session, an active institution and an available tenant activity service.</div>}
    {state === "ready" && items.length === 0 && <p className="empty-state">No activity has been recorded for this account in the active institution yet.</p>}
    {state === "ready" && items.length > 0 && <ol className="activity-list">
      {items.map(item => <li key={item.eventId}>
        <div><strong>{label(item.eventType)}</strong><p>{label(item.aggregateType)} · {item.aggregateId}</p></div>
        <time dateTime={item.occurredAt}>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.occurredAt))}</time>
      </li>)}
    </ol>}
    {state === "ready" && message && <p className="alert" role="alert">{message}</p>}
    {state === "ready" && nextCursor && <div className="panel-actions">
      <button type="button" className="btn secondary" onClick={() => void loadMore()} disabled={loadingMore}>
        {loadingMore ? "Loading…" : "Load more activity"}
      </button>
    </div>}
  </div>;
}
