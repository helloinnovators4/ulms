import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HostingDeploymentWorkspace } from './HostingDeploymentWorkspace';

afterEach(() => cleanup());

describe('MAC deployment manifest', () => {
  it('publishes the repository-verified API production start command', () => {
    render(<HostingDeploymentWorkspace />);
    const manifest = screen.getByText(/"productionStartCommand"/).closest('pre');
    expect(manifest?.textContent).toContain('pnpm --filter @ulms/api start:prod');
    expect(manifest?.textContent).not.toContain('"productionStartCommand": null');
  });

  it('keeps provider credentials disconnected and secret values out of the manifest', () => {
    render(<HostingDeploymentWorkspace />);
    const manifest = screen.getByText(/"credentialsConnected"/).closest('pre');
    expect(manifest?.textContent).toContain('"credentialsConnected": false');
    expect(manifest?.textContent).toContain('"deploymentExecuted": false');
    expect(manifest?.textContent).toContain('"MONGODB_URI"');
    expect(manifest?.textContent).not.toContain('mongodb+srv://');
  });
});
