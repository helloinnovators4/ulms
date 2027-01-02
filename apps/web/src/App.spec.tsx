import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { findWorkspace, workspaceGroups } from './WorkspaceNavigation';
import { fireEvent } from '@testing-library/react';

beforeEach(() => window.history.replaceState({}, '', '/'));
afterEach(() => cleanup());

describe('ULMS application shell', () => {
  it('renders the MAC demo-data console and requires a verified session', () => {
    render(<App />);
    fireEvent.click(within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin console/i }));
    expect(screen.getByRole('heading', { name: 'Master Admin Console' })).toBeTruthy();
    expect(screen.getByText(/OIDC is not configured/i)).toBeTruthy();
    expect(screen.getByText(/Sign-in integration required/i)).toBeTruthy();
  });


  it('opens multiple workspaces as tabs and switches between them', () => {
    render(<App />);
    within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin console/i }).click();
    fireEvent.click(within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin dashboard/i }));
    expect(screen.getByRole('tab', { name: 'Master Admin Console' }).getAttribute('aria-selected')).toBe('false');
    expect(screen.getByRole('tab', { name: 'Master Admin Dashboard' }).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('tab', { name: 'Master Admin Console' }));
    expect(screen.getByRole('heading', { name: 'Master Admin Console' })).toBeTruthy();
    expect(new URLSearchParams(window.location.search).get('workspace')).toBe('mac');
  });

  it('closes an inactive workspace tab without changing the active workspace', () => {
    render(<App />);
    within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin console/i }).click();
    fireEvent.click(within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin dashboard/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Close Master Admin Console' }));
    expect(screen.queryByRole('tab', { name: 'Master Admin Console' })).toBeNull();
    expect(screen.getByRole('tab', { name: 'Master Admin Dashboard' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('heading', { name: 'Platform operations overview' })).toBeTruthy();
  });

  it('closes the active tab to its adjacent workspace and preserves the remaining open tabs', () => {
    render(<App />);
    within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin console/i }).click();
    fireEvent.click(within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin dashboard/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Close Master Admin Dashboard' }));
    expect(screen.getByRole('tab', { name: 'Master Admin Console' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getAllByRole('tab')).toHaveLength(2);
    expect(screen.getByRole('tab', { name: 'University dashboard' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Master Admin Console' })).toBeTruthy();
  });

  it('navigates between MAC, tenant fixtures and the read-only MAD overview', () => {
    render(<App />);
    within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin console/i }).click();
    fireEvent.click(within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /tenant test workspace/i }));
    expect(screen.getByRole('heading', { name: 'Tenant test fixtures' })).toBeTruthy();
    fireEvent.click(within(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).getByRole('button', { name: /master admin dashboard/i }));
    expect(screen.getByRole('heading', { name: 'Platform operations overview' })).toBeTruthy();
    expect(screen.getByText(/active grant and recent MFA/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Master Admin Console' }));
    expect(screen.getByRole('heading', { name: 'Master Admin Console' })).toBeTruthy();
  });

  it('navigates to the authenticated student released-results workspace', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /my released results/i }));
    expect(screen.getByRole('heading', { name: 'My released results' })).toBeTruthy();
    expect(screen.getByText(/sign in with the institution identity provider/i)).toBeTruthy();
  });


  it('keeps every workspace destination uniquely addressable in the navigation catalogue', () => {
    const items = workspaceGroups.flatMap(group => group.items);
    const ids = items.map(item => item.id);
    expect(items).toHaveLength(44);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of items) {
      expect(findWorkspace(item.id)).toBe(item);
      expect(item.label.trim().length).toBeGreaterThan(0);
      expect(item.description.trim().length).toBeGreaterThan(0);
      expect(['FOUNDATION ONLY', 'NOT STARTED']).toContain(item.status);
    }
  });

  it('exposes the canonical academic, operations and ecosystem workspace catalogue', () => {
    render(<App />);
    expect(screen.getByRole('navigation', { name: 'All ULMS workspaces' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /transcripts/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /finance & payments/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /library & digital resources/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /developer platform & APIs/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /device platform/i })).toBeTruthy();
  });

  it('shows an honest delivery boundary for modules whose workflows are not implemented', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /transcripts/i }));
    expect(screen.getByRole('heading', { name: 'Transcripts' })).toBeTruthy();
    expect(screen.getByText(/not yet accepted as complete/i)).toBeTruthy();
    expect(screen.getByText(/no live institutional records or operational actions are simulated/i)).toBeTruthy();
  });

  it('routes Timetabling & Attendance to the authenticated academic timetable workspace', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /timetabling & attendance/i }));
    expect(await screen.findByRole('heading', { name: 'Timetable scheduling' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Timetable scheduling' })).toBeTruthy();
  });

  it('routes Learning & Teaching to the existing authenticated course and assignment workspace', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /learning content & resources/i }));
    expect(await screen.findByRole('heading', { name: 'Learning assignments' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Your course spaces' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Student assignments' })).toBeTruthy();
  });

  it('routes notifications to the authenticated inbox and keeps unavailable API state explicit', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /notifications & messaging/i }));
    expect(await screen.findByRole('heading', { name: 'Institution inbox' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Send an in-app notification' })).toBeTruthy();
    await waitFor(() => expect(within(screen.getByRole('region', { name: 'Institution inbox' })).getByRole('alert').textContent).toMatch(/authenticated session and active institution/i));
    expect(screen.getByRole('button', { name: 'Send notification' })).toBeTruthy();
  });

  it('finds workspaces by capability description and clears search with Escape', () => {
    render(<App />);
    const search = screen.getByRole('searchbox', { name: /filter workspaces/i });
    fireEvent.change(search, { target: { value: 'weighted results' } });
    expect(screen.getByRole('button', { name: /grades & results workspace/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /library & digital resources/i })).toBeNull();
    expect(screen.getByText(/1 of 44 workspaces/)).toBeTruthy();
    fireEvent.keyDown(search, { key: 'Escape' });
    expect(screen.getByRole('button', { name: /library & digital resources/i })).toBeTruthy();
  });


  it('finds workspaces by their stable workspace identifier', () => {
    render(<App />);
    const search = screen.getByRole('searchbox', { name: /filter workspaces/i });
    fireEvent.change(search, { target: { value: 'student-results' } });
    expect(screen.getByRole('button', { name: /my released results/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /library & digital resources/i })).toBeNull();
    expect(screen.getByText(/1 of 44 workspaces/)).toBeTruthy();
  });

  it('filters workspace navigation and restores the full catalogue', () => {
    render(<App />);
    fireEvent.change(screen.getByRole('searchbox', { name: /filter workspaces/i }), { target: { value: 'finance' } });
    expect(screen.getByRole('button', { name: /finance & payments/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /library & digital resources/i })).toBeNull();
    fireEvent.change(screen.getByRole('searchbox', { name: /filter workspaces/i }), { target: { value: '' } });
    expect(screen.getByRole('button', { name: /library & digital resources/i })).toBeTruthy();
  });
});


