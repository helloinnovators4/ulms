import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MacDemoDataConsole } from './MacDemoDataConsole';
import { MacAuthorizationPolicyConsole } from './MacAuthorizationPolicyConsole';
import { MacPlatformAuditConsole } from './MacPlatformAuditConsole';
import { MacPlatformGrantInventory } from './MacPlatformGrantInventory';
import { TenantDemoFixtureConsumer } from './TenantDemoFixtureConsumer';
import { MadOperationsOverview } from './MadOperationsOverview';
import { GradebookWorkspace } from './GradebookWorkspace';
import { StudentReleasedResultsWorkspace } from './StudentReleasedResultsWorkspace';
import { OidcSessionProvider, useOidcSession } from './auth/OidcSessionProvider';
import { PwaUpdatePrompt } from './PwaUpdatePrompt';
import DeviceWorkspace from './DeviceWorkspace';
import { findWorkspace, workspaceGroups, WorkspaceNavigation, type WorkspaceId } from './WorkspaceNavigation';
import { PlannedWorkspace } from './PlannedWorkspace';
import { WorkspaceTabs } from './WorkspaceTabs';
import { ModuleCatalogWorkspace } from './ModuleCatalogWorkspace';
import { StudentPortalWorkspace } from './StudentPortalWorkspace';
import FinanceWorkspace from './FinanceWorkspace';
import LibraryWorkspace from './LibraryWorkspace';
import FacultyWorkspace from './FacultyWorkspace';
import { UniversityDashboard } from './UniversityDashboard';

const AdmissionsWorkspace = lazy(() => import('./AdmissionsWorkspace'));
const AcademicStructureWorkspace = lazy(() => import('./AcademicStructureWorkspace'));
const CourseOfferingWorkspace = lazy(() => import('./CourseOfferingWorkspace'));
const LearningWorkspace = lazy(() => import('./LearningWorkspace'));
const AcademicTimetableWorkspace = lazy(() => import('./AcademicTimetableWorkspace'));
const StudentRecordsWorkspace = lazy(() => import('./StudentRecordsWorkspace'));
const AuthenticatedNotificationsWorkspace = lazy(() => import('./AuthenticatedNotificationsWorkspace'));
const AIEducationProductsWorkspace = lazy(() => import('./AIEducationProductsWorkspace'));

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> };

function workspaceFromLocation(): WorkspaceId {
  const requested = new URLSearchParams(window.location.search).get('workspace');
  return workspaceGroups.flatMap(group => group.items).some(item => item.id === requested)
    ? requested as WorkspaceId
    : 'home';
}

