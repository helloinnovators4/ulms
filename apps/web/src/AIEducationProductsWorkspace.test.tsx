import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const workspace = readFileSync(resolve(process.cwd(), "src", "AIEducationProductsWorkspace.tsx"), "utf8");

const expectedProducts = [
  ["lecturer", "Autonomous ULMS Lecturer"],
  ["curriculum", "AI Curriculum & Discovery"],
  ["assessment", "AI Exams & Assessment"],
  ["admissions", "AI Admissions"],
  ["matching", "AI Programme Matching"],
  ["essay", "AI Essay Coach"],
  ["career", "AI Career Intelligence"],
  ["support", "AI Student Support"],
  ["research", "AI Research Intelligence"],
  ["institutional", "AI Institutional Intelligence"]
];

describe("AI education product workspace", () => {
  it("exposes all ten approved AI products exactly once", () => {
    for (const [id, name] of expectedProducts) {
      expect(workspace.split(`id: "${id}"`).length - 1, id).toBe(1);
      expect(workspace.split(`name: "${name}"`).length - 1, name).toBe(1);
    }
    expect(workspace).toContain("const products: Product[] = [");
    expect(workspace).toContain("visibleProducts.map((product, index)");
  });

  it("provides each product with a workflow prompt and defined outcomes", () => {
    const productBlocks = workspace.split(/\n\s{2}\{\n\s{4}id: "/).slice(1);
    expect(productBlocks).toHaveLength(10);
    for (const block of productBlocks) {
      expect(block).toMatch(/summary: "[^"]{20,}"/);
      expect(block).toMatch(/outcomes: \[[^\]]+\]/);
      expect(block).toMatch(/prompt: "Act as [^"]{40,}"/);
    }
    expect(workspace).toContain("Review the starter prompt before sending it");
    expect(workspace).toContain("Outputs are assistance, not institutional decisions or published records");
  });

  it("grounds all ten product starter prompts in authenticated tenant-scoped ULMS records", () => {
    for (const phrase of [
      "authenticated institutional context actually supplied by trusted ULMS services",
      "cite only records actually returned",
      "Do not claim access to records, tools or services that have not actually returned data",
      "Ask for missing context that trusted services cannot supply",
      "trusted ULMS services"
    ]) expect(workspace.toLowerCase()).toContain(phrase.toLowerCase());
    expect(workspace).toContain("Act as the Autonomous ULMS Lecturer.");
    expect(workspace).not.toContain("using only the source material I provide");
  });

  it("preserves human governance and prohibits fabricated institutional evidence", () => {
    for (const phrase of [
      "leave approval and curriculum publication to authorized academic reviewers",
      "Do not generate confidential live examination content, assign official grades",
      "Do not infer protected characteristics",
      "make an admission decision",
      "preserve my authorship",
      "do not promise employment outcomes",
      "Do not diagnose",
      "Never invent papers, DOIs, results or ethics approvals",
      "Do not fabricate metrics"
    ]) expect(workspace.toLowerCase()).toContain(phrase.toLowerCase());
  });

  it("carries a stable product id into the authenticated agent conversation", () => {
    expect(workspace).toMatch(/type AgentProductId =/);
    expect(workspace).toMatch(/id: selected\.id, title: selected\.name/);
    expect(workspace).toMatch(/Server-owned specialist prompts and product-scoped conversation isolation are active/);
    expect(workspace).toMatch(/Validated domain connectors, specialist evaluations and production acceptance remain outstanding/);
  });

  it("routes the product suite through the authenticated app and workspace navigation", () => {
    const app = readFileSync(resolve(process.cwd(), "src", "App.tsx"), "utf8");
    const navigation = readFileSync(resolve(process.cwd(), "src", "WorkspaceNavigation.tsx"), "utf8");
    expect(app).toContain("lazy(() => import('./AIEducationProductsWorkspace'))");
    expect(app).toContain("case 'ai-education': activeWorkspace = <AIEducationProductsWorkspace request={request} stream={streamAgentEvents} />");
    expect(app).toContain("const streamAgentEvents = useCallback(async (");
    expect(app).toContain("const maxEventBytes = 131072");
    expect(app).toContain("if (response.status === 401 || response.status === 403) throw new Error('AUTH')");
    expect(app).toContain("dataBytes += new TextEncoder().encode(value).byteLength");
    expect(app).toContain("new TextEncoder().encode(buffer).byteLength > maxEventBytes");
    expect(app).toContain("if (dataBytes > maxEventBytes) throw new Error('STREAM')");
    expect(navigation).toContain("'ai-education'");
  });
  it("surfaces authenticated provider configuration without claiming reachability", () => {
    expect(workspace).toContain('request<unknown>("/agent/status")');
    expect(workspace).toContain("let latestRequest = 0");
    expect(workspace).toContain("const requestId = ++latestRequest;");
    expect(workspace).toContain("requestId !== latestRequest");
    expect(workspace).toContain("requestId === latestRequest");
    expect(workspace).toContain("setProviderStatus(null)");
    expect(workspace).toContain("function isProviderStatus(value: unknown)");
    expect(workspace).toContain("[\"closed\", \"open\", \"half-open\"].includes(String(state.state))");
    expect(workspace).toContain("Number.isSafeInteger(state.retryAfterMs)");
    expect(workspace).toContain('aria-label="AI provider configuration status"');
    expect(workspace).toContain("Checking server configuration");
    expect(workspace).toContain("Status unavailable");
    expect(workspace).toContain("Not configured · AI execution is unavailable");
    expect(workspace).toContain("Configured · provider circuit {providerStatus.circuit.state}");
    expect(workspace).toContain("consecutive failure");
    expect(workspace).toContain("retry in");
    expect(workspace).toContain("recovery probe available");
    expect(workspace).toContain("does not verify provider reachability, worker health, product connectors or production readiness");
    expect(workspace).toContain("window.setInterval(refresh, 15000)");
    expect(workspace).toContain("window.clearInterval(timer)");
  });

  it("supports accessible search across product metadata and an explicit empty state", () => {
    expect(workspace).toContain('id="ai-product-search"');
    expect(workspace).toContain('type="search"');
    expect(workspace).toContain("value={query} onChange={event => setQuery(event.target.value)}");
    expect(workspace).toContain("[product.name, product.category, product.summary, ...product.outcomes]");
    expect(workspace).toContain("Showing {visibleProducts.length} of {products.length} AI products");
    expect(workspace).toContain("No AI products match");
    expect(workspace).toContain('role="status"');
    expect(workspace).toContain('aria-label="Clear AI product search"');
    expect(workspace).toContain('onClick={() => setQuery("")}');
  });
});


  it("refreshes provider configuration on demand and when the page becomes visible", () => {
    expect(workspace).toContain("const [statusRevision, setStatusRevision] = useState(0)");
    expect(workspace).toContain("setStatusRevision(value => value + 1)");
    expect(workspace).toContain("Refresh status");
    expect(workspace).toContain('window.addEventListener("focus", refresh)');
    expect(workspace).toContain('document.addEventListener("visibilitychange", refreshWhenVisible)');
    expect(workspace).toContain('document.visibilityState === "visible"');
    expect(workspace).toContain('window.removeEventListener("focus", refresh)');
    expect(workspace).toContain('document.removeEventListener("visibilitychange", refreshWhenVisible)');
    expect(workspace).toContain("Status refreshes every 15 seconds");
  });


  it("keeps the AI product discovery controls accessible and responsive", () => {
    const styles = readFileSync(resolve(process.cwd(), "src", "AIEducationProductsWorkspace.css"), "utf8");
    expect(workspace).toContain('aria-label="ULMS AI education products"');
    expect(workspace).toContain('<label htmlFor="ai-product-search">Find an AI product</label>');
    expect(workspace).toContain('aria-label="Clear AI product search"');
    expect(workspace).toContain('role="status"');
    expect(workspace).toContain('role="alert"');
    expect(styles).toContain("grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))");
    expect(styles).toContain("@media(max-width:600px){.ai-products-grid{grid-template-columns:1fr}");
    expect(styles).toContain("input:focus-visible");
    expect(styles).toContain("min-width:0");
  });
