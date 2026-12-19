import { useEffect, useState } from 'react';
import AcademicCalendarPolicyWorkspace from './AcademicCalendarPolicyWorkspace';
import AcademicCalendarWorkspace from './AcademicCalendarWorkspace';
import AcademicTermDependenciesWorkspace from './AcademicTermDependenciesWorkspace';
import CurriculumWorkspace from './CurriculumWorkspace';
import InstitutionalResourceWorkspace from './InstitutionalResourceWorkspace';

type ApiRequest = <T>(path: string, init?: RequestInit) => Promise<T>;
type Tab = 'resources' | 'calendars' | 'calendar-policies' | 'curriculum' | 'term-dependencies';

const tabs: { id: Tab; label: string }[] = [
  { id: 'resources', label: 'Organization & resources' },
  { id: 'calendars', label: 'Calendars & terms' },
  { id: 'calendar-policies', label: 'Calendar policies' },
  { id: 'curriculum', label: 'Programmes & curriculum' },
  { id: 'term-dependencies', label: 'Term dependencies' }
];

export default function AcademicStructureWorkspace({ request }: { request: ApiRequest }) {
  const [active, setActive] = useState<Tab>('resources');
  const [calendarId, setCalendarId] = useState('');
  const [termCode, setTermCode] = useState('');
  const [termName, setTermName] = useState('');
  const [termStatus, setTermStatus] = useState('scheduled');
  const [openDependencies, setOpenDependencies] = useState(false);

  useEffect(() => {
    setActive('resources');
    setCalendarId('');
    setTermCode('');
    setTermName('');
    setTermStatus('scheduled');
    setOpenDependencies(false);
  }, [request]);

  return (
    <section className="academic-workspace">
      <header className="academic-workspace-header">
        <p className="eyebrow">Academic administration</p>
        <h2>Academic structure & curriculum</h2>
        <p>Manage institutional resources, academic calendars and terms, calendar policies, programme curricula and term dependencies. Each panel reads from authenticated tenant APIs; unavailable services are shown explicitly.</p>
      </header>
      <div className="workspace-tabs" role="tablist" aria-label="Academic administration sections">
        {tabs.map(tab => (
          <div key={tab.id} className={active === tab.id ? 'workspace-tab is-active' : 'workspace-tab'}>
            <button type="button" role="tab" aria-selected={active === tab.id}
              onClick={() => { setActive(tab.id); setOpenDependencies(false); }}>{tab.label}</button>
          </div>
        ))}
      </div>
      {active === 'resources' && <InstitutionalResourceWorkspace request={request} />}
      {active === 'calendars' && <AcademicCalendarWorkspace request={request} />}
      {active === 'calendar-policies' && <AcademicCalendarPolicyWorkspace request={request} />}
      {active === 'curriculum' && <CurriculumWorkspace request={request} />}
      {active === 'term-dependencies' && (
        <div className="academic-workspace-panel">
          {!openDependencies ? (
            <form className="academic-form-grid" onSubmit={event => { event.preventDefault(); setOpenDependencies(true); }}>
              <p className="academic-form-help">Open the dependency register for a calendar term. Calendar IDs and term codes must come from an authorized institutional calendar record.</p>
              <label>Calendar ID<input value={calendarId} onChange={event => setCalendarId(event.target.value)} required /></label>
              <label>Term code<input value={termCode} onChange={event => setTermCode(event.target.value)} required /></label>
              <label>Term name<input value={termName} onChange={event => setTermName(event.target.value)} required /></label>
              <label>Term status<select value={termStatus} onChange={event => setTermStatus(event.target.value)}><option value="scheduled">Scheduled</option><option value="active">Active</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
              <button type="submit" className="academic-primary-button">Open term dependencies</button>
            </form>
          ) : (
            <AcademicTermDependenciesWorkspace request={request} calendarId={calendarId.trim()} termCode={termCode.trim()}
              termName={termName.trim()} termStatus={termStatus} onClose={() => setOpenDependencies(false)} />
          )}
        </div>
      )}
    </section>
  );
}
