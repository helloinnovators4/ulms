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

@Injectable()
export class AgentProviderGateway {
  status() {
    let configured = false;
    try { this.configuration(); configured = true; } catch { configured = false; }
    // Configuration presence is not a provider health check. This gateway
    // does not maintain a circuit breaker, so it must not report one.
    return { configured };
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
    let response: Response;
    try {
      response = await fetch(config.endpoint, {
        method: "POST",
        headers: { authorization: "Bearer " + config.apiKey, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ model: config.model, messages, temperature: 0.2 }),
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30_000)]) : AbortSignal.timeout(30_000),
      });
    } catch {
      throw new ServiceUnavailableException("The configured ULMS AI provider could not be reached.");
    }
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
    return { content: content.trim(), provider: "openai-compatible", model: config.model, ...(usage ? { usage } : {}) };
  }
}
