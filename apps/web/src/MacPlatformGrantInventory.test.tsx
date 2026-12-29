// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MacPlatformGrantInventory } from './MacPlatformGrantInventory';

describe('MacPlatformGrantInventory', () => {
  const fetchMock = vi.fn();
  const item = {
    actorId: 'admin-42', permission: 'platform.grant.manage', status: 'ACTIVE',
    validFrom: '2026-12-01T00:00:00.000Z', validUntil: '2027-12-01T00:00:00.000Z',
    grantedBy: 'root-admin', grantReference: '123e4567-e89b-42d3-a456-426614174000',
  };
  beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal('fetch', fetchMock); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('fails closed without an authenticated platform session', () => {
    render(<MacPlatformGrantInventory />);
    expect(screen.getByText(/verified platform administrator session/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads only validated API grant records and filters the current page', async () => {
    fetchMock.mockResolvedValue({
      ok: true, status: 200, json: async () => ({ items: [item], nextCursor: null }),
    } as Response);
    render(<MacPlatformGrantInventory accessToken="verified-admin-token" />);
    expect(await screen.findByText('platform.grant.manage')).toBeTruthy();
    expect(fetchMock.mock.calls[0][0]).toBe('/api/platform/mac/grants?limit=25');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer verified-admin-token');
    fireEvent.change(screen.getByPlaceholderText(/permission, administrator or reference/i), { target: { value: 'not-present' } });
    expect(screen.getByText(/no grants match the current page filters/i)).toBeTruthy();
  });

  it('refreshes the grant inventory through a new authenticated read', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ items: [item], nextCursor: null }) } as Response);
    render(<MacPlatformGrantInventory accessToken="verified-admin-token" />);
    expect(await screen.findByText('platform.grant.manage')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /refresh platform grant inventory/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe('Bearer verified-admin-token');
  });

  it('does not render records when the API returns an invalid inventory page', async () => {
    fetchMock.mockResolvedValue({
      ok: true, status: 200, json: async () => ({ items: [{ actorId: 'admin' }], nextCursor: null }),
    } as Response);
    render(<MacPlatformGrantInventory accessToken="verified-admin-token" />);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/unavailable/i));
    expect(screen.queryByText('admin')).toBeNull();
  });
});
