import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(process.cwd(), "src/HostingDeploymentWorkspace.tsx"), "utf8");
const mac = readFileSync(resolve(process.cwd(), "src/MacDemoDataConsole.tsx"), "utf8");

describe("MAC hosting provider workspace", () => {
  it("uses the actual NestJS API workspace path", () => {
    expect(source).toContain('root:"services/api"');
    expect(source).not.toContain('root:"apps/api"');
  });

  it("never treats planning as provider execution", () => {
    expect(source).toContain("credentialsConnected:false");
    expect(source).toContain("deploymentExecuted:false");
    expect(source).toContain("No provider account authorization or deployment action is assumed.");
  });

  it("keeps browser configuration free of secret values", () => {
    expect(source).toContain("VITE_OIDC_ISSUER");
    expect(source).toContain("secretEnvironmentVariableNames");
    expect(source).toContain("MONGODB_URI");
    expect(source).not.toMatch(/MONGODB_URI:\s*[^\n]*value/);
  });

  it("passes the verified MAC session token to the hosting workspace", () => {
    expect(mac).toContain("HostingDeploymentWorkspace accessToken={accessToken}");
    expect(mac).toContain("A verified MAC OIDC session is required.");
  });

  it("reads the provider registry and only registers draft metadata", () => {
    expect(source).toContain("platform/mac/hosting/providers");
    expect(source).toContain('status:"draft"');
    expect(source).toContain("Provider account authorization");
  });

  it("declares Namecheap and Bluehost as static-site-only resources", () => {
    for (const providerId of ["namecheap", "bluehost"]) {
      const start = source.indexOf('id:"' + providerId + '"');
      expect(start).toBeGreaterThanOrEqual(0);
      const profile = source.slice(start, source.indexOf("},", start) + 2);
      expect(profile).toMatch(/resources:\["static-site"\]/);
    }
  });

  it("covers every supported provider family", () => {
    for (const providerId of ["aws", "azure", "gcp", "cloudflare", "vercel", "netlify", "github-pages", "namecheap", "bluehost", "render", "railway", "digitalocean"]) {
      expect(source).toContain('id:"' + providerId + '"');
    }
  });
});

test("deployment readiness is gated by an active MAC provider profile and a server-side credential reference", () => {
  assert.ok(source.includes('label:"MAC provider profile active"'));
  assert.ok(source.includes('label:"Provider supports static frontend hosting"'));
  assert.ok(source.includes('label:"Provider credential reference registered"'));
  assert.ok(source.includes('inventory.find(item=>item.providerId===provider.id)?.credentialRef'));
  assert.ok(source.includes("does not prove provider authentication"));
});
