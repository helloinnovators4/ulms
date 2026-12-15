import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { fireEvent } from '@testing-library/react';

beforeEach(() => window.history.replaceState({}, '', '/'));
afterEach(() => cleanup());

describe('ULMS application shell', () => {
  it('renders the MAC demo-data console and requires a verified session', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Demo data governance' })).toBeTruthy();
    expect(screen.getByText(/OIDC is not configured/i)).toBeTruthy();
    expect(screen.getByText(/Sign-in integration required/i)).toBeTruthy();
  });

  it('navigates between MAC, tenant fixtures and the read-only MAD overview', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /tenant test workspace/i }));
    expect(screen.getByRole('heading', { name: 'Tenant test fixtures' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /master admin dashboard/i }));
    expect(screen.getByRole('heading', { name: 'Platform operations overview' })).toBeTruthy();
    expect(screen.getByText(/active grant and recent MFA/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /master admin console/i }));
    expect(screen.getByRole('heading', { name: 'Demo data governance' })).toBeTruthy();
  });

  it('navigates to the authenticated student released-results workspace', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /my released results/i }));
    expect(screen.getByRole('heading', { name: 'My released results' })).toBeTruthy();
    expect(screen.getByText(/sign in with the institution identity provider/i)).toBeTruthy();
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

  it('finds workspaces by capability description and clears search with Escape', () => {
    render(<App />);
    const search = screen.getByRole('searchbox', { name: /filter workspaces/i });
    fireEvent.change(search, { target: { value: 'weighted results' } });
    expect(screen.getByRole('button', { name: /grades & results workspace/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /library & digital resources/i })).toBeNull();
    expect(screen.getByText(/1 of 38 workspaces/)).toBeTruthy();
    fireEvent.keyDown(search, { key: 'Escape' });
    expect(screen.getByRole('button', { name: /library & digital resources/i })).toBeTruthy();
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
    expect(screen.getByRole('heading', { name: 'Demo data governance' })).toBeTruthy();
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
  it('prepares Vercel deployment without provider credentials and reports API/runtime blockers', () => {
    window.history.replaceState({}, '', '/?workspace=hosting');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Cloud & Hosting OS' })).toBeTruthy();
    expect(screen.getByText(/No external deployment has been triggered/i)).toBeTruthy();
    expect(screen.getByText(/The API package currently has no start:prod script/i)).toBeTruthy();
    expect(screen.getByText(/never expose it as a VITE_ variable/i)).toBeTruthy();
  });

  it('switches provider profiles and validates HTTPS application configuration', () => {
    window.history.replaceState({}, '', '/?workspace=hosting');
    render(<App />);
    fireEvent.change(screen.getByLabelText(/Hosting provider/i), { target: { value: 'bluehost' } });
    expect(screen.getByText(/Node.js application hosting depends on the selected Bluehost plan/i)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Public application URL/i), { target: { value: 'http://lms.example.edu' } });
    expect(screen.getByText('Public application domain uses HTTPS')).toBeTruthy();
    expect(screen.getAllByText('Blocked').length).toBeGreaterThan(0);
  });
});
