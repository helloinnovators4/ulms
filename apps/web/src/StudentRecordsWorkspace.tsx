import { useState } from 'react';
import EnrollmentWorkspace from './EnrollmentWorkspace';
import StudentEnrollmentWorkspace from './StudentEnrollmentWorkspace';

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Tab = 'registrar' | 'student';

export default function StudentRecordsWorkspace({ request }: { request: ApiRequest }) {
  const [active, setActive] = useState<Tab>('registrar');
  return (
    <section className="space-y-5">
      <header className="workspace-heading">
        <p className="eyebrow">Student administration</p>
        <h2>Student records & enrolment</h2>
        <p>Registrar enrolment and learner self-registration are separate authenticated workflows. Tenant and role permissions are enforced by the API.</p>
      </header>
      <div className="workspace-tabs" role="tablist" aria-label="Student record sections">
        <button type="button" role="tab" aria-selected={active === 'registrar'}
          className={active === 'registrar' ? 'workspace-tab is-active' : 'workspace-tab'}
          onClick={() => setActive('registrar')}>Registrar enrolment</button>
        <button type="button" role="tab" aria-selected={active === 'student'}
          className={active === 'student' ? 'workspace-tab is-active' : 'workspace-tab'}
          onClick={() => setActive('student')}>Student self-registration</button>
      </div>
      {active === 'registrar' ? <EnrollmentWorkspace request={request} /> : <StudentEnrollmentWorkspace request={request} />}
    </section>
  );
}
