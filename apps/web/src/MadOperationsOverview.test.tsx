// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MadOperationsOverview } from './MadOperationsOverview';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const overview = {
  status: 'ready' as const,
  generatedAt: '2026-11-29T12:00:00.000Z',
  activePlatformGrants: 4,
  pendingPlatformApprovals: 2,
  activeTenantMemberships: 9,
  demoDatasets: { total: 12, enabled: 7, disabled: 5, hidden: 3, visible: 9, test: 8, sandbox: 4 },
  platformAdminActions: { success: 20, denied: 4, failure: 2 },
};

function response(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response);
}

describe('MadOperationsOverview', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('does not request data without a verified OIDC session', () => {
    render(<MadOperationsOverview />);
    expect(screen.getByRole('heading', { name: 'Platform operations overview' })).toBeTruthy();
    expect(screen.getByText(/active grant and recent MFA/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads and displays aggregate-only metrics with the in-memory bearer token', async () => {
    fetchMock.mockImplementation(() => response(overview));
    render(<MadOperationsOverview accessToken="verified-session-token" />);
    expect(await screen.findByRole('article', { name: 'Active platform grants' })).toBeTruthy();
    expect(screen.getByRole('article', { name: 'Active platform grants' }).textContent).toContain('4');
    expect(screen.getByRole('article', { name: 'Pending approvals' }).textContent).toContain('2');
    expect(screen.getByRole('article', { name: 'Active tenant memberships' }).textContent).toContain('9');
    expect(screen.getByRole('article', { name: 'Hidden demo datasets' }).textContent).toContain('3');
    fireEvent.click(screen.getByRole('tab', { name: 'Administrative audit' }));
    expect(screen.getByRole('article', { name: 'Failure platform-admin actions' }).textContent).toContain('2');
    expect(fetchMock).toHaveBeenCalledWith('/api/platform/mad/overview', expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer verified-session-token' }),
      credentials: 'omit', cache: 'no-store', redirect: 'error',
    }));
    expect(document.body.textContent).not.toContain('grantReference');
    expect(document.body.textContent).not.toContain('actorId');
  });

  it('reports an unavailable backend route instead of showing invented metrics', async () => {
    fetchMock.mockImplementation(() => response({}, 404));
    render(<MadOperationsOverview accessToken="verified-session-token" />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/configured API base URL does not expose/i);
    expect(screen.queryByRole('article', { name: 'Active platform grants' })).toBeNull();
  });

  it('fails closed in the UI when the API denies access', async () => {
    fetchMock.mockImplementation(() => response({}, 403));
    render(<MadOperationsOverview accessToken="verified-session-token" />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/active platform-admin grant and recent MFA/i);
    expect(screen.queryByRole('article', { name: 'Active platform grants' })).toBeNull();
  });

  it('fails closed when database or audit evidence is unavailable', async () => {
    fetchMock.mockImplementation(() => response({}, 503));
    render(<MadOperationsOverview accessToken="verified-session-token" />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/database readiness or audit evidence/i);
    expect(screen.queryByRole('article', { name: 'Active platform grants' })).toBeNull();
  });

  it('rejects malformed aggregate responses instead of rendering unvalidated values', async () => {
    fetchMock.mockImplementation(() => response({ ...overview, activePlatformGrants: -1 }));
    render(<MadOperationsOverview accessToken="verified-session-token" />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/invalid aggregate response/i);
    expect(screen.queryByRole('article', { name: 'Active platform grants' })).toBeNull();
  });

  it('supports explicit refresh without creating any mutation request', async () => {
    fetchMock.mockImplementation(() => response(overview));
    render(<MadOperationsOverview accessToken="verified-session-token" />);
    await screen.findByRole('article', { name: 'Active platform grants' });
    fireEvent.click(screen.getByRole('button', { name: 'Refresh overview' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls.every(call => call[1]?.method === undefined)).toBe(true);
  });
});


it('keeps the MAD UI endpoint aligned with the registered authenticated backend controller', async () => {
  const workspace = await readFile(resolve(process.cwd(), 'src/MadOperationsOverview.tsx'), 'utf8');
  const controller = await readFile(resolve(process.cwd(), '../api/src/security/master-admin-dashboard.controller.ts'), 'utf8');
  const module = await readFile(resolve(process.cwd(), '../api/src/app.module.ts'), 'utf8');

  expect(workspace).toContain("API_BASE + '/platform/mad/overview'");
  expect(controller).toMatch(/@Controller\('platform\/mad'\)[\s\S]*@Get\('overview'\)/);
  expect(controller).toContain("RequirePlatformAdminAction('audit.read'");
  expect(module).toContain('MasterAdminDashboardController');
  expect(module).toContain('MasterAdminDashboardService');
});
