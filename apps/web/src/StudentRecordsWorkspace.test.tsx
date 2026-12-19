import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StudentRecordsWorkspace from './StudentRecordsWorkspace';

vi.mock('./EnrollmentWorkspace', () => ({ default: () => <div>Registrar enrolment panel</div> }));
vi.mock('./StudentEnrollmentWorkspace', () => ({ default: () => <div>Student self-registration panel</div> }));

describe('StudentRecordsWorkspace', () => {
  it('keeps registrar and learner self-registration workflows in separate tabs', () => {
    render(<StudentRecordsWorkspace request={vi.fn()} />);
    expect(screen.getByText('Registrar enrolment panel')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Student self-registration' }));
    expect(screen.getByText('Student self-registration panel')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Registrar enrolment' }));
    expect(screen.getByText('Registrar enrolment panel')).toBeTruthy();
  });
});
