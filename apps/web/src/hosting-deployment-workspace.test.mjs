import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("./HostingDeploymentWorkspace.tsx", import.meta.url), "utf8");
const mac = await readFile(new URL("./MacDemoDataConsole.tsx", import.meta.url), "utf8");

test("hosting deployment manifest uses the actual NestJS API workspace path", () => {
  assert.ok(source.includes('root:"services/api"'));
  assert.ok(!source.includes('root:"apps/api"'));
});

test("hosting readiness never treats planning as provider execution", () => {
  assert.ok(source.includes("credentialsConnected:false"));
  assert.ok(source.includes("deploymentExecuted:false"));
  assert.ok(source.includes("No provider account authorization or deployment action is assumed."));
});

test("browser deployment configuration excludes secret values", () => {
  assert.ok(source.includes("VITE_OIDC_ISSUER"));
  assert.ok(source.includes("secretEnvironmentVariableNames"));
  assert.ok(source.includes("MONGODB_URI"));
  assert.ok(!/MONGODB_URI:\s*[^\n]*value/.test(source));
});

test("MAC hosting workspace receives the verified platform session token", () => {
  assert.ok(mac.includes("HostingDeploymentWorkspace accessToken={accessToken}"));
  assert.ok(mac.includes("A verified MAC OIDC session is required."));
});

test("MAC workspace reads the provider registry and only registers draft metadata", () => {
  assert.ok(source.includes("platform/mac/hosting/providers"));
  assert.ok(source.includes('status:"draft"'));
  assert.ok(source.includes("Provider account authorization"));
});

test("Namecheap and Bluehost profiles declare static-site only capabilities", () => {
  for (const providerId of ["namecheap", "bluehost"]) {
    const start = source.indexOf('id:"' + providerId + '"');
    assert.ok(start >= 0, "missing " + providerId + " profile");
    const profile = source.slice(start, source.indexOf("},", start) + 2);
    assert.ok(profile.includes('resources:["static-site"]'), providerId + " must remain static-only");
  }
});

test("MAC provider catalogue covers all supported provider families", () => {
  for (const providerId of ["aws", "azure", "gcp", "cloudflare", "vercel", "netlify", "github-pages", "namecheap", "bluehost", "render", "railway", "digitalocean"]) {
    assert.ok(source.includes('id:"' + providerId + '"'), "missing provider profile: " + providerId);
  }
});
