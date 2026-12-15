import { useMemo, useState } from 'react';
import { DashboardGrid, MetricCard, PageHeader, SectionCard, StatusBadge } from './ui/Primitives';

type ProviderId = 'vercel' | 'namecheap' | 'bluehost' | 'node-host';
type ProviderProfile = {
  id: ProviderId; name: string; frontend: string; api: string; notes: string;
};
const providers: ProviderProfile[] = [
  { id: 'vercel', name: 'Vercel', frontend: 'Static frontend build is suitable for Vercel deployment.', api: 'Host the NestJS API on a separate Node.js service until a verified Vercel serverless adapter exists.', notes: 'Configure the web project root/build/output settings and route /api to the separately hosted API only after a real proxy or rewrite is configured.' },
  { id: 'namecheap', name: 'Namecheap', frontend: 'Upload the static frontend build to the domain document root using the hosting file manager or SFTP.', api: 'Node.js application hosting depends on the selected Namecheap plan and its runtime support. Otherwise use a separate Node.js API host.', notes: 'Confirm the exact plan, Node.js version, application startup and reverse-proxy support in the provider account before treating API hosting as available.' },
  { id: 'bluehost', name: 'Bluehost', frontend: 'Upload the static frontend build to the domain document root using the hosting file manager or SFTP.', api: 'Node.js application hosting depends on the selected Bluehost plan and its runtime support. Otherwise use a separate Node.js API host.', notes: 'Confirm the exact plan, Node.js version, application startup and reverse-proxy support in the provider account before treating API hosting as available.' },
  { id: 'node-host', name: 'Generic Node.js / container host', frontend: 'Serve the built static frontend through a web server or reverse proxy.', api: 'Suitable in principle when the service provides the required Node.js runtime, process supervision, network access and persistent configuration.', notes: 'Use a supported Node.js 20.19+ runtime, TLS, managed secrets, health checks and outbound access to the MongoDB replica set and identity provider.' },
];

