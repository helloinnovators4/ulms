import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';

afterEach(() => cleanup());

describe('ULMS application shell', () => {
  it('renders the MAC demo-data console and requires a verified session', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Demo data governance' })).toBeTruthy();
    expect(screen.getByText(/OIDC is not configured/i)).toBeTruthy();\n    expect(screen.getByText(/Sign-in integration required/i)).toBeTruthy();
  });
});
