import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AcademicCalendarWorkspace from './AcademicCalendarWorkspace';

afterEach(() => cleanup());

describe('AcademicCalendarWorkspace', () => {
  it('shows an explicit empty state rather than invented calendar records', async () => {
    const request = vi.fn().mockResolvedValue([]);
    render(<AcademicCalendarWorkspace request={request} />);
    await waitFor(() => expect(screen.getByText('No calendars are currently available in this tenant.')).toBeTruthy());
    expect(screen.getByRole('option', { name: 'No calendar selected' })).toBeTruthy();
    expect(request).toHaveBeenCalledWith('/academic/calendars?limit=100');
  });

  it('surfaces tenant authorization failure without rendering sample data', async () => {
    const request = vi.fn().mockRejectedValue(new Error('AUTH'));
    render(<AcademicCalendarWorkspace request={request} />);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('permission'));
    expect(screen.queryByText(/Academic Year 2027/)).toBeNull();
  });
});