function validHttpsUrl(value: string) {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

export function HostingDeploymentWorkspace() {
  const [providerId, setProviderId] = useState<ProviderId>('vercel');
  const [environment, setEnvironment] = useState<'development' | 'staging' | 'production'>('staging');
  const [domain, setDomain] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [oidcIssuer, setOidcIssuer] = useState('');
  const [oidcClientId, setOidcClientId] = useState('');
  const provider = providers.find(item => item.id === providerId)!;
  const checks = useMemo(() => [
    { label: 'Frontend production build command is defined', ready: true, detail: 'pnpm --filter @ulms/web build → apps/web/dist' },
    { label: 'API production build command is defined', ready: true, detail: 'pnpm --filter @ulms/api build' },
    { label: 'Public application domain uses HTTPS', ready: validHttpsUrl(domain), detail: domain ? 'Enter a complete https:// URL.' : 'Add the intended public application URL.' },
    { label: 'Public API base URL uses HTTPS', ready: validHttpsUrl(apiUrl), detail: apiUrl ? 'Enter a complete https:// URL.' : 'Add the separately reachable NestJS API URL.' },
    { label: 'OIDC issuer is configured', ready: validHttpsUrl(oidcIssuer), detail: 'The browser client requires a public HTTPS VITE_OIDC_ISSUER.' },
    { label: 'OIDC public client ID is configured', ready: oidcClientId.trim().length > 0, detail: 'Set VITE_OIDC_CLIENT_ID; never put a client secret in the browser.' },
    { label: 'API production start command is defined', ready: false, detail: 'The API package currently has no start:prod script. Add and verify a production process entrypoint before deployment.' },
    { label: 'MongoDB production replica-set URI is provisioned', ready: false, detail: 'Provision a server-side MONGODB_URI in the host secret manager; never expose it as a VITE_ variable.' },
    { label: 'Provider account and deployment authorization connected', ready: false, detail: 'Optional for readiness planning; required only to execute a deployment through that provider.' },
  ], [domain, apiUrl, oidcIssuer, oidcClientId]);
  const readyCount = checks.filter(check => check.ready).length;
  const manifest = {
    schemaVersion: 1,
    project: 'ULMS',
    provider: provider.id,
    environment,
    publicApplicationUrl: domain || null,
    publicApiBaseUrl: apiUrl || null,
    frontend: { root: 'apps/web', buildCommand: 'pnpm --filter @ulms/web build', outputDirectory: 'apps/web/dist' },
    api: { root: 'apps/api', buildCommand: 'pnpm --filter @ulms/api build', runtime: 'Node.js >=20.19', productionStartCommand: null, requiresExternalNodeService: provider.id !== 'node-host' },
    publicEnvironmentVariables: { VITE_OIDC_ISSUER: oidcIssuer || null, VITE_OIDC_CLIENT_ID: oidcClientId || null },
    secretEnvironmentVariableNames: ['MONGODB_URI', 'OIDC_API_AUDIENCE', 'OIDC_JWKS_URI'],
    execution: { credentialsConnected: false, deploymentExecuted: false },
  };

  return (
    <section className="hosting-workspace" aria-label="Cloud and hosting deployment readiness">
      <PageHeader eyebrow="ULMS ECOSYSTEM · DOC-072" title="Cloud & Hosting OS" description="Prepare, validate and standardize ULMS deployments across hosting providers. Provider credentials are not required to plan or generate a deployment manifest." status={<StatusBadge variant="warning">Readiness foundation</StatusBadge>} />
      <DashboardGrid columns={3}>
        <MetricCard label="Readiness checks passed" value={`${readyCount}/${checks.length}`} context="Based on the configuration entered below." />
        <MetricCard label="Selected provider" value={provider.name} context="Provider adapter profile; no account connection assumed." />
        <MetricCard label="Deployment execution" value="Not connected" context="No external deployment has been triggered." status={<StatusBadge variant="neutral">Planning only</StatusBadge>} />
      </DashboardGrid>
      <SectionCard title="Deployment target" description="This configuration is held in the current browser view only. It is not saved to ULMS or sent to a hosting provider.">
        <div className="hosting-form-grid">
          <label className="mac-field">Hosting provider
            <select value={providerId} onChange={event => setProviderId(event.target.value as ProviderId)}>
              {providers.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="mac-field">Environment
            <select value={environment} onChange={event => setEnvironment(event.target.value as typeof environment)}>
              <option value="development">Development</option><option value="staging">Staging</option><option value="production">Production</option>
            </select>
          </label>
          <label className="mac-field">Public application URL
            <input type="url" value={domain} onChange={event => setDomain(event.target.value)} placeholder="https://lms.example.edu" />
          </label>
          <label className="mac-field">Public API base URL
            <input type="url" value={apiUrl} onChange={event => setApiUrl(event.target.value)} placeholder="https://api.example.edu" />
          </label>
          <label className="mac-field">OIDC issuer (public)
            <input type="url" value={oidcIssuer} onChange={event => setOidcIssuer(event.target.value)} placeholder="https://identity.example.edu/" />
          </label>
          <label className="mac-field">OIDC client ID (public)
            <input value={oidcClientId} onChange={event => setOidcClientId(event.target.value)} placeholder="ulms-web" />
          </label>
        </div>
      </SectionCard>
      <SectionCard title={`${provider.name} deployment profile`}>
        <p className="mac-muted">{provider.frontend}</p>
        <p className="mac-muted">{provider.api}</p>
        <div className="planned-boundary"><strong>Provider-specific requirement</strong><p>{provider.notes}</p></div>
      </SectionCard>
      <SectionCard title="Readiness validation" description="A passed check confirms repository/configuration evidence only. A blocked check identifies a real deployment prerequisite.">
        <div className="hosting-check-list">
          {checks.map(check => <div className="hosting-check" key={check.label}>
            <StatusBadge variant={check.ready ? 'success' : 'warning'}>{check.ready ? 'Ready' : 'Blocked'}</StatusBadge>
            <div><strong>{check.label}</strong><p>{check.detail}</p></div>
          </div>)}
        </div>
      </SectionCard>
      <SectionCard title="Deployment manifest" description="Provider-neutral plan output. It contains public configuration values and secret names only—never secret values.">
        <pre className="hosting-manifest"><code>{JSON.stringify(manifest, null, 2)}</code></pre>
        <p className="mac-footnote">The manifest is a planning artifact, not a provider API payload. No account credentials, MongoDB connection strings, private keys or deployment actions are stored or transmitted.</p>
      </SectionCard>
      <SectionCard title="Provider readiness boundaries">
        <ul className="hosting-provider-list">
          <li><strong>Vercel:</strong> frontend hosting is a viable target; the NestJS API needs a separately hosted Node service until an API adapter is implemented and verified.</li>
          <li><strong>Namecheap and Bluehost:</strong> static frontend hosting is possible; Node.js API capability is plan-dependent and must be confirmed against the purchased plan.</li>
          <li><strong>Other providers:</strong> use the generic Node.js/container profile and verify runtime, process supervision, TLS, secret storage, network access and backups.</li>
        </ul>
      </SectionCard>
    </section>
  );
}
