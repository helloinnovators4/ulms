// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StudentReleasedResultsWorkspace } from './StudentReleasedResultsWorkspace';

const snapshotId = '123e4567-e89b-42d3-a456-426614174000';
const offeringId = '123e4567-e89b-42d3-a456-426614174001';
const assessmentId = '123e4567-e89b-42d3-a456-426614174002';
const enrollmentId = '123e4567-e89b-42d3-a456-426614174003';
const releaseEventId = '123e4567-e89b-42d3-a456-426614174004';
const cursorId = '123e4567-e89b-42d3-a456-426614174005';
const releasedSnapshot = {
  snapshotId, courseOfferingId: offeringId, assessmentIds: [assessmentId], assessmentCount: 1,
  gradingScheme: { gradingSchemeId: assessmentId, version: 3, name: 'Institutional scale' },
  items: [{ enrollmentId, weightedPercentage: 87.5, grade: 'A', gradePoint: 4 }],
  createdAt: '2026-11-30T10:00:00.000Z', sourceHash: 'a'.repeat(64),
  release: { releaseEventId, releaseVersion: 2, releasedAt: '2026-11-30T11:00:00.000Z' },
};
const page = { items: [releasedSnapshot], limit: 100, hasMore: false, nextCursor: null };

describe('StudentReleasedResultsWorkspace', () => {
  const fetchMock = vi.fn();
  beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal('fetch', fetchMock); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('requires an authenticated institution session and never calls the API without a token', () => {
    render(<StudentReleasedResultsWorkspace />);
    expect(screen.getByText(/sign in with the institution identity provider/i)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads and validates only released results through the authenticated self-service route', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => page });
    render(<StudentReleasedResultsWorkspace accessToken="verified-token" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.click(screen.getByRole('button', { name: /load my released results/i }));
    expect(await screen.findByText('87.50%')).toBeTruthy();
    expect(screen.getByText(/RELEASED · v2/)).toBeTruthy();
    expect(screen.getByText(/Institutional scale/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/academic/gradebook/me/released-result-history', expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer verified-token', 'X-Tenant-ID': 'tenant-a' }),
    }));
    expect(screen.queryByText(enrollmentId)).toBeNull();
  });

  it('explains that a verified student identity link is required when the account is not linked', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 404 });
    render(<StudentReleasedResultsWorkspace accessToken="verified-token" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.click(screen.getByRole('button', { name: /load my released results/i }));
    expect((await screen.findByRole('alert')).textContent).toContain(
      'No active student identity is linked to this tenant membership. Contact your institution registrar.');
  });

  it('rejects malformed or unverified result payloads without displaying academic data', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ ...page, items: [{ ...releasedSnapshot, sourceHash: 'tampered' }] }) });
    render(<StudentReleasedResultsWorkspace accessToken="verified-token" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.click(screen.getByRole('button', { name: /load my released results/i }));
    expect((await screen.findByRole('alert')).textContent).toContain(
      'The student-results response failed validation and was not displayed.');
    expect(screen.queryByText('87.50%')).toBeNull();
  });

  it('keeps cursor continuation available when a scanned page contains no released snapshots', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ items: [], limit: 100, hasMore: true, nextCursor: cursorId }) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => page });
    render(<StudentReleasedResultsWorkspace accessToken="verified-token" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.click(screen.getByRole('button', { name: /load my released results/i }));
    expect(await screen.findByText(/No released results on this page/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /load more released results/i }));
    expect(await screen.findByText('87.50%')).toBeTruthy();
    expect(fetchMock).toHaveBeenNthCalledWith(2, `/api/academic/gradebook/me/released-result-history?cursor=${cursorId}`, expect.any(Object));
  });

  it('ignores a pending response after the selected tenant changes', async () => {
    let resolveResponse!: (value: { ok: boolean; status: number; json: () => Promise<unknown> }) => void;
    fetchMock.mockReturnValueOnce(new Promise(resolve => { resolveResponse = resolve; }));
    render(<StudentReleasedResultsWorkspace accessToken="verified-token" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.click(screen.getByRole('button', { name: /load my released results/i }));
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-b' } });
    await act(async () => {
      resolveResponse({ ok: true, status: 200, json: async () => page });
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.queryByText('87.50%')).toBeNull();
    expect(screen.getByLabelText(/tenant identifier/i)).toHaveProperty('value', 'tenant-b');
  });

  it('clears previously loaded results when the authenticated account changes', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => page });
    const view = render(<StudentReleasedResultsWorkspace accessToken="verified-token-one" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.click(screen.getByRole('button', { name: /load my released results/i }));
    expect(await screen.findByText('87.50%')).toBeTruthy();
    view.rerender(<StudentReleasedResultsWorkspace accessToken="verified-token-two" />);
    expect(screen.queryByText('87.50%')).toBeNull();
  });
  it('invalidates an in-flight response synchronously when the authenticated account changes', async () => {
    let resolveResponse!: (value: { ok: boolean; status: number; json: () => Promise<unknown> }) => void;
    fetchMock.mockReturnValueOnce(new Promise(resolve => { resolveResponse = resolve; }));
    const view = render(<StudentReleasedResultsWorkspace accessToken="verified-token-one" />);
    fireEvent.change(screen.getByLabelText(/tenant identifier/i), { target: { value: 'tenant-a' } });
    fireEvent.click(screen.getByRole('button', { name: /load my released results/i }));
    view.rerender(<StudentReleasedResultsWorkspace accessToken="verified-token-two" />);
    await act(async () => {
      resolveResponse({ ok: true, status: 200, json: async () => page });
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.queryByText('87.50%')).toBeNull();
    expect(screen.queryByText(/Loaded 1 released result snapshot/)).toBeNull();
  });

});
