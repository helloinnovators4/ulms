// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MacAuthorizationPolicyConsole } from './MacAuthorizationPolicyConsole';

describe('MacAuthorizationPolicyConsole', () => {
  const fetchMock = vi.fn();
  const approvalId = '123e4567-e89b-42d3-a456-426614174000';
  beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal('fetch', fetchMock); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('does not make API requests without a verified OIDC access token', () => {
    render(<MacAuthorizationPolicyConsole />);
    expect(screen.getByText(/sign in with a verified platform administrator/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('requests approval and applies the same bounded policy payload with its approval reference', async () => {
    fetchMock.mockImplementation(async () => ({
      ok: true, status: 200, json: async () => ({ approvalId }),
    } as Response));
    render(<MacAuthorizationPolicyConsole accessToken="verified-mac-token" />);
    fireEvent.change(screen.getByLabelText('Tenant identifier'), { target: { value: 'tenant-a' } });
    fireEvent.change(screen.getByLabelText('Policy identifier'), { target: { value: 'course-read-v1' } });
    fireEvent.click(screen.getByRole('button', { name: /request independent approval/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0][0]).toBe('/api/platform/mac/authorization-policies/approvals');
    const requested = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(requested.policy).toEqual(expect.objectContaining({
      tenantId: 'tenant-a', id: 'course-read-v1', effect: 'ALLOW',
      action: 'course.read', resourceType: 'course', status: 'ACTIVE',
    }));
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer verified-mac-token');

    fireEvent.change(screen.getAllByLabelText('Approval reference')[1], { target: { value: approvalId } });
    fireEvent.click(screen.getByRole('button', { name: /apply exact approved policy/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[1][0]).toBe('/api/platform/mac/authorization-policies/apply');
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      policy: requested.policy, approvalId,
    });
    expect(await screen.findByText(/approved policy applied and audited successfully/i)).toBeTruthy();
  });

  it('submits the independent decision using the supplied approval reference', async () => {
    fetchMock.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ decided: true }) } as Response));
    render(<MacAuthorizationPolicyConsole accessToken="second-admin-token" />);
    fireEvent.change(screen.getAllByLabelText('Approval reference')[0], { target: { value: approvalId } });
    fireEvent.change(screen.getByLabelText('Decision'), { target: { value: 'REJECTED' } });
    fireEvent.click(screen.getByRole('button', { name: /record independent decision/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0][0]).toBe(`/api/platform/mac/authorization-policies/approvals/${approvalId}/decision`);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ decision: 'REJECTED' });
  });
});
