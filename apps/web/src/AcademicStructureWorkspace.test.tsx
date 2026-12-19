import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
afterEach(() => cleanup());
import AcademicStructureWorkspace from './AcademicStructureWorkspace';

vi.mock('./InstitutionalResourceWorkspace', () => ({ default: () => <div>Organization resources panel</div> }));
vi.mock('./AcademicCalendarPolicyWorkspace', () => ({ default: () => <div>Calendar policy panel</div> }));
vi.mock('./AcademicCalendarWorkspace', () => ({ default: () => <div>Academic calendar panel</div> }));
vi.mock('./CurriculumWorkspace', () => ({ default: () => <div>Curriculum panel</div> }));
vi.mock('./AcademicTermDependenciesWorkspace', () => ({ default: () => <div>Term dependencies panel</div> }));

describe('AcademicStructureWorkspace', () => {
  it('switches among the academic administration panels without mixing their state', () => {
    render(<AcademicStructureWorkspace request={vi.fn()} />);
    expect(screen.getByText('Organization resources panel')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Calendars & terms' }));
    expect(screen.getByText('Academic calendar panel')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Calendar policies' }));
    expect(screen.getByText('Calendar policy panel')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Programmes & curriculum' }));
    expect(screen.getByText('Curriculum panel')).toBeTruthy();
  });

  it('requires explicit calendar and term identifiers before opening dependencies', () => {
    render(<AcademicStructureWorkspace request={vi.fn()} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Term dependencies' }));
    expect(screen.getByLabelText('Calendar ID')).toBeTruthy();
    expect(screen.getByLabelText('Term code')).toBeTruthy();
    expect(screen.queryByText('Term dependencies panel')).toBeNull();
    fireEvent.change(screen.getByLabelText('Calendar ID'), { target: { value: 'calendar-1' } });
    fireEvent.change(screen.getByLabelText('Term code'), { target: { value: 'TERM-1' } });
    fireEvent.change(screen.getByLabelText('Term name'), { target: { value: 'Term One' } });
    fireEvent.click(screen.getByRole('button', { name: 'Open term dependencies' }));
    expect(screen.getByText('Term dependencies panel')).toBeTruthy();
  });
});