describe('shareable ULMS workspace routes', () => {
  it('restores a valid workspace from a shared URL', () => {
    window.history.replaceState({}, '', '/?workspace=gradebook');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Grade entry and assessment' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /grades & results workspace/i }).getAttribute('aria-current')).toBe('page');
  });

  it('falls back safely when a URL contains an unknown workspace', () => {
    window.history.replaceState({}, '', '/?workspace=not-a-real-workspace');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'University dashboard' })).toBeTruthy();
  });

  it('updates the URL when a workspace is selected and restores browser history navigation', () => {
    window.history.replaceState({}, '', '/?campaign=autumn#workspace-main');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /my released results/i }));
    expect(new URLSearchParams(window.location.search).get('workspace')).toBe('student-results');
    expect(new URLSearchParams(window.location.search).get('campaign')).toBe('autumn');
    expect(window.location.hash).toBe('#workspace-main');
    window.history.replaceState({}, '', '/?workspace=mad');
    fireEvent.popState(window);
    expect(screen.getByRole('heading', { name: 'Platform operations overview' })).toBeTruthy();
  });
});


describe('provider-neutral deployment readiness workspace', () => {
  it('routes device readiness to live browser capability diagnostics without claiming offline sync', () => {
    window.history.replaceState({}, '', '/?workspace=devices');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Device readiness' })).toBeTruthy();
    expect(screen.getByText(/Backend integration pending/i)).toBeTruthy();
    expect(screen.getByText(/does not create an offline data cache/i)).toBeTruthy();
  });

  it('announces live network transitions to assistive technology', async () => {
    const originalOnLine = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    try {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      window.history.replaceState({}, '', '/?workspace=devices');
      render(<App />);
      fireEvent(window, new Event('offline'));
      await waitFor(() => {
        const status = screen.getByText('Offline').closest('[role="status"]');
        expect(status?.getAttribute('aria-live')).toBe('polite');
      });
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
      fireEvent(window, new Event('online'));
      await waitFor(() => {
        const status = screen.getByText('Online').closest('[role="status"]');
        expect(status?.getAttribute('aria-live')).toBe('polite');
      });
    } finally {
      if (originalOnLine) Object.defineProperty(navigator, 'onLine', originalOnLine);
    }
  });

  it('keeps device diagnostics usable when display-mode detection is unsupported', () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: undefined });
    try {
      window.history.replaceState({}, '', '/?workspace=devices');
      render(<App />);
      expect(screen.getByRole('heading', { name: 'Device readiness' })).toBeTruthy();
      expect(screen.getByText(/Browser mode/i)).toBeTruthy();
    } finally {
      Object.defineProperty(window, 'matchMedia', { configurable: true, value: originalMatchMedia });
    }
  });

  it('uses the browser-native install prompt from the device readiness workspace', async () => {
    window.history.replaceState({}, '', '/?workspace=devices');
    render(<App />);
    const prompt = vi.fn(async () => undefined);
    const installEvent = Object.assign(new Event('beforeinstallprompt'), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted' as const, platform: 'web' })
    });
    window.dispatchEvent(installEvent);
    fireEvent.click(await screen.findByRole('button', { name: 'Install ULMS app' }));
    await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
  });

  it('routes hosting planning into the MAC control plane and keeps it behind platform-admin sign-in', () => {
    window.history.replaceState({}, '', '/?workspace=hosting');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Master Admin Console' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Master Admin Console sections' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cloud & hosting' })).toBeTruthy();
    expect(screen.getByText(/Connect a verified platform administrator OIDC session/i)).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Cloud & Hosting OS' })).toBeNull();
  });

  it('keeps the hosting shortcut inside MAC instead of exposing an independent workspace', () => {
    window.history.replaceState({}, '', '/?workspace=hosting');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Master Admin Console' })).toBeTruthy();
    expect(screen.getByText(/verified platform administrator OIDC session/i)).toBeTruthy();
  });
});


describe('workspace navigation catalogue integrity', () => {
  it('keeps every workspace identifier unique and resolvable', async () => {
    const { workspaceGroups, findWorkspace } = await import('./WorkspaceNavigation');
    const items = workspaceGroups.flatMap(group => group.items);
    const ids = items.map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(44);
    for (const item of items) {
      expect(findWorkspace(item.id)).toBe(item);
      expect(item.label.trim().length).toBeGreaterThan(0);
      expect(item.description.trim().length).toBeGreaterThan(0);
    }
  });
});


it('workspace groups expose only valid readiness states and have stable group labels', async () => {
  const { workspaceGroups } = await import('./WorkspaceNavigation');
  const labels = workspaceGroups.map(group => group.label);
  expect(new Set(labels).size).toBe(labels.length);
  expect(workspaceGroups.every(group => group.items.length > 0)).toBe(true);
  expect(workspaceGroups.flatMap(group => group.items).every(item => ['FOUNDATION ONLY', 'NOT STARTED'].includes(item.status))).toBe(true);
});
