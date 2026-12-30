import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("./HostingDeploymentWorkspace.tsx", import.meta.url), "utf8");
const app = await readFile(new URL("./App.tsx", import.meta.url), "utf8");

test("hosting readiness uses the actual NestJS API workspace path", () => {
  assert.ok(source.includes('root:"services/api"'));
  assert.ok(!source.includes('root:"apps/api"'));
});

test("hosting readiness never treats planning as provider execution", () => {
  assert.match(source, /credentialsConnected:false/);
  assert.match(source, /deploymentExecuted:false/);
  assert.match(source, /No provider account authorization or deployment action is assumed/);
});

test("browser deployment configuration excludes secret values", () => {
  assert.match(source, /VITE_OIDC_ISSUER/);
  assert.match(source, /secretEnvironmentVariableNames/);
  assert.match(source, /MONGODB_URI/);
  assert.doesNotMatch(source, /MONGODB_URI:\s*[^\n]*value/);
});

test("hosting workspace is routed inside the fail-closed MAC authorization boundary and receives the verified token", () => {
  assert.ok(app.includes('import HostingDeploymentWorkspace from "./HostingDeploymentWorkspace"'));
  assert.ok(app.includes('<HostingDeploymentWorkspace accessToken={authenticated?getAccessToken()??undefined:undefined}/>'));
  assert.ok(app.includes('platformAdminVerified={platformHostingAccess}'));
});


test("MAC hosting workspace reads the authenticated provider registry and registers only draft metadata", () => {
  assert.ok(source.includes("platform/mac/hosting/providers"));
  assert.match(source, /status:"draft"/);
  assert.match(source, /credentialsConnected:false/);
  assert.match(source, /deploymentExecuted:false/);
  assert.match(source, /provider account authorization or deployment action is not assumed/);
  assert.match(app, /<HostingDeploymentWorkspace accessToken=/);
});

test("Namecheap and Bluehost profiles do not claim an API runtime", () => {
  const namecheap = source.slice(source.indexOf('id:"namecheap"'), source.indexOf('id:"bluehost"'));
  const bluehost = source.slice(source.indexOf('id:"bluehost"'), source.indexOf('id:"node-host"'));
  const namecheapResources = namecheap.match(/resources:\\[([^\\]]+)\\]/)?.[1] || "";
  const bluehostResources = bluehost.match(/resources:\\[([^\\]]+)\\]/)?.[1] || "";
  assert.match(namecheapResources, /static-site/);
  assert.match(bluehostResources, /static-site/);
  assert.doesNotMatch(namecheapResources, /api-service|worker/);
  assert.doesNotMatch(bluehostResources, /api-service|worker/);
});
