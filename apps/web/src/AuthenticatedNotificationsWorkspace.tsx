import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { CommunicationPreferencesPanel } from "./CommunicationPreferencesPanel";

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type NotificationItem = {
  notificationId: string;
  title: string;
  body: string;
  category: "academic" | "finance" | "service" | "system";
  createdAt: string;
  readAt: string | null;
};
type InboxResponse = { items: NotificationItem[]; unreadCount: number; limit: number; nextCursor: string | null };
type CreateNotificationResponse = { notificationId: string; createdAt: string; deliveryState: "in-app-persisted" | "suppressed-by-recipient-preference" };
type CommunicationPreferences = { version: number; inApp: { academic: boolean; finance: boolean; service: boolean; system: true }; updatedAt: string | null };
function isCreatedNotification(value: unknown): value is CreateNotificationResponse {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.notificationId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(record.notificationId) &&
    typeof record.createdAt === "string" && isIsoTimestamp(record.createdAt) &&
    (record.deliveryState === "in-app-persisted" || record.deliveryState === "suppressed-by-recipient-preference");
}

function isIsoTimestamp(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value;
}

function isInbox(value: unknown): value is InboxResponse {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.items) ||
      typeof record.unreadCount !== "number" || !Number.isSafeInteger(record.unreadCount) || record.unreadCount < 0 ||
      typeof record.limit !== "number" || !Number.isSafeInteger(record.limit) || record.limit < 1 || record.limit > 50 ||
      record.items.length > record.limit ||
      !(record.nextCursor === null || (typeof record.nextCursor === "string" &&
        record.nextCursor.length > 0 && record.nextCursor.length <= 512 &&
        /^[A-Za-z0-9_-]+$/.test(record.nextCursor)))) return false;

  const seen = new Set<string>();
  return record.items.every(item => {
    if (!item || typeof item !== "object") return false;
    const row = item as Record<string, unknown>;
    if (typeof row.notificationId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.notificationId) ||
        seen.has(row.notificationId)) return false;
    seen.add(row.notificationId);
    return typeof row.title === "string" && row.title.trim().length > 0 && row.title.length <= 160 &&
      typeof row.body === "string" && row.body.trim().length > 0 && row.body.length <= 4000 &&
      ["academic", "finance", "service", "system"].includes(String(row.category)) &&
      isIsoTimestamp(row.createdAt) &&
      (row.readAt === null || isIsoTimestamp(row.readAt));
  });
}

