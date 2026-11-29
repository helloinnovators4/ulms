// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MacDemoDataConsole } from './MacDemoDataConsole';

const dataset = {
  datasetId: '123e4567-e89b-42d3-a456-426614174000',
  name: 'ULMS autonomous test fixtures',
  description: 'Fictional, deterministic test data',
  environment: 'TEST' as const,
  records: [{
    fixtureId: 'demo-institution-001', entityType: 'institution' as const,
    demoOnly: true as const, displayName: 'Northstar Demo Institute', attributes: { code: 'DEMO-NORTHSTAR' },
  }],
};

function response(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response);
}

describe('MacDemoDataConsole', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('does not request or persist credentials when no verified OIDC session is supplied', () => {
    render(<MacDemoDataConsole />);
    expect(screen.getByText(/sign-in integration required/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the inventory with the in-memory bearer token and shows metadata only', async () => {
    fetchMock.mockImplementation(() => response([{
      datasetId: dataset.datasetId, name: dataset.name, enabled: false, hidden: true, recordCount: 4,
    }]));
    render(<MacDemoDataConsole accessToken="verified-session-token" />);
    expect(await screen.findByText(dataset.name)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/platform/mac/demo-data', expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer verified-session-token' }),
    }));
  });

  it('loads the synthetic template, obtains independent approval, then executes creation', async () => {
    fetchMock
      .mockImplementationOnce(() => response([]))
      .mockImplementationOnce(() => response(dataset))
      .mockImplementationOnce(() => response({ approvalId: '123e4567-e89b-42d3-a456-426614174001' }))
      .mockImplementationOnce(() => response({ decided: true }))
      .mockImplementationOnce(() => response({ created: true }))
      .mockImplementationOnce(() => response([]));

    render(<MacDemoDataConsole accessToken="verified-session-token" />);
    const loadButton = await screen.findByRole('button', { name: /load fixture template/i });
    await waitFor(() => expect(loadButton.hasAttribute('disabled')).toBe(false));
    fireEvent.click(loadButton);
    expect(await screen.findByText('Northstar Demo Institute')).toBeTruthy();
    const requestButton = screen.getByRole('button', { name: /request approval to create dataset/i });
    await waitFor(() => expect(requestButton.hasAttribute('disabled')).toBe(false));
    fireEvent.click(requestButton);
    expect(await screen.findByText(/a different authorized platform administrator must decide/i)).toBeTruthy();
    const approveButton = screen.getByRole('button', { name: /approve as second administrator/i });
    await waitFor(() => expect(approveButton.hasAttribute('disabled')).toBe(false));
    fireEvent.click(approveButton);
    expect(await screen.findByText(/approval granted by the second administrator/i)).toBeTruthy();
    const executeButton = screen.getByRole('button', { name: /execute approved operation/i });
    await waitFor(() => expect(executeButton.hasAttribute('disabled')).toBe(false));
    fireEvent.click(executeButton);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(6));
    expect(fetchMock.mock.calls[2][1]).toEqual(expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ action: 'create', datasetId: dataset.datasetId, dataset }),
    }));
    expect(fetchMock.mock.calls[4][1]).toEqual(expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ dataset, approvalId: '123e4567-e89b-42d3-a456-426614174001' }),
    }));
  });
});
