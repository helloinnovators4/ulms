// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { TenantDemoFixtureConsumer } from './TenantDemoFixtureConsumer';

const datasetId = '123e4567-e89b-42d3-a456-426614174000';
const fixture = {
  datasetId, name: 'ULMS autonomous test fixtures', description: 'Fictional data', environment: 'TEST',
  records: [{ fixtureId: 'demo-student-001', entityType: 'student', demoOnly: true,
    displayName: 'Avery Example', attributes: { studentNumber: 'DEMO-STU-001' } }],
};

describe('TenantDemoFixtureConsumer', () => {
  const fetchMock = vi.fn();
  beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal('fetch', fetchMock); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('does not call the API without a verified OIDC session', () => {
    render(<TenantDemoFixtureConsumer />);
    expect(screen.getByText(/sign in with the institution identity provider/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the tenant selector and bearer token to the read-only consumer', async () => {
    fetchMock.mockResolvedValue({
      ok: true, status: 200, json: async () => fixture,
    });
    render(<TenantDemoFixtureConsumer accessToken="verified-token" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.change(screen.getByLabelText(/mac demo dataset identifier/i), { target: { value: datasetId } });
    fireEvent.click(screen.getByRole('button', { name: /load tenant fixtures/i }));
    expect(await screen.findByText(/Avery Example/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(`/api/tenant/demo-fixtures/${datasetId}`, expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer verified-token', 'X-Tenant-ID': 'tenant-a' }),
    }));
    expect(screen.getByText(/no institutional records were created or changed/i)).toBeTruthy();
  });

  it('does not render fixture contents when the API denies tenant membership or policy', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403 });
    render(<TenantDemoFixtureConsumer accessToken="verified-token" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.change(screen.getByLabelText(/mac demo dataset identifier/i), { target: { value: datasetId } });
    fireEvent.click(screen.getByRole('button', { name: /load tenant fixtures/i }));
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Tenant membership or demo-fixture consumption permission was not verified.');
    expect(screen.queryByText(/Avery Example/)).toBeNull();
  });
});
