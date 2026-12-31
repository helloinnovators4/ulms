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

const PROCESS_CONFIGURATION_KEYS = [
  "ULMS_AGENT_ENABLED", "ULMS_AGENT_PROVIDER", "ULMS_AGENT_BASE_URL",
  "ULMS_AGENT_API_KEY", "ULMS_AGENT_MODEL", "ULMS_AGENT_TIMEOUT_MS",
  "ULMS_AGENT_MAX_OUTPUT_TOKENS"
] as const;

function boundedPositiveInteger(value: unknown): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000_000
    ? value : undefined;
}

function requiredSetting(value: string | undefined, label: string, maximum: number): string {
  const normalized = value?.trim();
  if (!normalized || normalized.length > maximum || normalized.split("").some(character => { const code = character.charCodeAt(0); return code < 32 || code === 127; })) {
    throw new ServiceUnavailableException(`The ULMS AI process configuration requires a valid ${label}.`);
  }
  return normalized;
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
    const processConfigurationPresent = PROCESS_CONFIGURATION_KEYS.some(key => process.env[key] !== undefined);
    let apiKey: string;
    let model: string;
    let base: string;
    let timeoutMs = 30_000;
    let maxOutputTokens = 2_048;
    let processManaged = false;

    if (processConfigurationPresent) {
      processManaged = true;
      const enabled = process.env.ULMS_AGENT_ENABLED;
      if (enabled === "false") {
        throw new ServiceUnavailableException("ULMS AI execution is explicitly disabled by ULMS_AGENT_ENABLED.");
      }
      if (enabled !== "true") {
        throw new ServiceUnavailableException("ULMS_AGENT_ENABLED must be explicitly true or false when ULMS_AGENT_* settings are supplied.");
      }
      const provider = requiredSetting(process.env.ULMS_AGENT_PROVIDER, "provider", 64);
      if (provider !== "openai-compatible") {
        throw new ServiceUnavailableException("ULMS_AGENT_PROVIDER must be openai-compatible.");
      }
      apiKey = requiredSetting(process.env.ULMS_AGENT_API_KEY, "provider API key", 8192);
      model = requiredSetting(process.env.ULMS_AGENT_MODEL, "model identifier", 128);
      base = requiredSetting(process.env.ULMS_AGENT_BASE_URL, "HTTPS base URL", 2048).replace(new RegExp("/+$"), "");
      timeoutMs = Number(process.env.ULMS_AGENT_TIMEOUT_MS ?? 30_000);
      maxOutputTokens = Number(process.env.ULMS_AGENT_MAX_OUTPUT_TOKENS ?? 2_048);
      if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1_000 || timeoutMs > 120_000) {
        throw new ServiceUnavailableException("ULMS_AGENT_TIMEOUT_MS must be an integer between 1000 and 120000.");
      }
      if (!Number.isSafeInteger(maxOutputTokens) || maxOutputTokens < 1 || maxOutputTokens > 8192) {
        throw new ServiceUnavailableException("ULMS_AGENT_MAX_OUTPUT_TOKENS must be an integer between 1 and 8192.");
      }
    } else {
      // Transitional compatibility only: legacy ULMS_AI_* values are ignored
      // whenever any supported ULMS_AGENT_* process setting is supplied.
      apiKey = process.env.ULMS_AI_API_KEY?.trim() ?? "";
      model = process.env.ULMS_AI_MODEL?.trim() ?? "";
      base = (process.env.ULMS_AI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(new RegExp("/+$"), "");
      if (!apiKey || !model || apiKey.length > 4096 || model.length > 256) {
        throw new ServiceUnavailableException("The ULMS AI provider is not configured.");
      }
    }

    let url: URL;
    try { url = new URL(base); }
    catch { throw new ServiceUnavailableException("The ULMS AI provider URL is invalid."); }
    const localHttp = !processManaged && process.env.NODE_ENV !== "production" && url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    if ((url.protocol !== "https:" && !localHttp) || url.username || url.password || url.search || url.hash ||
        url.hostname.length > 253) {
      throw new ServiceUnavailableException("The ULMS AI provider URL must use HTTPS and cannot contain credentials or query parameters.");
    }
    return { apiKey, model, endpoint: base + "/chat/completions", timeoutMs, maxOutputTokens };
  }

  async complete(messages: readonly AgentProviderMessage[], signal?: AbortSignal): Promise<AgentProviderResult> {
    const config = this.configuration();
    let response: Response;
    try {
      response = await fetch(config.endpoint, {
        method: "POST",
        headers: { authorization: "Bearer " + config.apiKey, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ model: config.model, messages, temperature: 0.2, max_tokens: config.maxOutputTokens }),
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(config.timeoutMs)]) : AbortSignal.timeout(config.timeoutMs),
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
