import { AgentProviderGateway } from "./agent-provider.gateway";

describe("AgentProviderGateway", () => {
  const processKeys = [
    "ULMS_AGENT_ENABLED", "ULMS_AGENT_PROVIDER", "ULMS_AGENT_BASE_URL",
    "ULMS_AGENT_API_KEY", "ULMS_AGENT_MODEL", "ULMS_AGENT_TIMEOUT_MS",
    "ULMS_AGENT_MAX_OUTPUT_TOKENS"
  ] as const;
  const original = {
    key: process.env.ULMS_AI_API_KEY,
    model: process.env.ULMS_AI_MODEL,
    base: process.env.ULMS_AI_BASE_URL,
    circuitThreshold: process.env.ULMS_AGENT_CIRCUIT_FAILURE_THRESHOLD,
    circuitReset: process.env.ULMS_AGENT_CIRCUIT_RESET_TIMEOUT_MS,
    process: Object.fromEntries(processKeys.map(key => [key, process.env[key]])) as Record<string, string | undefined>,
    nodeEnv: process.env.NODE_ENV,
    fetch: global.fetch,
  };
  beforeEach(() => {
    for (const key of processKeys) delete process.env[key];
    delete process.env.ULMS_AGENT_CIRCUIT_FAILURE_THRESHOLD;
    delete process.env.ULMS_AGENT_CIRCUIT_RESET_TIMEOUT_MS;
  });
  afterEach(() => {
    if (original.key === undefined) delete process.env.ULMS_AI_API_KEY; else process.env.ULMS_AI_API_KEY = original.key;
    if (original.model === undefined) delete process.env.ULMS_AI_MODEL; else process.env.ULMS_AI_MODEL = original.model;
    if (original.base === undefined) delete process.env.ULMS_AI_BASE_URL; else process.env.ULMS_AI_BASE_URL = original.base;
    if (original.circuitThreshold === undefined) delete process.env.ULMS_AGENT_CIRCUIT_FAILURE_THRESHOLD; else process.env.ULMS_AGENT_CIRCUIT_FAILURE_THRESHOLD = original.circuitThreshold;
    if (original.circuitReset === undefined) delete process.env.ULMS_AGENT_CIRCUIT_RESET_TIMEOUT_MS; else process.env.ULMS_AGENT_CIRCUIT_RESET_TIMEOUT_MS = original.circuitReset;
    for (const key of processKeys) {
      const value = original.process[key];
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
    if (original.nodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = original.nodeEnv;
    global.fetch = original.fetch;
    jest.restoreAllMocks();
  });

  function configureAgentProcess(overrides: Record<string, string> = {}) {
    for (const key of processKeys) delete process.env[key];
    Object.assign(process.env, {
      ULMS_AGENT_ENABLED: "true",
      ULMS_AGENT_PROVIDER: "openai-compatible",
      ULMS_AGENT_BASE_URL: "https://agent-provider.example/v1",
      ULMS_AGENT_API_KEY: "agent-secret",
      ULMS_AGENT_MODEL: "agent-model",
      ...overrides,
    });
  }

  it("reports provider readiness without exposing credentials", () => {
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    const status = new AgentProviderGateway().status();
    expect(status.configured).toBe(true);
    expect(JSON.stringify(status)).not.toContain("test-secret");
  });

  it("sends a bounded OpenAI-compatible request and returns provider-reported usage", async () => {
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    process.env.ULMS_AI_BASE_URL = "https://provider.example/v1";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true, headers: { get: () => "128" },
      text: async () => JSON.stringify({ choices: [{ message: { content: "A careful response." } }], usage: { prompt_tokens: 11, completion_tokens: 13, total_tokens: 24 } }),
    }) as unknown as typeof fetch;
    const result = await new AgentProviderGateway().complete([{ role: "user", content: "Hello" }]);
    expect(result.content).toBe("A careful response.");
    expect(result.usage).toEqual({ inputTokens: 11, outputTokens: 13, totalTokens: 24 });
    expect(global.fetch).toHaveBeenCalledWith("https://provider.example/v1/chat/completions", expect.objectContaining({
      method: "POST", headers: expect.objectContaining({ authorization: "Bearer test-secret" }),
    }));
  });

  it("uses complete ULMS_AGENT_* process settings as the authoritative provider source", async () => {
    configureAgentProcess({ ULMS_AGENT_TIMEOUT_MS: "12000", ULMS_AGENT_MAX_OUTPUT_TOKENS: "512" });
    process.env.ULMS_AI_API_KEY = "legacy-secret";
    process.env.ULMS_AI_MODEL = "legacy-model";
    process.env.ULMS_AI_BASE_URL = "https://legacy-provider.example/v1";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true, headers: { get: () => "64" },
      text: async () => JSON.stringify({ choices: [{ message: { content: "Agent configuration used." } }] }),
    }) as unknown as typeof fetch;
    const result = await new AgentProviderGateway().complete([{ role: "user", content: "Hello" }]);
    expect(result.model).toBe("agent-model");
    expect(global.fetch).toHaveBeenCalledWith("https://agent-provider.example/v1/chat/completions", expect.objectContaining({
      body: expect.stringContaining('"max_tokens":512'),
      signal: expect.any(AbortSignal),
    }));
    expect(JSON.stringify(new AgentProviderGateway().status())).not.toContain("agent-secret");
  });

  it("fails closed on partial ULMS_AGENT_* settings instead of falling back to legacy values", async () => {
    process.env.ULMS_AGENT_ENABLED = "true";
    process.env.ULMS_AI_API_KEY = "legacy-secret";
    process.env.ULMS_AI_MODEL = "legacy-model";
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }])).rejects.toThrow(/valid provider/);
  });

  it("does not fall back to legacy configuration when process configuration explicitly disables AI", async () => {
    process.env.ULMS_AGENT_ENABLED = "false";
    process.env.ULMS_AI_API_KEY = "legacy-secret";
    process.env.ULMS_AI_MODEL = "legacy-model";
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }])).rejects.toThrow(/explicitly disabled/);
    expect(new AgentProviderGateway().status().configured).toBe(false);
  });

  it("rejects insecure URLs and invalid resource limits in authoritative process configuration", async () => {
    configureAgentProcess({ ULMS_AGENT_BASE_URL: "http://provider.example/v1" });
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }])).rejects.toThrow(/HTTPS/);
    configureAgentProcess({ ULMS_AGENT_TIMEOUT_MS: "999999" });
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }])).rejects.toThrow(/TIMEOUT/);
    configureAgentProcess({ ULMS_AGENT_MAX_OUTPUT_TOKENS: "0" });
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }])).rejects.toThrow(/MAX_OUTPUT_TOKENS/);
  });

  it("propagates an explicit cancellation signal to the provider request without counting it as a failure", async () => {
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    process.env.ULMS_AI_BASE_URL = "https://provider.example/v1";
    const controller = new AbortController();
    controller.abort();
    global.fetch = jest.fn().mockRejectedValue(Object.assign(new Error("aborted"), { name: "AbortError" })) as unknown as typeof fetch;
    const gateway = new AgentProviderGateway();
    await expect(gateway.complete([{ role: "user", content: "Hello" }], controller.signal)).rejects.toThrow("request was cancelled");
    expect(gateway.status().circuit.consecutiveFailures).toBe(0);
    expect(global.fetch).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  it("fails closed when provider configuration is missing or uses insecure remote HTTP", async () => {
    delete process.env.ULMS_AI_API_KEY;
    delete process.env.ULMS_AI_MODEL;
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }])).rejects.toThrow("not configured");
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    process.env.ULMS_AI_BASE_URL = "http://provider.example/v1";
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }])).rejects.toThrow("HTTPS");
  });

  it("does not return raw provider errors to the client", async () => {
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401, headers: { get: () => null }, text: async () => "secret error" }) as unknown as typeof fetch;
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }])).rejects.toThrow("rejected the request");
  });

  it("opens after bounded consecutive failures and closes after a successful half-open probe", async () => {
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    process.env.ULMS_AI_BASE_URL = "https://provider.example/v1";
    process.env.ULMS_AGENT_CIRCUIT_FAILURE_THRESHOLD = "2";
    process.env.ULMS_AGENT_CIRCUIT_RESET_TIMEOUT_MS = "1000";
    global.fetch = jest.fn().mockResolvedValue({
      ok: false, status: 503, headers: { get: () => null }, text: async () => "unavailable",
    }) as unknown as typeof fetch;
    const gateway = new AgentProviderGateway();
    await expect(gateway.complete([{ role: "user", content: "one" }])).rejects.toThrow("rejected the request");
    await expect(gateway.complete([{ role: "user", content: "two" }])).rejects.toThrow("rejected the request");
    expect(gateway.status().circuit.state).toBe("open");
    await expect(gateway.complete([{ role: "user", content: "three" }])).rejects.toThrow("circuit is open");
    expect(global.fetch).toHaveBeenCalledTimes(2);

    await new Promise(resolve => setTimeout(resolve, 1050));
    global.fetch = jest.fn().mockResolvedValue({
      ok: true, headers: { get: () => "64" },
      text: async () => JSON.stringify({ choices: [{ message: { content: "Recovered." } }] }),
    }) as unknown as typeof fetch;
    await expect(gateway.complete([{ role: "user", content: "recovery" }])).resolves.toMatchObject({ content: "Recovered." });
    expect(gateway.status().circuit).toMatchObject({ state: "closed", consecutiveFailures: 0, retryAfterMs: 0 });
  });

  it("rejects invalid circuit settings rather than silently accepting unsafe limits", () => {
    process.env.ULMS_AGENT_CIRCUIT_FAILURE_THRESHOLD = "99";
    expect(() => new AgentProviderGateway()).toThrow(/between 1 and 10/);
    delete process.env.ULMS_AGENT_CIRCUIT_FAILURE_THRESHOLD;
    process.env.ULMS_AGENT_CIRCUIT_RESET_TIMEOUT_MS = "1";
    expect(() => new AgentProviderGateway()).toThrow(/between 1000 and 300000/);
  });
});
