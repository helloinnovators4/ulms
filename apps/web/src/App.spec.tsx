import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('ULMS application shell', () => {
  it('renders the workspace heading and foundation status', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: 'ULMS workspace' }),
    ).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain(
      'Foundation interface',
    );
  });
});
