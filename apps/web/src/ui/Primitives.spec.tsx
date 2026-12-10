import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DashboardGrid, DataTable, FeedbackPanel, FormField, MetricCard, PageHeader, ProgressCard, SectionCard, SplitWorkspace, StatusBadge, WorkspaceTabs } from './Primitives';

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


describe('workspace composition primitives', () => {
  it('supports labelled tabs, arrow navigation and associated panels', () => {
    render(<WorkspaceTabs label="Student record sections" tabs={[
      { id: 'overview', label: 'Overview', content: <p>Student overview</p> },
      { id: 'enrolment', label: 'Enrolment', content: <p>Enrolment history</p> },
      { id: 'restricted', label: 'Restricted', content: <p>Not enabled</p>, disabled: true },
    ]} />);
    const overview = screen.getByRole('tab', { name: 'Overview' });
    const enrolment = screen.getByRole('tab', { name: 'Enrolment' });
    expect(overview.getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById(overview.getAttribute('aria-controls') ?? '')).toBeTruthy();
    fireEvent.keyDown(overview, { key: 'ArrowRight' });
    expect(enrolment.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Enrolment history')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Restricted' }).hasAttribute('disabled')).toBe(true);
  });

  it('renders responsive dashboard and split-workspace regions', () => {
    const { container } = render(<>
      <DashboardGrid columns={4}><MetricCard label="Students" value="120" /></DashboardGrid>
      <SplitWorkspace primary={<p>Primary content</p>} secondary={<p>Context panel</p>} />
    </>);
    expect(container.querySelector('.ulms-dashboard-grid-4')).toBeTruthy();
    expect(screen.getByText('Primary content')).toBeTruthy();
    expect(screen.getByText('Context panel')).toBeTruthy();
  });

  it('clamps progress values to a valid range', () => {
    render(<ProgressCard label="Course completion" value={140} max={100} description="Current course" />);
    expect(screen.getByRole('progressbar', { name: 'Course completion' }).getAttribute('value')).toBe('100');
    expect(screen.getByText('100%', { selector: 'span' })).toBeTruthy();
  });
});