export default function AuthenticatedNotificationsWorkspace({ request }: { request: ApiRequest }) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [inboxMessage, setInboxMessage] = useState("");
  const [sendMessage, setSendMessage] = useState("");
  const [recipientActorId, setRecipientActorId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<NotificationItem["category"]>("academic");
  const [sending, setSending] = useState(false);
  const [markingIds, setMarkingIds] = useState<Set<string>>(() => new Set());
  const [preferences, setPreferences] = useState<CommunicationPreferences>({ version: 0, inApp: { academic: true, finance: true, service: true, system: true }, updatedAt: null });
  const [preferencesState, setPreferencesState] = useState<"loading" | "ready" | "saving" | "unavailable">("loading");
  const [preferencesMessage, setPreferencesMessage] = useState("");
  const requestEpoch = useRef(0);

  const loadPreferences = useCallback(async () => {
    setPreferencesState("loading");
    setPreferencesMessage("");
    try {
      const result: unknown = await request("/communication-preferences/me");
      if (!result || typeof result !== "object") throw new Error("The communication preference response is invalid.");
      const value = result as Record<string, unknown>;
      const matrix = value.inApp as Record<string, unknown> | undefined;
      if (!Number.isSafeInteger(value.version) || (value.version as number) < 0 || !matrix ||
          ["academic", "finance", "service"].some(key => typeof matrix[key] !== "boolean") || matrix.system !== true ||
          !(value.updatedAt === null || (typeof value.updatedAt === "string" && isIsoTimestamp(value.updatedAt)))) {
        throw new Error("The communication preference response failed validation.");
      }
      setPreferences({ version: value.version as number, inApp: { academic: matrix.academic as boolean, finance: matrix.finance as boolean, service: matrix.service as boolean, system: true }, updatedAt: value.updatedAt as string | null });
      setPreferencesState("ready");
    } catch (error) {
      setPreferencesState("unavailable");
      setPreferencesMessage(error instanceof Error ? error.message : "Communication preferences are unavailable.");
    }
  }, [request]);

  const savePreferences = async () => {
    if (preferencesState !== "ready") return;
    setPreferencesState("saving");
    setPreferencesMessage("");
    try {
      const result: unknown = await request("/communication-preferences/me", {
        method: "PUT", headers: { "content-type": "application/json" },
        body: JSON.stringify({ expectedVersion: preferences.version, inApp: preferences.inApp }),
      });
      if (!result || typeof result !== "object") throw new Error("The saved preference response is invalid.");
      const value = result as Record<string, unknown>;
      const matrix = value.inApp as Record<string, unknown> | undefined;
      if (!Number.isSafeInteger(value.version) || (value.version as number) !== preferences.version + 1 || !matrix ||
          ["academic", "finance", "service"].some(key => typeof matrix[key] !== "boolean") || matrix.system !== true ||
          typeof value.updatedAt !== "string" || !isIsoTimestamp(value.updatedAt)) throw new Error("The saved preference response failed validation.");
      setPreferences({ version: value.version as number, inApp: { academic: matrix.academic as boolean, finance: matrix.finance as boolean, service: matrix.service as boolean, system: true }, updatedAt: value.updatedAt });
      setPreferencesState("ready");
      setPreferencesMessage("Your in-app notification preferences were saved.");
    } catch (error) {
      setPreferencesState("unavailable");
      setPreferencesMessage(error instanceof Error ? error.message : "Preferences could not be saved.");
    }
  };

  const refresh = useCallback(async () => {
    const epoch = ++requestEpoch.current;
    setLoadingMore(false);
    setSending(false);
    setMarkingIds(new Set());
    setState("loading");
    setItems([]);
    setUnreadCount(0);
    setNextCursor(null);
    setInboxMessage("");
    try {
      const result: unknown = await request("/notifications/me?limit=25");
      if (epoch !== requestEpoch.current) return;
      if (!isInbox(result)) throw new Error("The notification inbox response failed validation.");
      setItems(result.items);
      setUnreadCount(result.unreadCount);
      setNextCursor(result.nextCursor);
      setState("ready");
    } catch (error) {
      if (epoch !== requestEpoch.current) return;
      setItems([]);
      setUnreadCount(0);
      setNextCursor(null);
      setInboxMessage(error instanceof Error ? error.message : "The notification inbox is unavailable.");
      setState("unavailable");
    }
  }, [request]);

  const loadMore = async () => {
    if (!nextCursor || loadingMore || state !== "ready") return;
    const epoch = requestEpoch.current;
    setLoadingMore(true);
    setInboxMessage("");
    try {
      const result: unknown = await request(`/notifications/me?limit=25&cursor=${encodeURIComponent(nextCursor)}`);
      if (epoch !== requestEpoch.current) return;
      if (!isInbox(result)) throw new Error("The next notification page failed response validation.");
      setItems(current => {
        const known = new Set(current.map(item => item.notificationId));
        const additions = result.items.filter(item => {
          if (known.has(item.notificationId)) return false;
          known.add(item.notificationId);
          return true;
        });
        return [...current, ...additions];
      });
      setUnreadCount(result.unreadCount);
      setNextCursor(result.nextCursor);
    } catch (error) {
      if (epoch !== requestEpoch.current) return;
      setInboxMessage(error instanceof Error ? error.message : "More notifications could not be loaded.");
    } finally {
      if (epoch === requestEpoch.current) setLoadingMore(false);
    }
  };

  useEffect(() => {
    void refresh();
    void loadPreferences();
    const tenantChanged = () => {
      setItems([]);
      setUnreadCount(0);
      setNextCursor(null);
      setRecipientActorId("");
      setTitle("");
      setBody("");
      setSendMessage("");
      void refresh();
      void loadPreferences();
    };
    const sessionExpired = () => {
      requestEpoch.current += 1;
      setLoadingMore(false);
      setSending(false);
      setMarkingIds(new Set());
      setRecipientActorId("");
      setTitle("");
      setBody("");
      setSendMessage("");
      setItems([]);
      setUnreadCount(0);
      setNextCursor(null);
      setPreferencesState("unavailable");
      setPreferencesMessage("Your session has expired. Sign in again to manage preferences.");
      setInboxMessage("Your session has expired. Sign in again to view notifications.");
      setState("unavailable");
    };
    window.addEventListener("ulms:tenant-context-changed", tenantChanged);
    window.addEventListener("ulms:session-expired", sessionExpired);
    return () => {
      requestEpoch.current += 1;
      window.removeEventListener("ulms:tenant-context-changed", tenantChanged);
      window.removeEventListener("ulms:session-expired", sessionExpired);
    };
  }, [refresh, loadPreferences]);

  const markRead = async (item: NotificationItem) => {
    if (markingIds.has(item.notificationId)) return;
    const epoch = requestEpoch.current;
    setMarkingIds(current => new Set(current).add(item.notificationId));
    try {
      const result = await request<{ notificationId: string; readAt: string; alreadyRead: boolean }>(
        `/notifications/me/${encodeURIComponent(item.notificationId)}/read`, { method: "PATCH" }
      );
      if (epoch !== requestEpoch.current) return;
      if (result.notificationId !== item.notificationId || typeof result.readAt !== "string" ||
          !isIsoTimestamp(result.readAt) || typeof result.alreadyRead !== "boolean") {
        throw new Error("The read-state response failed validation.");
      }
      setItems(current => current.map(row => row.notificationId === item.notificationId
        ? { ...row, readAt: result.readAt } : row));
      setUnreadCount(current => Math.max(0, current - (item.readAt === null && !result.alreadyRead ? 1 : 0)));
      setInboxMessage("");
    } catch (error) {
      if (epoch !== requestEpoch.current) return;
      setInboxMessage(error instanceof Error ? error.message : "The notification could not be marked as read.");
    } finally {
      if (epoch === requestEpoch.current) {
        setMarkingIds(current => {
          const next = new Set(current);
          next.delete(item.notificationId);
          return next;
        });
      }
    }
  };

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const epoch = requestEpoch.current;
    setSending(true);
    setSendMessage("");
    try {
      const result: unknown = await request("/notifications", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ recipientActorId: recipientActorId.trim(), title: title.trim(), body: body.trim(), category })
      });
      if (epoch !== requestEpoch.current) return;
      if (!isCreatedNotification(result)) {
        throw new Error("The notification creation response failed validation.");
      }
      setRecipientActorId("");
      setTitle("");
      setBody("");
      setSendMessage((result as CreateNotificationResponse).deliveryState === "suppressed-by-recipient-preference"
        ? "The recipient opted out of this optional in-app category. No inbox item was created."
        : "Notification saved to the recipient's in-app inbox. External delivery is not implied.");
    } catch (error) {
      if (epoch !== requestEpoch.current) return;
      setSendMessage(error instanceof Error ? error.message : "The notification could not be created.");
    } finally {
      if (epoch === requestEpoch.current) setSending(false);
    }
  };

  return <div className="notifications-workspace">
    <section className="notifications-panel">
      <div className="notifications-panel-head">
        <div><h2>Institution inbox</h2><p>Private notifications addressed to your account in the active institution.</p></div>
        <div><strong>{unreadCount}</strong><span> unread</span></div>
      </div>
      {state === "loading" && <p role="status">Loading notifications…</p>}
      {state === "unavailable" && <div className="notifications-alert" role="alert">{inboxMessage} This inbox requires an authenticated session and active institution.</div>}
      {state === "ready" && items.length === 0 && <p className="notifications-empty">Your inbox is empty.</p>}
      {state === "ready" && <ol className="notifications-activity-list">
        {items.map(item => <li key={item.notificationId}>
          <div><strong>{item.title}</strong><p>{item.body}</p><small>{item.category} · {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.createdAt))}</small></div>
          <div>{item.readAt === null
            ? <button type="button" className="notifications-button secondary" onClick={() => void markRead(item)} disabled={markingIds.has(item.notificationId)}>{markingIds.has(item.notificationId) ? "Marking…" : "Mark read"}</button>
            : <span className="notifications-pill">Read</span>}</div>
        </li>)}
      </ol>}
      <div className="notifications-panel-actions">
        <button type="button" className="notifications-button secondary" onClick={() => void refresh()} disabled={state === "loading" || loadingMore}>Refresh inbox</button>
        {nextCursor && <button type="button" className="notifications-button secondary" onClick={() => void loadMore()} disabled={loadingMore}>{loadingMore ? "Loading…" : "Load more"}</button>}
      </div>
      {inboxMessage && <p className="notifications-alert" role="status">{inboxMessage}</p>}
    </section>
    <CommunicationPreferencesPanel request={request} />
    <section className="notifications-panel">
      <div className="notifications-panel-head"><div><h2>Your communication preferences</h2><p>Choose optional in-app notification categories. Mandatory system notices cannot be disabled.</p></div></div>
      {preferencesState === "loading" && <p role="status">Loading preferences…</p>}
      {preferencesState !== "loading" && <div className="notifications-form">
        {(["academic", "finance", "service"] as const).map(key => <label key={key} className="notifications-preference"><span>{key[0].toUpperCase() + key.slice(1)} notifications</span><input type="checkbox" checked={preferences.inApp[key]} disabled={preferencesState !== "ready"} onChange={event => setPreferences(current => ({ ...current, inApp: { ...current.inApp, [key]: event.target.checked } }))}/></label>)}
        <label className="notifications-preference"><span>System notices (mandatory)</span><input type="checkbox" checked disabled aria-label="System notices are mandatory"/></label>
        <div className="notifications-panel-actions"><button type="button" className="notifications-button primary" onClick={() => void savePreferences()} disabled={preferencesState !== "ready"}>Save preferences</button><button type="button" className="notifications-button secondary" onClick={() => void loadPreferences()} disabled={preferencesState === "loading" || preferencesState === "saving"}>Reload</button></div>
      </div>}
      {preferencesMessage && <p className="notifications-alert" role="status">{preferencesMessage}</p>}
    </section>
    <section className="notifications-panel">
      <div className="notifications-panel-head"><div><h2>Send an in-app notification</h2><p>Requires the server permission communications.notification.send and an active recipient membership.</p></div></div>
      <form className="notifications-form" onSubmit={send}>
        <label>Recipient actor ID<input value={recipientActorId} onChange={event => setRecipientActorId(event.target.value)} required maxLength={256} autoComplete="off"/></label>
        <label>Title<input value={title} onChange={event => setTitle(event.target.value)} required maxLength={160}/></label>
        <label>Message<textarea value={body} onChange={event => setBody(event.target.value)} required maxLength={4000} rows={4}/></label>
        <label>Category<select value={category} onChange={event => setCategory(event.target.value as NotificationItem["category"])}><option value="academic">Academic</option><option value="finance">Finance</option><option value="service">Service</option><option value="system">System</option></select></label>
        <div className="notifications-panel-actions"><button className="notifications-button primary" type="submit" disabled={sending}>{sending ? "Saving…" : "Send notification"}</button></div>
      </form>
      {sendMessage && <p className="notifications-alert" role="status">{sendMessage}</p>}
      <p className="notifications-muted">This workspace persists in-app inbox messages and tenant-scoped in-app preference settings. Email, SMS and push delivery, delivery receipts, retries and dead-letter recovery are separate integrations and are not represented as active here.</p>
    </section>
  </div>;
}
