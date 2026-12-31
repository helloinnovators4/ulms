import { AgentProviderGateway } from "./agent-provider.gateway";

describe("AgentProviderGateway", () => {
  const original = {
    key: process.env.ULMS_AI_API_KEY,
    model: process.env.ULMS_AI_MODEL,
    base: process.env.ULMS_AI_BASE_URL,
    nodeEnv: process.env.NODE_ENV,
    fetch: global.fetch,
  };
  afterEach(() => {
    if (original.key === undefined) delete process.env.ULMS_AI_API_KEY; else process.env.ULMS_AI_API_KEY = original.key;
    if (original.model === undefined) delete process.env.ULMS_AI_MODEL; else process.env.ULMS_AI_MODEL = original.model;
    if (original.base === undefined) delete process.env.ULMS_AI_BASE_URL; else process.env.ULMS_AI_BASE_URL = original.base;
    if (original.nodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = original.nodeEnv;
    global.fetch = original.fetch;
    jest.restoreAllMocks();
  });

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

  it("propagates an explicit cancellation signal to the provider request", async () => {
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    process.env.ULMS_AI_BASE_URL = "https://provider.example/v1";
    const controller = new AbortController();
    controller.abort();
    global.fetch = jest.fn().mockRejectedValue(new Error("aborted")) as unknown as typeof fetch;
    await expect(new AgentProviderGateway().complete([{ role: "user", content: "Hello" }], controller.signal)).rejects.toThrow("could not be reached");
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
  it("opens the provider circuit after bounded consecutive failures and closes after a successful probe", async () => {
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    process.env.ULMS_AI_BASE_URL = "https://provider.example/v1";
    process.env.ULMS_AI_CIRCUIT_FAILURE_THRESHOLD = "2";
    process.env.ULMS_AI_CIRCUIT_RESET_TIMEOUT_MS = "1000";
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

  it("bounds circuit settings and does not count caller cancellation as provider failure", async () => {
    process.env.ULMS_AI_API_KEY = "test-secret";
    process.env.ULMS_AI_MODEL = "test-model";
    process.env.ULMS_AI_CIRCUIT_FAILURE_THRESHOLD = "99";
    process.env.ULMS_AI_CIRCUIT_RESET_TIMEOUT_MS = "1";
    const controller = new AbortController();
    controller.abort();
    global.fetch = jest.fn().mockRejectedValue(Object.assign(new Error("cancelled"), { name: "AbortError" })) as unknown as typeof fetch;
    const gateway = new AgentProviderGateway();
    await expect(gateway.complete([{ role: "user", content: "cancel" }], controller.signal)).rejects.toThrow("cancelled");
    expect(gateway.status().circuit).toMatchObject({ state: "closed", consecutiveFailures: 0 });
  });

});
