import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { fireEvent } from '@testing-library/react';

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
});
