import { BadGatewayException, Injectable, ServiceUnavailableException } from "@nestjs/common";

export interface AgentProviderMessage {
  role: "system" | "user" | "assistant";
  content: string;
}
export interface AgentProviderResult {
  content: string;
  provider: "openai-compatible";
  model: string;
  usage?: { inputTokens?: number; outputTokens?: number; totalTokens?: number };
}

function boundedPositiveInteger(value: unknown): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000_000
    ? value : undefined;
}
function boundedEnvironmentInteger(name: string, fallback: number, minimum: number, maximum: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return fallback;
  if (!/^\d+$/.test(raw)) return fallback;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum ? value : fallback;
}

@Injectable()
export class AgentProviderGateway {
  private consecutiveFailures = 0;
  private openedAt = 0;
  private probeInFlight = false;

  private get failureThreshold() {
    return boundedEnvironmentInteger("ULMS_AI_CIRCUIT_FAILURE_THRESHOLD", 3, 1, 10);
  }
  private get resetTimeoutMs() {
    return boundedEnvironmentInteger("ULMS_AI_CIRCUIT_RESET_TIMEOUT_MS", 30_000, 1_000, 300_000);
  }

  status() {
    let configured = false;
    try { this.configuration(); configured = true; } catch { configured = false; }
    const now = Date.now();
    const open = this.openedAt > 0;
    const cooled = open && now - this.openedAt >= this.resetTimeoutMs;
    const state = !open ? "closed" : cooled ? "half-open" : "open";
    const retryAfterMs = open && !cooled ? Math.max(0, this.resetTimeoutMs - (now - this.openedAt)) : 0;
    return { configured, circuit: { state, consecutiveFailures: this.consecutiveFailures, retryAfterMs } };
  }

  private beginRequest() {
    if (this.openedAt === 0) return;
    const remaining = this.resetTimeoutMs - (Date.now() - this.openedAt);
    if (remaining > 0) {
      throw new ServiceUnavailableException("The ULMS AI provider circuit is open; retry after the cooldown.");
    }
    if (this.probeInFlight) {
      throw new ServiceUnavailableException("The ULMS AI provider recovery probe is already in progress.");
    }
    this.probeInFlight = true;
  }

  private recordSuccess() {
    this.consecutiveFailures = 0;
    this.openedAt = 0;
    this.probeInFlight = false;
  }

  private recordFailure() {
    this.probeInFlight = false;
    this.consecutiveFailures += 1;
    if (this.consecutiveFailures >= this.failureThreshold) this.openedAt = Date.now();
  }

  private recordNeutralAbort() {
    if (this.probeInFlight) this.openedAt = Date.now();
    this.probeInFlight = false;
  }

  private configuration() {
    const apiKey = process.env.ULMS_AI_API_KEY?.trim();
    const model = process.env.ULMS_AI_MODEL?.trim();
    const base = (process.env.ULMS_AI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "");
    if (!apiKey || !model || apiKey.length > 4096 || model.length > 256) {
      throw new ServiceUnavailableException("The ULMS AI provider is not configured.");
    }
    let url: URL;
    try { url = new URL(base); } catch { throw new ServiceUnavailableException("The ULMS AI provider URL is invalid."); }
    const localHttp = process.env.NODE_ENV !== "production" && url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    if ((url.protocol !== "https:" && !localHttp) || url.username || url.password || url.search || url.hash ||
        url.hostname.length > 253) {
      throw new ServiceUnavailableException("The ULMS AI provider URL must use HTTPS and cannot contain credentials or query parameters.");
    }
    return { apiKey, model, endpoint: base + "/chat/completions" };
  }

  async complete(messages: readonly AgentProviderMessage[], signal?: AbortSignal): Promise<AgentProviderResult> {
    const config = this.configuration();
    this.beginRequest();
    try {
      const response = await fetch(config.endpoint, {
        method: "POST",
        headers: { authorization: "Bearer " + config.apiKey, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ model: config.model, messages, temperature: 0.2 }),
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30_000)]) : AbortSignal.timeout(30_000),
      });
      if (!response.ok) throw new BadGatewayException("The configured ULMS AI provider rejected the request.");
      const declaredLength = Number(response.headers.get("content-length") ?? 0);
      if (Number.isFinite(declaredLength) && declaredLength > 1_048_576) {
        throw new BadGatewayException("The ULMS AI provider response exceeded the size limit.");
      }
      let raw: string;
      try { raw = await response.text(); } catch { throw new BadGatewayException("The ULMS AI provider response could not be read."); }
      if (raw.length > 1_048_576) throw new BadGatewayException("The ULMS AI provider response exceeded the size limit.");
      let payload: unknown;
      try { payload = JSON.parse(raw); } catch { throw new BadGatewayException("The ULMS AI provider returned invalid JSON."); }
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new BadGatewayException("The ULMS AI provider returned an invalid response.");
      }
      const record = payload as Record<string, unknown>;
      const choices = record.choices;
      const first = Array.isArray(choices) ? choices[0] : undefined;
      const message = first && typeof first === "object" ? (first as Record<string, unknown>).message : undefined;
      const content = message && typeof message === "object" ? (message as Record<string, unknown>).content : undefined;
      if (typeof content !== "string" || !content.trim() || content.length > 16_000) {
        throw new BadGatewayException("The ULMS AI provider did not return a valid assistant response.");
      }
      const rawUsage = record.usage && typeof record.usage === "object" ? record.usage as Record<string, unknown> : {};
      const inputTokens = boundedPositiveInteger(rawUsage.prompt_tokens);
      const outputTokens = boundedPositiveInteger(rawUsage.completion_tokens);
      const totalTokens = boundedPositiveInteger(rawUsage.total_tokens);
      const usage = inputTokens === undefined && outputTokens === undefined && totalTokens === undefined
        ? undefined
        : { ...(inputTokens === undefined ? {} : { inputTokens }), ...(outputTokens === undefined ? {} : { outputTokens }), ...(totalTokens === undefined ? {} : { totalTokens }) };
      this.recordSuccess();
      return { content: content.trim(), provider: "openai-compatible", model: config.model, ...(usage ? { usage } : {}) };
    } catch (error) {
      if (signal?.aborted || (error instanceof Error && error.name === "AbortError")) {
        this.recordNeutralAbort();
        throw new ServiceUnavailableException("The ULMS AI provider request was cancelled.");
      }
      this.recordFailure();
      if (error instanceof BadGatewayException || error instanceof ServiceUnavailableException) throw error;
      throw new ServiceUnavailableException("The configured ULMS AI provider could not be reached.");
    }
  }
}
