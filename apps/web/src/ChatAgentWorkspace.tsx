import { Fragment, useCallback, useEffect, useState, type FormEvent } from "react";

type Request = <T>(path: string, init?: RequestInit) => Promise<T>;
type AgentProductId = "lecturer" | "curriculum" | "assessment" | "admissions" | "matching" | "essay" | "career" | "support" | "research" | "institutional";
const AGENT_PRODUCT_IDS: readonly AgentProductId[] = ["lecturer", "curriculum", "assessment", "admissions", "matching", "essay", "career", "support", "research", "institutional"];
type Stream = (path: string, signal: AbortSignal, onEvent: (id: string, data: unknown) => void) => Promise<void>;
type Conversation = {
  id: string;
  title: string;
  productId?: AgentProductId;
  status: "active" | "archived";
  messageCount: number;
  createdAt: string;
  updatedAt: string;
};
type Message = {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "tool";
  content: string;
  status: "received" | "processing" | "completed" | "failed" | "cancelled";
  createdAt: string;
  streamingContent?: string;
};
type MemoryCategory = "preference" | "profile" | "project" | "other";
type AgentMemory = { id: string; content: string; category: MemoryCategory; createdAt: string; expiresAt: string };
type AgentRuntimeStatus = { configured: boolean; circuit: { state: "closed" | "open" | "half-open"; consecutiveFailures: number; retryAfterMs: number } };
type UsageItem = {
  id: string;
  provider: string;
  model: string;
  round: number;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  createdAt: string;
};
type UsageSummary = {
  items: UsageItem[];
  limit: number;
  recordCount: number;
  totals: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    inputTokenRecords: number;
    outputTokenRecords: number;
    totalTokenRecords: number;
  };
};
type Approval = {
  id: string;
  conversationId: string;
  toolId: string;
  summary: string;
  requesterId: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
  createdAt: string;
  expiresAt: string;
  decidedAt?: string;
  decisionReason?: string;
};

function isConversation(value: unknown): value is Conversation {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.title === "string" &&
    (item.status === "active" || item.status === "archived") &&
    Number.isInteger(item.messageCount) && typeof item.createdAt === "string" &&
    typeof item.updatedAt === "string" &&
    (item.productId === undefined || AGENT_PRODUCT_IDS.includes(item.productId as AgentProductId));
}
function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.conversationId === "string" &&
    ["user", "assistant", "tool"].includes(String(item.role)) &&
    typeof item.content === "string" &&
    ["received", "processing", "completed", "failed", "cancelled"].includes(String(item.status)) &&
    typeof item.createdAt === "string" &&
    (item.streamingContent === undefined || typeof item.streamingContent === "string");
}
function isConversationList(value: unknown): value is Conversation[] {
  return Array.isArray(value) && value.every(isConversation);
}
function isMessageList(value: unknown): value is Message[] {
  return Array.isArray(value) && value.every(isMessage);
}
function isMemory(value: unknown): value is AgentMemory {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.content === "string" &&
    ["preference", "profile", "project", "other"].includes(String(item.category)) &&
    typeof item.createdAt === "string" && typeof item.expiresAt === "string";
}
function isMemoryState(value: unknown): value is { enabled: boolean; items: AgentMemory[] } {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.enabled === "boolean" && Array.isArray(item.items) && item.items.every(isMemory);
}
function isAgentRuntimeStatus(value: unknown): value is AgentRuntimeStatus {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  if (typeof item.configured !== "boolean" || !item.circuit || typeof item.circuit !== "object") return false;
  const circuit = item.circuit as Record<string, unknown>;
  return ["closed", "open", "half-open"].includes(String(circuit.state)) &&
    Number.isSafeInteger(circuit.consecutiveFailures) && Number(circuit.consecutiveFailures) >= 0 &&
    Number.isSafeInteger(circuit.retryAfterMs) && Number(circuit.retryAfterMs) >= 0;
}
function isUsageSummary(value: unknown): value is UsageSummary {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  const totals = item.totals as Record<string, unknown> | undefined;
  const validCount = (entry: unknown) => Number.isSafeInteger(entry) && Number(entry) >= 0;
  return Array.isArray(item.items) && item.items.every(entry => {
    if (!entry || typeof entry !== "object") return false;
    const row = entry as Record<string, unknown>;
    return typeof row.id === "string" && typeof row.provider === "string" &&
      typeof row.model === "string" && Number.isInteger(row.round) &&
      typeof row.createdAt === "string" &&
      (row.inputTokens === undefined || validCount(row.inputTokens)) &&
      (row.outputTokens === undefined || validCount(row.outputTokens)) &&
      (row.totalTokens === undefined || validCount(row.totalTokens));
  }) && validCount(item.limit) && validCount(item.recordCount) && !!totals &&
    validCount(totals.inputTokens) && validCount(totals.outputTokens) && validCount(totals.totalTokens) &&
    validCount(totals.inputTokenRecords) && validCount(totals.outputTokenRecords) && validCount(totals.totalTokenRecords);
}
function isApproval(value: unknown): value is Approval {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.conversationId === "string" &&
    typeof item.toolId === "string" && typeof item.summary === "string" &&
    typeof item.requesterId === "string" &&
    ["PENDING", "APPROVED", "REJECTED", "EXPIRED"].includes(String(item.status)) &&
    typeof item.createdAt === "string" && typeof item.expiresAt === "string";
}
function isApprovalList(value: unknown): value is Approval[] {
  return Array.isArray(value) && value.every(isApproval);
}

