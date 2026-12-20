import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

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
type NotificationCategory = NotificationItem["category"];
type CreateNotificationResponse = { notificationId: string; createdAt: string; deliveryState: "in-app-persisted" };
function isCreatedNotification(value: unknown): value is CreateNotificationResponse {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.notificationId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(record.notificationId) &&
    typeof record.createdAt === "string" && isIsoTimestamp(record.createdAt) &&
    record.deliveryState === "in-app-persisted";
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
  const [mutedCategories, setMutedCategories] = useState<NotificationCategory[]>([]);
  const [preferencesState, setPreferencesState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [preferencesMessage, setPreferencesMessage] = useState("");
  const [savingPreferences, setSavingPreferences] = useState(false);
  const requestEpoch = useRef(0);

  const loadPreferences = async () => {
    const epoch = requestEpoch.current;
    setPreferencesState("loading");
    try {
      const result: unknown = await request("/notifications/me/preferences");
      if (epoch !== requestEpoch.current) return;
      if (!result || typeof result !== "object") throw new Error("Notification preferences response is invalid.");
      const record = result as Record<string, unknown>;
      const allowed = ["academic", "finance", "service", "system"];
      if (!Array.isArray(record.mutedCategories) || !Array.isArray(record.availableCategories) ||
        record.availableCategories.length !== allowed.length || !allowed.every(value => (record.availableCategories as unknown[]).includes(value)) ||
        record.mutedCategories.some(value => !allowed.includes(String(value))) ||
        new Set(record.mutedCategories).size !== record.mutedCategories.length ||
        !(record.updatedAt === null || (typeof record.updatedAt === "string" && isIsoTimestamp(record.updatedAt)))) {
        throw new Error("Notification preferences response failed validation.");
      }
      setMutedCategories(record.mutedCategories as NotificationCategory[]);
      setPreferencesState("ready");
      setPreferencesMessage("");
    } catch (error) {
      if (epoch !== requestEpoch.current) return;
      setMutedCategories([]);
      setPreferencesState("unavailable");
      setPreferencesMessage(error instanceof Error ? error.message : "Notification preferences are unavailable.");
    }
  };

  const savePreferences = async () => {
    if (savingPreferences || preferencesState !== "ready") return;
    const epoch = requestEpoch.current;
    setSavingPreferences(true);
    setPreferencesMessage("");
    try {
      const result: unknown = await request("/notifications/me/preferences", {
        method: "PATCH", headers: { "content-type": "application/json" },
        body: JSON.stringify({ mutedCategories }),
      });
      if (epoch !== requestEpoch.current) return;
      if (!result || typeof result !== "object" || !Array.isArray((result as Record<string, unknown>).mutedCategories) ||
        !((result as Record<string, unknown>).mutedCategories as unknown[]).every(value => mutedCategories.includes(value as NotificationCategory))) {
        throw new Error("Notification preference update response failed validation.");
      }
      setPreferencesMessage("Notification preferences saved.");
    } catch (error) {
      if (epoch !== requestEpoch.current) return;
      setPreferencesMessage(error instanceof Error ? error.message : "Notification preferences could not be saved.");
    } finally {
      if (epoch === requestEpoch.current) setSavingPreferences(false);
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
      setMutedCategories([]);
      setPreferencesState("unavailable");
      setPreferencesMessage("Sign in again to manage notification preferences.");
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
  }, [refresh]);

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
      setSendMessage("Notification saved to the recipient's in-app inbox. External delivery is not implied.");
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
    <section className="notifications-panel">
      <div className="notifications-panel-head"><div><h2>Communication preferences</h2><p>Choose which optional in-app notification categories appear in your inbox. Essential institutional and system communications remain governed by institutional policy.</p></div></div>
      {preferencesState === "loading" && <p role="status">Loading preferences…</p>}
      {preferencesState === "unavailable" && <p className="notifications-alert" role="alert">{preferencesMessage}</p>}
      {preferencesState === "ready" && <fieldset className="notifications-form">
        <legend>Muted categories</legend>
        {(["academic", "finance", "service", "system"] as NotificationCategory[]).map(value => <label key={value}>
          <input type="checkbox" checked={mutedCategories.includes(value)} onChange={event => setMutedCategories(current => event.target.checked ? [...current, value] : current.filter(item => item !== value))}/>
          Mute {value} notifications
        </label>)}
        <div className="notifications-panel-actions"><button type="button" className="notifications-button primary" onClick={() => void savePreferences()} disabled={savingPreferences}>{savingPreferences ? "Saving…" : "Save preferences"}</button></div>
      </fieldset>}
      {preferencesMessage && preferencesState === "ready" && <p className="notifications-alert" role="status">{preferencesMessage}</p>}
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
      <p className="notifications-muted">This first slice persists in-app inbox messages. Email, SMS, push delivery, user preferences, receipts, retries and dead-letter recovery are separate integrations and are not represented as active here.</p>
    </section>
  </div>;
}
