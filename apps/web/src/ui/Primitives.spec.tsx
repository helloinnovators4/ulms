import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DataTable, FeedbackPanel, FormField, MetricCard, PageHeader, SectionCard, StatusBadge } from './Primitives';

afterEach(() => cleanup());

describe('shared ULMS UI primitives', () => {
  it('renders consistent page and section hierarchy', () => {
    render(
      <>
        <PageHeader eyebrow="Academic" title="Course workspace" description="Manage course activity." />
        <SectionCard title="Current term" description="Term summary"><p>Semester one</p></SectionCard>
      </>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Course workspace' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Current term' })).toBeTruthy();
    expect(screen.getByText('Semester one')).toBeTruthy();
  });

  it('renders metric values and semantic status variants', () => {
    render(<><MetricCard label="Active courses" value="12" context="Across this term" /><StatusBadge variant="success">Published</StatusBadge></>);
    expect(screen.getByText('12')).toBeTruthy();
    expect(screen.getByText('Published').className).toContain('ulms-status-success');
  });

  it('announces errors and permission denials assertively', () => {
    render(<FeedbackPanel kind="denied" title="Access denied" message="You do not have permission." />);
    expect(screen.getByRole('alert')).toBeTruthy();
  });

  it('connects form labels, hints and validation errors to the input', () => {
    render(<FormField id="email" label="Institution email" hint="Use your institutional address." error="Email is required." required>
      <input type="email" />
    </FormField>);
    const input = screen.getByRole('textbox', { name: /institution email/i });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const describedBy = input.getAttribute('aria-describedby') ?? '';
    expect(describedBy).toContain(document.querySelector('.ulms-field-hint')?.id);
    expect(describedBy).toContain(document.querySelector('.ulms-field-error')?.id);
  });

  it('renders accessible data tables and empty states', () => {
    render(<DataTable caption="Course list" columns={[{ key: 'name', header: 'Course', render: row => row.name }]} rows={[] as Array<{ id: string; name: string }>} rowKey={row => row.id} />);
    expect(screen.getByRole('table', { name: 'Course list' })).toBeTruthy();
    expect(screen.getByText('No records are available.')).toBeTruthy();
  });
});