export default function ChatAgentWorkspace({ request, stream, product }: { request: Request; stream?: Stream; product?: { id: AgentProductId; title: string; subtitle: string; initialPrompt: string } }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [myApprovals, setMyApprovals] = useState<Approval[]>([]);
  const [myApprovalError, setMyApprovalError] = useState("");
  const [myApprovalLoading, setMyApprovalLoading] = useState(true);
  const [approvalAccessError, setApprovalAccessError] = useState("");
  const [approvalQueueLoading, setApprovalQueueLoading] = useState(true);
  const [approvalQueueStale, setApprovalQueueStale] = useState(false);
  const [approvalBusyId, setApprovalBusyId] = useState<string | null>(null);
  const [approvalNotice, setApprovalNotice] = useState("");
  const [memoryEnabled, setMemoryEnabled] = useState(false);
  const [memories, setMemories] = useState<AgentMemory[]>([]);
  const [memoryDraft, setMemoryDraft] = useState("");
  const [memoryCategory, setMemoryCategory] = useState<MemoryCategory>("other");
  const [memoryLoading, setMemoryLoading] = useState(true);
  const [usageSummary, setUsageSummary] = useState<UsageSummary | null>(null);
  const [usageLoading, setUsageLoading] = useState(true);
  const [usageError, setUsageError] = useState("");
  const [runtimeStatus, setRuntimeStatus] = useState<AgentRuntimeStatus | null>(null);
  const [runtimeStatusError, setRuntimeStatusError] = useState("");
  const [streamReady, setStreamReady] = useState(false);
  const [streamStartCursor, setStreamStartCursor] = useState<string | null>(null);

  const loadConversations = useCallback(async (preferredId?: string | null) => {
    const result: unknown = await request<unknown>("/agent/conversations?limit=50&productId=" + encodeURIComponent(product?.id ?? "general"));
    if (!isConversationList(result)) throw new Error("The conversation response failed integrity validation.");
    const scoped = result.filter(item => product ? item.productId === product.id : item.productId === undefined);
    setConversations(scoped);
    const nextId = preferredId && scoped.some(item => item.id === preferredId)
      ? preferredId
      : activeId && scoped.some(item => item.id === activeId) ? activeId : scoped[0]?.id ?? null;
    setActiveId(nextId);
    return nextId;
  }, [request, activeId, product?.id]);

  const loadMessages = useCallback(async (conversationId: string): Promise<Message[]> => {
    const result: unknown = await request<unknown>("/agent/conversations/" + encodeURIComponent(conversationId) + "/messages?limit=100");
    if (!isMessageList(result)) throw new Error("The message response failed integrity validation.");
    return result;
  }, [request, product?.id]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    void request<unknown>("/agent/conversations?limit=50").then(result => {
      if (!current) return;
      if (!isConversationList(result)) throw new Error("The conversation response failed integrity validation.");
      const scoped = result.filter(item => product ? item.productId === product.id : item.productId === undefined);
      setConversations(scoped);
      const first = scoped[0]?.id ?? null;
      setActiveId(first);
      // The active-conversation effect owns message loading. Keeping one
      // request path avoids duplicate fetches and stale initial responses.
      setMessages([]);
    }).catch(reason => {
      if (current) setError(reason instanceof Error ? reason.message : "Unable to load conversations.");
    }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [request]);

  useEffect(() => {
    let current = true;
    let latestRequest = 0;
    const refresh = () => {
      const requestId = ++latestRequest;
      void request<unknown>("/agent/status").then(result => {
        if (!current || requestId !== latestRequest) return;
        if (!isAgentRuntimeStatus(result)) throw new Error("Agent provider status failed integrity validation.");
        setRuntimeStatus(result);
        setRuntimeStatusError("");
      }).catch(reason => {
        if (current && requestId === latestRequest) {
          // A failed refresh must not leave an older healthy status looking current.
          setRuntimeStatus(null);
          setRuntimeStatusError(reason instanceof Error ? reason.message : "Unable to load agent provider status.");
        }
      });
    };
    refresh();
    const timer = window.setInterval(refresh, 15000);
    return () => { current = false; window.clearInterval(timer); };
  }, [request]);

  const loadMyUsage = useCallback(async () => {
    setUsageLoading(true);
    try {
      const result: unknown = await request<unknown>("/agent/usage/mine?limit=50");
      if (!isUsageSummary(result)) throw new Error("Your usage response failed integrity validation.");
      setUsageSummary(result);
      setUsageError("");
    } finally {
      setUsageLoading(false);
    }
  }, [request]);

  useEffect(() => {
    let current = true;
    const refresh = () => void loadMyUsage().catch(reason => {
      if (current) setUsageError(reason instanceof Error ? reason.message : "Unable to load usage.");
    });
    refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => { current = false; window.clearInterval(timer); };
  }, [loadMyUsage]);

  const loadMyApprovals = useCallback(async () => {
    try {
      const result: unknown = await request<unknown>("/agent/approvals/mine?limit=50");
      if (!isApprovalList(result)) throw new Error("Your approval status response failed integrity validation.");
      setMyApprovals(result);
      setMyApprovalError("");
      setMyApprovalLoading(false);
    } catch (reason) {
      // Preserve the last successfully loaded result; a network or authorization failure is not an empty queue.
      setMyApprovalError(reason instanceof Error ? reason.message : "Unable to refresh your approval requests.");
      setMyApprovalLoading(false);
    }
  }, [request]);

  useEffect(() => {
    void loadMyApprovals();
    const timer = window.setInterval(() => { void loadMyApprovals(); }, 10000);
    return () => window.clearInterval(timer);
  }, [loadMyApprovals]);

  useEffect(() => {
    let current = true;
    setApprovalQueueLoading(true);
    void request<unknown>("/agent/approvals?limit=50").then(result => {
      if (!current) return;
      if (!isApprovalList(result)) throw new Error("The approval queue response failed integrity validation.");
      setApprovals(result);
      setApprovalAccessError("");
      setApprovalQueueStale(false);
    }).catch(reason => {
      if (current) {
        // Keep the last verified queue visible; a network failure is not an empty queue.
        setApprovalQueueStale(true);
        setApprovalAccessError(reason instanceof Error ? reason.message : "Approval review is unavailable for this account or institution.");
      }
    }).finally(() => { if (current) setApprovalQueueLoading(false); });
    return () => { current = false; };
  }, [request]);

  useEffect(() => {
    let current = true;
    setMemoryLoading(true);
    void request<unknown>("/agent/memory").then(result => {
      if (!isMemoryState(result)) throw new Error("The saved-memory response failed integrity validation.");
      if (current) { setMemoryEnabled(result.enabled); setMemories(result.items); }
    }).catch(reason => {
      if (current) setError(reason instanceof Error ? reason.message : "Unable to load saved memory.");
    }).finally(() => { if (current) setMemoryLoading(false); });
    return () => { current = false; };
  }, [request]);

  useEffect(() => {
    let current = true;
    setStreamReady(false);
    setStreamStartCursor(null);
    if (!activeId) { setMessages([]); return () => { current = false; }; }
    // Load the current bounded history first, then replay only newer persisted messages.
    setMessages([]);
    void loadMessages(activeId).then(result => {
      if (current) {
        setMessages(result);
        const last = result[result.length - 1];
        setStreamStartCursor(last ? last.createdAt + "|" + last.id : null);
        setStreamReady(true);
      }
    }).catch(reason => {
      if (current) setError(reason instanceof Error ? reason.message : "Unable to load messages.");
    });
    return () => { current = false; };
  }, [activeId, loadMessages]);

  useEffect(() => {
    if (!activeId || !stream || !streamReady) return;
    const controller = new AbortController();
    let current = true;
    let cursor = streamStartCursor;
    const consume = async () => {
      while (current && !controller.signal.aborted) {
        const path = "/agent/conversations/" + encodeURIComponent(activeId) + "/events" +
          (cursor ? "?after=" + encodeURIComponent(cursor) : "");
        try {
          await stream(path, controller.signal, (eventId, data) => {
            if (!current || !eventId || !isMessage(data) || data.conversationId !== activeId) return;
            cursor = eventId;
            setMessages(existing => {
              const index = existing.findIndex(item => item.id === data.id);
              if (index >= 0) return existing.map(item => item.id === data.id ? data : item);
              return [...existing, data].sort((left, right) =>
                left.createdAt.localeCompare(right.createdAt) || left.id.localeCompare(right.id)
              );
            });
          });
        } catch (reason) {
          if (!current || controller.signal.aborted || (reason instanceof Error && reason.message === "AUTH")) return;
        }
        if (current && !controller.signal.aborted) {
          await new Promise(resolve => window.setTimeout(resolve, 1000));
        }
      }
    };
    void consume();
    return () => { current = false; controller.abort(); };
  }, [activeId, stream, streamReady, streamStartCursor]);

  useEffect(() => {
    if (!activeId || !messages.some(item => item.role === "user" && (item.status === "received" || item.status === "processing"))) return;
    let current = true;
    const timer = window.setInterval(() => {
      void loadMessages(activeId).then(result => {
        if (current) setMessages(result);
      }).catch(reason => {
        if (current) setError(reason instanceof Error ? reason.message : "Unable to refresh agent messages.");
      });
    }, 750);
    return () => { current = false; window.clearInterval(timer); };
  }, [activeId, messages, loadMessages]);

  async function createConversation(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true); setError(""); setNotice("");
    try {
      const result: unknown = await request<unknown>("/agent/conversations", {
        method: "POST",
        body: JSON.stringify({ title: title.trim() || (product ? product.title + " workspace" : undefined), ...(product ? { productId: product.id } : {}) })
      });
      if (!isConversation(result)) throw new Error("The server returned an invalid conversation.");
      setTitle("");
      if (product) setDraft(product.initialPrompt);
      await loadConversations(result.id);
      setMessages([]);
      setNotice("Conversation created and saved in this institution.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create the conversation.");
    } finally { setSending(false); }
  }

  async function updateMemoryPreference(enabled: boolean) {
    setError(""); setNotice("");
    try {
      const result: unknown = await request<unknown>("/agent/memory/preference", {
        method: "PUT",
        body: JSON.stringify({ enabled })
      });
      if (!isMemoryState(result)) throw new Error("The saved-memory preference response is invalid.");
      setMemoryEnabled(result.enabled);
      setMemories(result.items);
      setNotice(result.enabled
        ? "Saved memory is enabled. Only entries you explicitly save are used as context."
        : "Saved memory is disabled and all saved entries have been deleted.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update saved-memory consent.");
    }
  }

  async function saveMemory(event: FormEvent) {
    event.preventDefault();
    if (!memoryEnabled || !memoryDraft.trim()) return;
    setError(""); setNotice("");
    try {
      const result: unknown = await request<unknown>("/agent/memory", {
        method: "POST",
        body: JSON.stringify({ content: memoryDraft.trim(), category: memoryCategory })
      });
      if (!isMemory(result)) throw new Error("The server returned an invalid memory entry.");
      setMemories(current => [result, ...current]);
      setMemoryDraft("");
      setNotice("Saved memory entry. It will be included only while memory remains enabled.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to save this memory.");
    }
  }

  async function deleteMemory(memoryId: string) {
    setError(""); setNotice("");
    try {
      const result: unknown = await request<unknown>("/agent/memory/" + encodeURIComponent(memoryId), { method: "DELETE" });
      if (!result || typeof result !== "object" || (result as Record<string, unknown>).deleted !== true ||
          (result as Record<string, unknown>).id !== memoryId) {
        throw new Error("The server returned an invalid memory deletion result.");
      }
      setMemories(current => current.filter(item => item.id !== memoryId));
      setNotice("Saved memory entry deleted.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to delete this memory.");
    }
  }

  async function cancelMessage(message: Message) {
    if (message.role !== "user" || (message.status !== "received" && message.status !== "processing")) return;
    setError(""); setNotice("");
    try {
      const result: unknown = await request<unknown>(
        "/agent/conversations/" + encodeURIComponent(message.conversationId) +
        "/messages/" + encodeURIComponent(message.id) + "/cancel",
        { method: "POST" }
      );
      if (!isMessage(result)) throw new Error("The server returned an invalid cancellation result.");
      setMessages(current => current.map(item => item.id === result.id ? result : item));
      setNotice(result.status === "cancelled"
        ? "Execution cancelled. No further tool calls or response will be committed."
        : "This message had already reached a terminal state and could not be cancelled.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to cancel this execution.");
    }
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!activeId || !draft.trim() || sending) return;
    const content = draft.trim();
    setSending(true); setError(""); setNotice("");
    try {
      const result: unknown = await request<unknown>("/agent/conversations/" + encodeURIComponent(activeId) + "/messages", {
        method: "POST",
        body: JSON.stringify({ content })
      });
      if (!isMessage(result)) throw new Error("The server returned an invalid message.");
      setMessages(current => [...current, result]);
      setDraft("");
      await loadConversations(activeId);
      setNotice(result.status === "completed"
        ? "Your message has been processed by the configured ULMS AI provider."
        : result.status === "failed"
          ? "Your message was saved, but agent processing failed. Review the message status and retry when the provider is available."
          : result.status === "cancelled"
            ? "Your message was saved but execution was cancelled."
            : "Your message is saved. Waiting for the configured agent worker to process it.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to send the message.");
    } finally { setSending(false); }
  }


  async function decideApproval(approval: Approval, decision: "APPROVED" | "REJECTED") {
    const confirmation = decision === "APPROVED"
      ? "Approve this proposed action? Approval authorizes a registered worker to consume it once; this decision does not itself execute the action."
      : "Reject this proposed action?";
    if (!window.confirm(confirmation)) return;
    setApprovalBusyId(approval.id);
    setApprovalNotice("");
    setApprovalAccessError("");
    try {
      await request<unknown>("/agent/approvals/" + encodeURIComponent(approval.id) + "/decision", {
        method: "POST",
        body: JSON.stringify({ decision })
      });
      setApprovals(current => current.filter(item => item.id !== approval.id));
      await loadMyApprovals();
      setApprovalNotice("Approval " + (decision === "APPROVED" ? "approved" : "rejected") + " and recorded in the institutional audit trail.");
    } catch (reason) {
      setApprovalAccessError(reason instanceof Error ? reason.message : "Unable to record the approval decision.");
    } finally {
      setApprovalBusyId(null);
    }
  }

  const activeConversation = conversations.find(item => item.id === activeId);
  return <section className="agent-workspace" aria-label={product ? product.title : "Autonomous Chat Agent"}>
    <div className="agent-toolbar">
      <div><p className="eyebrow">ULMS AI ECOSYSTEM</p><h2>{product?.title ?? "Chat Agent"}</h2><p>{product?.subtitle ?? "Tenant-isolated conversations with an auditable execution foundation."}</p></div>
      <form className="agent-new-conversation" onSubmit={createConversation}>
        <label className="sr-only" htmlFor="agent-conversation-title">Conversation title</label>
        <input id="agent-conversation-title" value={title} maxLength={120} onChange={event => setTitle(event.target.value)} placeholder="Optional conversation title"/>
        <button className="btn primary" type="submit" disabled={sending}>{sending ? "Working…" : "＋ New chat"}</button>
      </form>
    </div>
    <div className="agent-layout">
    <section className="agent-memory-panel" aria-label="Saved agent memory">
      <div className="agent-memory-heading">
        <div><h3>Saved memory</h3><p>Memory is off by default. Only entries you explicitly save are reused, within this institution and your account.</p></div>
        <label><input type="checkbox" checked={memoryEnabled} disabled={memoryLoading} onChange={event => void updateMemoryPreference(event.target.checked)}/> Enable saved memory</label>
      </div>
      {memoryEnabled && <>
        <form className="agent-memory-form" onSubmit={saveMemory}>
          <label className="sr-only" htmlFor="agent-memory-input">Memory entry</label>
          <input id="agent-memory-input" value={memoryDraft} maxLength={2000} onChange={event => setMemoryDraft(event.target.value)} placeholder="Save a preference or useful project context…"/>
          <label className="sr-only" htmlFor="agent-memory-category">Memory category</label>
          <select id="agent-memory-category" value={memoryCategory} onChange={event => setMemoryCategory(event.target.value as MemoryCategory)}>
            <option value="preference">Preference</option><option value="profile">Profile</option><option value="project">Project</option><option value="other">Other</option>
          </select>
          <button className="btn secondary" type="submit" disabled={!memoryDraft.trim()}>Save memory</button>
        </form>
        <ul className="agent-memory-list">
          {memories.map(item => <li key={item.id}><span><b>{item.category}</b> · {item.content}<small>Expires {new Date(item.expiresAt).toLocaleDateString()}</small></span><button type="button" className="btn secondary" onClick={() => void deleteMemory(item.id)}>Delete</button></li>)}
          {memories.length === 0 && <li className="muted">No saved memory entries.</li>}
        </ul>
        <p className="muted">Entries expire automatically after one year. Turning memory off deletes all entries immediately.</p>
      </>}
    </section>

      <aside className="agent-conversation-list" aria-label="Conversation history">
        <h3>Conversations</h3>
        {loading ? <p className="loading" role="status">Loading conversations…</p> : conversations.length === 0
          ? <p className="muted">No conversations yet. Start a new chat.</p>
          : conversations.map(item => <button type="button" key={item.id} className={"agent-conversation-item " + (activeId === item.id ? "active" : "")} onClick={() => { setActiveId(item.id); setError(""); setNotice(""); }}>
              <b>{item.title}</b><small>{item.messageCount} messages · {new Date(item.updatedAt).toLocaleString()}</small>
            </button>)}
      </aside>
      <div className="agent-chat-panel">
        {activeConversation ? <>
          <div className="agent-chat-heading"><div><h3>{activeConversation.title}</h3><p>Private to your authenticated account and selected institution</p></div><span className="pill green">Tenant scoped</span></div>
          <div className="agent-message-list" aria-live="polite" aria-relevant="additions text">
            {messages.length === 0 ? <div className="agent-empty"><span aria-hidden="true">✧</span><h3>Start a conversation</h3><p>Ask a question or describe a task. Your message will be stored securely.</p></div>
              : messages.map(item => <Fragment key={item.id}>
                  <article className={"agent-message " + item.role}>
                    <div className="agent-message-meta"><b>{item.role === "user" ? "You" : item.role === "assistant" ? "ULMS Agent" : "Tool"}</b><small>{new Date(item.createdAt).toLocaleString()}</small></div>
                    <p>{item.content}</p>
                    <div className="agent-message-actions">
                      <small className="agent-message-status">{item.status}</small>
                      {item.role === "user" && (item.status === "received" || item.status === "processing") &&
                        <button type="button" className="btn secondary" onClick={() => void cancelMessage(item)}>Cancel execution</button>}
                    </div>
                  </article>
                  {item.streamingContent && <article className="agent-message assistant agent-streaming" aria-live="polite">
                    <div className="agent-message-meta"><b>ULMS Agent</b><small>Live response</small></div>
                    <p>{item.streamingContent}</p>
                    <div className="agent-message-actions"><small className="agent-message-status">streaming</small></div>
                  </article>}
                </Fragment>)}
          </div>
          <form className="agent-composer" onSubmit={sendMessage}>
            <label className="sr-only" htmlFor="agent-message-input">Your message</label>
            <textarea id="agent-message-input" value={draft} maxLength={16000} rows={3} onChange={event => setDraft(event.target.value)} placeholder="Message the ULMS Chat Agent…" disabled={sending}/>
            <div className="agent-composer-footer"><small id="agent-message-count" aria-live="polite">{draft.length.toLocaleString()} / 16,000 characters</small><button className="btn primary" type="submit" disabled={sending || !draft.trim()}>{sending ? "Sending…" : "Send message"}</button></div>
          </form>
        </> : <div className="agent-empty"><span aria-hidden="true">✧</span><h3>Your Chat Agent workspace</h3><p>Create a conversation to begin.</p></div>}
      </div>
    </div>
    <section className="agent-approval-review" aria-labelledby="agent-usage-heading">
      <div className="agent-approval-heading"><div><h3 id="agent-usage-heading">My model usage</h3><p>Provider-reported token counts for your latest {usageSummary?.limit ?? 50} model rounds. Monetary cost is not estimated.</p></div></div>
      {usageLoading && !usageSummary ? <p className="muted">Loading usage…</p>
        : usageSummary?.recordCount === 0 ? <p className="muted">No provider-reported usage is available yet.</p>
        : usageSummary && <>
          <div className="agent-usage-grid">
            <article className="agent-approval-card"><b>Input tokens</b><strong>{usageSummary.totals.inputTokens.toLocaleString()}</strong><small>Reported in {usageSummary.totals.inputTokenRecords} rounds</small></article>
            <article className="agent-approval-card"><b>Output tokens</b><strong>{usageSummary.totals.outputTokens.toLocaleString()}</strong><small>Reported in {usageSummary.totals.outputTokenRecords} rounds</small></article>
            <article className="agent-approval-card"><b>Total tokens</b><strong>{usageSummary.totals.totalTokens.toLocaleString()}</strong><small>Reported in {usageSummary.totals.totalTokenRecords} rounds</small></article>
          </div>
          <div className="agent-approval-list">{usageSummary.items.slice(0, 5).map(item => <article className="agent-approval-card" key={item.id}>
            <div><b>{item.model}</b><small>{item.provider} · round {item.round + 1} · {new Date(item.createdAt).toLocaleString()}</small>
              <small>Input: {item.inputTokens === undefined ? "not reported" : item.inputTokens.toLocaleString()} · Output: {item.outputTokens === undefined ? "not reported" : item.outputTokens.toLocaleString()} · Total: {item.totalTokens === undefined ? "not reported" : item.totalTokens.toLocaleString()}</small>
            </div>
          </article>)}</div>
        </>}
      {usageError && <p className="muted" role="status">{usageError}</p>}
    </section>
    <div className="agent-runtime-notice"><b>{messages.some(item => item.role === "assistant") ? "Runtime status: assistant response received." : "Runtime status: conversation storage active · agent execution depends on provider and worker configuration."}</b><p>Provider configuration: {runtimeStatus ? !runtimeStatus.configured ? "not configured" : runtimeStatus.circuit.state === "open" ? "configured · circuit open · retry in " + Math.ceil(runtimeStatus.circuit.retryAfterMs / 1000) + "s" : runtimeStatus.circuit.state === "half-open" ? "configured · circuit recovering · one recovery probe may proceed" : "configured · circuit closed (provider reachability not verified)" : "checking"}{runtimeStatus?.configured && runtimeStatus.circuit.consecutiveFailures > 0 ? " · " + runtimeStatus.circuit.consecutiveFailures + " consecutive failures" : ""}.</p><p>Configuration status does not verify provider reachability, model-request success or worker health.</p>{runtimeStatusError && <small>{runtimeStatusError}</small>}<p>Cancellation is cooperative: the worker checks before each model round, tool call and final commit. Provider token deltas are checkpointed and displayed while the worker is active; reconnect restores the latest saved partial response. Authenticated persisted-message replay is available; full multi-message plan orchestration remains a subsequent delivery gate. Persistent memory is opt-in, and sensitive writes remain disabled until approval consumption is connected to registered write adapters. The interface does not simulate an AI response.</p></div>
    <section className="agent-approval-review" aria-labelledby="agent-my-approval-heading">
      <div className="agent-approval-heading"><div><h3 id="agent-my-approval-heading">My action requests</h3><p>Request status refreshes automatically. Approval authorizes a future registered worker action; it does not confirm execution.</p></div></div>
      {myApprovalLoading
        ? <p className="muted" role="status">Loading your approval requests…</p>
        : myApprovalError && <p className="muted" role="status">{myApprovalError}{myApprovals.length > 0 ? " Previously loaded results are retained." : ""}</p>}
      {!myApprovalLoading && myApprovals.length === 0 && !myApprovalError
        ? <p className="muted">You have no recent approval requests.</p>
        : !myApprovalLoading && myApprovals.length > 0 && <div className="agent-approval-list">{myApprovals.map(item => <article className="agent-approval-card" key={item.id}>
            <div><b>{item.summary}</b><small>{item.toolId} · Requested {new Date(item.createdAt).toLocaleString()}</small><small>Status: <strong>{item.status}</strong>{item.decidedAt ? " · Decided " + new Date(item.decidedAt).toLocaleString() : ""}</small>{item.decisionReason && <small>Reviewer note: {item.decisionReason}</small>}</div>
          </article>)}</div>}
    </section>
    <section className="agent-approval-review" aria-labelledby="agent-approval-heading">
      <div className="agent-approval-heading"><div><h3 id="agent-approval-heading">Pending action approvals</h3><p>Independent review is required before approved actions can be consumed by a worker.</p></div><span className="pill">MFA required</span></div>
      {approvalQueueLoading
        ? <p className="muted" role="status">Loading pending approvals…</p>
        : <>
          {approvalAccessError && <p className="muted" role="status">{approvalAccessError}{approvalQueueStale && approvals.length > 0 ? " Previously loaded results are retained; refresh before taking action." : ""}</p>}
          {approvals.length === 0
            ? !approvalAccessError && <p className="muted">No pending approvals are assigned to your current review permissions.</p>
            : <div className="agent-approval-list">{approvals.map(approval => <article className="agent-approval-card" key={approval.id}>
              <div><b>{approval.summary}</b><small>{approval.toolId} · Requested by {approval.requesterId}</small><small>Requested {new Date(approval.createdAt).toLocaleString()}</small><small>Expires {new Date(approval.expiresAt).toLocaleString()}</small></div>
              <div className="agent-approval-actions">
                <button type="button" className="btn primary" disabled={approvalBusyId !== null || approvalQueueStale} onClick={() => void decideApproval(approval, "APPROVED")}>{approvalBusyId === approval.id ? "Saving…" : "Approve"}</button>
                <button type="button" className="btn" disabled={approvalBusyId !== null || approvalQueueStale} onClick={() => void decideApproval(approval, "REJECTED")}>Reject</button>
              </div>
            </article>)}</div>}
        </>}
      {approvalNotice && <p className="success-note" role="status">{approvalNotice}</p>}
    </section>
    {notice && <p className="success-note" role="status">{notice}</p>}
    {error && <p className="alert" role="alert">{error}</p>}
  </section>;
}