function AuthenticatedApp() {
  const session = useOidcSession();
  const request = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    if (!session.accessToken) throw new Error('A verified authenticated session is required to access ULMS data.');
    const configuredApiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
    const apiBase = configuredApiBase ? (configuredApiBase.endsWith('/') ? configuredApiBase.slice(0, -1) : configuredApiBase) : '/api';
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${session.accessToken}`);
    headers.set('Accept', 'application/json');
    const response = await fetch(apiBase + path, {
      ...init,
      headers,
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
    });
    if (response.status === 401 || response.status === 403) throw new Error('AUTH');
    if (!response.ok) throw new Error('API');
    return response.json() as Promise<T>;
  }, [session.accessToken]);
  const streamAgentEvents = useCallback(async (
    path: string,
    signal: AbortSignal,
    onEvent: (id: string, data: unknown) => void,
  ): Promise<void> => {
    const configuredApiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
    const headers = new Headers({ Accept: 'text/event-stream' });
    const apiBase = configuredApiBase ? (configuredApiBase.endsWith('/') ? configuredApiBase.slice(0, -1) : configuredApiBase) : '/api';
    if (session.accessToken) headers.set('Authorization', `Bearer ${session.accessToken}`);
    const response = await fetch(apiBase + path, {
      method: 'GET', headers, signal, credentials: 'omit', cache: 'no-store', redirect: 'error',
    });
    if (response.status === 401 || response.status === 403) throw new Error('AUTH');
    if (!response.ok || !response.body) throw new Error('STREAM');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const maxEventBytes = 131072;
    let buffer = '';
    let eventId = '';
    let eventName = 'message';
    let dataBytes = 0;
    let dataLines: string[] = [];
    const dispatch = () => {
      if (dataLines.length && eventName === 'message') onEvent(eventId, JSON.parse(dataLines.join(String.fromCharCode(10))));
      eventId = '';
      eventName = 'message';
      dataBytes = 0;
      dataLines = [];
    };
    const consumeLine = (raw: string) => {
      const line = raw.endsWith(String.fromCharCode(13)) ? raw.slice(0, -1) : raw;
      if (!line) { dispatch(); return; }
      if (line.startsWith(':')) return;
      const separator = line.indexOf(':');
      const field = separator < 0 ? line : line.slice(0, separator);
      let value = separator < 0 ? '' : line.slice(separator + 1);
      if (value.startsWith(' ')) value = value.slice(1);
      if (field === 'id') {
        if (value.length > 256) throw new Error('STREAM');
        eventId = value;
      } else if (field === 'event') eventName = value;
      else if (field === 'data') {
        dataBytes += new TextEncoder().encode(value).byteLength;
        if (dataBytes > maxEventBytes) throw new Error('STREAM');
        dataLines.push(value);
      }
    };
    try {
      while (!signal.aborted) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        if (new TextEncoder().encode(buffer).byteLength > maxEventBytes) throw new Error('STREAM');
        let newline: number;
        while ((newline = buffer.indexOf(String.fromCharCode(10))) >= 0) {
          consumeLine(buffer.slice(0, newline));
          buffer = buffer.slice(newline + 1);
        }
      }
      buffer += decoder.decode();
      if (buffer) consumeLine(buffer);
      dispatch();
    } finally {
      reader.releaseLock();
    }
  }, [session.accessToken]);
  const [workspace, setWorkspace] = useState<WorkspaceId>(workspaceFromLocation);
  const [openTabs, setOpenTabs] = useState<WorkspaceId[]>(() => [workspaceFromLocation()]);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(() => (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
  const [installStatus, setInstallStatus] = useState<'idle' | 'accepted' | 'dismissed' | 'unavailable'>('idle');

  useEffect(() => {
    const onInstall = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setInstallPrompt(null); setInstallStatus('accepted'); };
    window.addEventListener('beforeinstallprompt', onInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt || installing || installed) return;
    setInstalling(true);
    const promptEvent = installPrompt;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      setInstallPrompt(null);
      setInstallStatus(choice.outcome);
    } catch {
      setInstallPrompt(null);
      setInstallStatus('unavailable');
    } finally {
      setInstalling(false);
    }
  }

  useEffect(() => {
    const restoreWorkspace = () => {
      const restored = workspaceFromLocation();
      setWorkspace(restored);
      setOpenTabs(current => current.includes(restored) ? current : [...current, restored]);
    };
    window.addEventListener('popstate', restoreWorkspace);
    return () => window.removeEventListener('popstate', restoreWorkspace);
  }, []);

  const selectWorkspace = (next: WorkspaceId) => {
    if (next === workspace) return;
    setWorkspace(next);
    setOpenTabs(current => current.includes(next) ? current : [...current, next]);
    const url = new URL(window.location.href);
    url.searchParams.set('workspace', next);
    window.history.pushState({ workspace: next }, '', url.pathname + url.search + url.hash);
  };

  const closeWorkspace = (closing: WorkspaceId) => {
    if (openTabs.length <= 1) return;
    const remaining = openTabs.filter(id => id !== closing);
    setOpenTabs(remaining);
    if (workspace === closing) {
      const next = remaining[Math.min(openTabs.indexOf(closing), remaining.length - 1)];
      setWorkspace(next);
      const url = new URL(window.location.href);
      url.searchParams.set('workspace', next);
      window.history.pushState({ workspace: next }, '', url.pathname + url.search + url.hash);
    }
  };

  let activeWorkspace;
  switch (workspace) {
    case 'home': activeWorkspace = <UniversityDashboard onNavigate={selectWorkspace} />; break;
    case 'module-catalog': activeWorkspace = <ModuleCatalogWorkspace onNavigate={selectWorkspace} />; break;
    case 'mac': activeWorkspace = <MacDemoDataConsole accessToken={session.accessToken} />; break;
    case 'policies': activeWorkspace = <MacAuthorizationPolicyConsole accessToken={session.accessToken} />; break;
    case 'audit': activeWorkspace = <MacPlatformAuditConsole accessToken={session.accessToken} />; break;
    case 'grants': activeWorkspace = <MacPlatformGrantInventory accessToken={session.accessToken} />; break;
    case 'tenant': activeWorkspace = <TenantDemoFixtureConsumer accessToken={session.accessToken} />; break;
    case 'mad': activeWorkspace = <MadOperationsOverview accessToken={session.accessToken} />; break;
    case 'admissions': activeWorkspace = <AdmissionsWorkspace request={request} />; break;
    case 'academic-structure': activeWorkspace = <AcademicStructureWorkspace request={request} />; break;
    case 'courses': activeWorkspace = <CourseOfferingWorkspace request={request} />; break;
    case 'learning-content': activeWorkspace = <LearningWorkspace request={request} />; break;
    case 'timetable-attendance': activeWorkspace = <AcademicTimetableWorkspace request={request} />; break;
    case 'student-records': activeWorkspace = <StudentRecordsWorkspace request={request} />; break;
    case 'gradebook': activeWorkspace = <GradebookWorkspace accessToken={session.accessToken} />; break;
    case 'student-results': activeWorkspace = <StudentReleasedResultsWorkspace accessToken={session.accessToken} />; break;
    case 'student-portal': activeWorkspace = <StudentPortalWorkspace onNavigate={selectWorkspace} />; break;
    case 'faculty-portal': activeWorkspace = <FacultyWorkspace onNavigate={(view) => selectWorkspace(view === 'learning' ? 'learning-content' : view === 'assessment' ? 'assessments' : view === 'calendar' || view === 'organizations' ? 'academic-structure' : view === 'students' ? 'student-records' : view === 'records' ? 'transcripts' : view)} />; break;
    case 'finance': activeWorkspace = <FinanceWorkspace request={request} />; break;
    case 'library': activeWorkspace = <LibraryWorkspace request={request} />; break;
    case 'notifications': activeWorkspace = <AuthenticatedNotificationsWorkspace request={request} />; break;
    case 'ai-education': activeWorkspace = <AIEducationProductsWorkspace request={request} stream={streamAgentEvents} />; break;
    case 'devices': activeWorkspace = <DeviceWorkspace installAvailable={Boolean(installPrompt)} installed={installed} installStatus={installStatus} installing={installing} onInstall={installApp} />; break;
    case 'hosting': activeWorkspace = <MacDemoDataConsole accessToken={session.accessToken} initialSection="hosting" />; break;
    default: activeWorkspace = <PlannedWorkspace item={findWorkspace(workspace)} />;
  }

  return (
    <>
      <PwaUpdatePrompt />
      <a className="skip-to-workspace" href="#workspace-main">Skip to workspace</a>
      <header className="app-topbar">
        <a className="app-brand" href="#workspace-main" aria-label="ULMS home">
          <span className="app-brand-mark" aria-hidden="true">U</span>
          <span><strong>ULMS</strong><small>University platform</small></span>
        </a>
        <div className="app-topbar-context">
          <span className="app-platform-label">Unified learning & institutional services</span>
          {session.error && <span className="session-error" role="alert">{session.error}</span>}
        </div>
        <div className="app-session-actions">
          <span className="session-state">{session.status === 'authenticated' ? 'Authenticated session' : 'Institution access'}</span>
          {session.status === 'authenticated'
            ? <button type="button" onClick={session.signOut}>Sign out</button>
            : <button type="button" onClick={() => void session.signIn()} disabled={session.status === 'signing-in' || session.status === 'unconfigured'}>
                {session.status === 'signing-in' ? 'Redirecting…' : 'Sign in'}
              </button>}
        </div>
      </header>
      {session.status === 'unconfigured' &&
        <div className="app-config-alert" role="status">OIDC is not configured. Set the public VITE_OIDC_ISSUER and VITE_OIDC_CLIENT_ID settings.</div>}
      <div className="app-layout">
        <WorkspaceNavigation active={workspace} onSelect={selectWorkspace} />
        <div className="app-main" id="workspace-main" tabIndex={-1}>
          <WorkspaceTabs openTabs={openTabs} active={workspace} onSelect={selectWorkspace} onClose={closeWorkspace} />
          <div id="workspace-tabpanel" role="tabpanel" aria-labelledby={'workspace-tab-' + workspace} tabIndex={-1}>
            <Suspense fallback={<div className="workspace-loading" role="status">Loading workspace…</div>}>
              {activeWorkspace}
            </Suspense>
          </div>
        </div>
      </div>
    </>
  );
}

export function App() {
  return <OidcSessionProvider><AuthenticatedApp /></OidcSessionProvider>;
}

export default App;
