import type { ReactNode } from "react";

export function MacEnvironmentConsole({ accessToken, platformAdminVerified = false, children }: { accessToken?: string; platformAdminVerified?: boolean; children?: ReactNode }) {
  if (!accessToken || !platformAdminVerified) {
    return <section className="mac-panel" aria-labelledby="mac-environment-title">
      <p className="eyebrow">ULMS · Master Admin Console</p>
      <h1 id="mac-environment-title">Environment configuration control</h1>
      <p className="mac-muted">A server-verified platform-administrator authorization decision is required. A signed-in user session alone is insufficient. Environment configuration is privileged platform control.</p>
      <div className="mac-alert" role="status">Platform-administrator authorization was not verified. An active hosting permission and recent multi-factor authentication are required; access is denied by default.</div>
    </section>;
  }

  return <main className="mac-shell">
    <header className="mac-header">
      <div>
        <p className="eyebrow">ULMS · MASTER ADMIN CONSOLE</p>
        <h1 id="mac-environment-title">Environment configuration control</h1>
        <p className="mac-muted">Central governance for deployment configuration, secret references and Vercel synchronization.</p>
      </div>
      <span className="mac-status-pill">PROVIDER REGISTRY AVAILABLE · ENVIRONMENT SYNC PENDING</span>
    </header>

    <div className="mac-alert" role="status">
      The authenticated MAC provider registry is available for provider capability metadata. The backend does not yet expose the environment-configuration or Vercel synchronization API. This section therefore does not read, save, expose or synchronize environment values; provider registration does not mean an account is connected or a deployment can be executed.
    </div>

    {children && <section className="mac-panel" aria-label="Privileged hosting workspace">{children}</section>}

    <section className="mac-panel" aria-labelledby="environment-inventory-title">
      <div className="mac-section-heading">
        <div>
          <h2 id="environment-inventory-title">Central environment inventory</h2>
          <p className="mac-muted">The inventory must be managed centrally by MAC. This interface must never display secret values in browser content.</p>
        </div>
        <span className="mac-status-pill">ENVIRONMENT API PENDING</span>
      </div>
      <div className="mac-dataset-list">
        <article className="mac-dataset">
          <div className="mac-dataset-top"><div><h3>Public application configuration</h3><p className="mac-muted">Non-secret build-time settings, validated per application and environment.</p></div><span className="mac-status-pill">API PENDING</span></div>
        </article>
        <article className="mac-dataset">
          <div className="mac-dataset-top"><div><h3>Server-side secret references</h3><p className="mac-muted">Secret names, vault references, versions, rotation metadata and access policy only. Secret values remain in the approved secret manager.</p></div><span className="mac-status-pill">API PENDING</span></div>
        </article>
        <article className="mac-dataset">
          <div className="mac-dataset-top"><div><h3>Integration credentials and provider settings</h3><p className="mac-muted">Governed references for identity, payments, messaging, hosting and other approved providers.</p></div><span className="mac-status-pill">API PENDING</span></div>
        </article>
      </div>
    </section>

    <section className="mac-panel" aria-labelledby="vercel-sync-title">
      <div className="mac-section-heading">
        <div><h2 id="vercel-sync-title">Vercel environment synchronization</h2><p className="mac-muted">MAC is the configuration control plane; Vercel receives approved, versioned environment bundles.</p></div>
        <span className="mac-status-pill">NOT CONNECTED</span>
      </div>
      <div className="mac-policy-grid">
        <article className="mac-dataset"><h3>Development</h3><p className="mac-muted">Local/development deployment scope · isolated configuration.</p><span className="mac-status-pill">SYNC API PENDING</span></article>
        <article className="mac-dataset"><h3>Preview</h3><p className="mac-muted">Preview deployment scope · branch and pull-request controls.</p><span className="mac-status-pill">SYNC API PENDING</span></article>
        <article className="mac-dataset"><h3>Production</h3><p className="mac-muted">Production deployment scope · approval-gated changes and verification.</p><span className="mac-status-pill">SYNC API PENDING</span></article>
      </div>
      <div className="inline-note">Required synchronization evidence: approved configuration version, target environment, Vercel operation reference, completion status, deployment verification and an immutable audit event. No synchronization is claimed by this screen.</div>
    </section>

    <section className="mac-panel" aria-labelledby="environment-governance-title">
      <h2 id="environment-governance-title">Configuration change governance</h2>
      <ol className="workflow-steps">
        <li><span>1</span><div><b>Draft a versioned change</b><small>Validate variable names, scope, type, requiredness and secret-reference policy.</small></div></li>
        <li><span>2</span><div><b>Review the redacted change set</b><small>Show names and metadata only; never render secret values or include them in logs.</small></div></li>
        <li><span>3</span><div><b>Obtain independent approval</b><small>Require a separate privileged administrator and recent MFA for sensitive changes.</small></div></li>
        <li><span>4</span><div><b>Synchronize the approved version</b><small>Apply the exact approved configuration to the matching Vercel environment.</small></div></li>
        <li><span>5</span><div><b>Verify deployment and audit</b><small>Confirm deployment health, preserve the sync result and support controlled rollback.</small></div></li>
      </ol>
    </section>

    <section className="mac-panel" aria-labelledby="environment-security-title">
      <h2 id="environment-security-title">Secret handling and safety boundary</h2>
      <ul className="governance-rules">
        <li>Never expose secret values in the browser, DOM, URL, local storage, analytics or application logs.</li>
        <li>Use secret-manager references and version identifiers; rotate secrets through approved provider integrations.</li>
        <li>Scope configuration by tenant/platform boundary and deployment environment; never copy production secrets into test or preview environments.</li>
        <li>Require least-privilege access, independent approval, audit evidence and post-sync verification.</li>
      </ul>
    </section>
  </main>;
}
