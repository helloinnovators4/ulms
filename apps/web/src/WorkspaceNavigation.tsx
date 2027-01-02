import { useMemo, useState } from 'react';

export type WorkspaceId =
  | 'home' | 'mac' | 'policies' | 'audit' | 'grants' | 'tenant' | 'mad' | 'tenant-management' | 'identity-access' | 'gradebook' | 'student-results'
  | 'admissions' | 'student-records' | 'academic-structure' | 'courses' | 'learning-content'
  | 'assessments' | 'transcripts' | 'timetable-attendance' | 'communications' | 'notifications'
  | 'finance' | 'staff' | 'library' | 'student-services' | 'research' | 'quality'
  | 'facilities' | 'reporting' | 'search' | 'records-management' | 'hosting' | 'ai-gateway'
  | 'agents' | 'ai-education' | 'marketplace' | 'developer' | 'partners' | 'devices' | 'tenant-lifecycle' | 'billing' | 'module-catalog' | 'student-portal' | 'faculty-portal';

export type WorkspaceItem = {
  id: WorkspaceId;
  label: string;
  code: string;
  status: 'FOUNDATION ONLY' | 'NOT STARTED';
  description: string;
};

export const workspaceGroups: Array<{ label: string; items: WorkspaceItem[] }> = [
  { label: 'University overview', items: [
    { id: 'home', label: 'University dashboard', code: 'ULMS HOME', status: 'FOUNDATION ONLY', description: 'Unified overview of module delivery, core workspaces, institutional announcements, activity and platform status.' },
  ]},
  { label: 'Platform control', items: [
    { id: 'module-catalog', label: '91-module catalogue', code: 'CATALOG v0.1.0', status: 'FOUNDATION ONLY', description: 'Canonical atomic module inventory, dependencies, workstream ownership, delivery status and acceptance criteria.' },
    { id: 'tenant-management', label: 'Institutional identity & tenants', code: 'DOC-049', status: 'FOUNDATION ONLY', description: 'Institutional identity, tenant registration, verified membership context and tenant lifecycle governance.' },
    { id: 'identity-access', label: 'Identity & access management', code: 'DOC-050', status: 'FOUNDATION ONLY', description: 'Authentication, account and session lifecycle, role-based and attribute-based authorization, MFA and access policy.' },
    { id: 'mac', label: 'Master Admin Console', code: 'DOC-070', status: 'FOUNDATION ONLY', description: 'Privileged platform configuration, tenant governance, security policies, integrations and demo-data controls.' },
    { id: 'policies', label: 'Authorization policies', code: 'DOC-050 / DOC-070', status: 'FOUNDATION ONLY', description: 'Governed tenant policy inspection and platform policy approval workflows.' },
    { id: 'audit', label: 'Platform audit events', code: 'DOC-070', status: 'FOUNDATION ONLY', description: 'Privileged platform audit evidence and integrity-verified audit reads.' },
    { id: 'grants', label: 'Platform administrator grants', code: 'DOC-070', status: 'FOUNDATION ONLY', description: 'Read-only, audited inventory of privileged platform administrator grants.' },
    { id: 'tenant', label: 'Tenant test workspace', code: 'Test utility', status: 'FOUNDATION ONLY', description: 'Read-only tenant-scoped synthetic fixture consumer for isolated TEST and SANDBOX data.' },
    { id: 'mad', label: 'Master Admin Dashboard', code: 'DOC-071', status: 'FOUNDATION ONLY', description: 'Read-only operational visibility into platform grants, approvals, memberships and demo-data governance.' },
  ]},
  { label: 'Academic journey', items: [
    { id: 'admissions', label: 'Admissions & applicants', code: 'DOC-051', status: 'FOUNDATION ONLY', description: 'Tenant-scoped intake configuration, applicant self-service, application review, decisions and admissions-to-student handoff; full lifecycle acceptance remains in progress.' },
    { id: 'student-records', label: 'Student records & enrolment', code: 'DOC-052', status: 'FOUNDATION ONLY', description: 'Student identity and records, registrar enrolment and learner self-registration; complete API lifecycle and live acceptance remain in progress.' },
    { id: 'academic-structure', label: 'Academic structure & curriculum', code: 'DOC-053', status: 'FOUNDATION ONLY', description: 'Tenant-scoped organization resources, calendar policies, programme/curriculum and term dependency views; full calendar lifecycle and live acceptance remain in progress.' },
    { id: 'courses', label: 'Courses & learning', code: 'DOC-054', status: 'FOUNDATION ONLY', description: 'Course catalogue and course-offering workspace with calendar and organizational references; backend parity and live acceptance remain in progress.' },
    { id: 'learning-content', label: 'Learning content & resources', code: 'DOC-055', status: 'FOUNDATION ONLY', description: 'Authenticated learning workspace supports student course spaces and assignment discovery/submission plus instructor assignment creation, publication and feedback; content library, file delivery, attendance, discussions and live acceptance remain outstanding.' },
    { id: 'assessments', label: 'Assessment & examinations', code: 'DOC-056', status: 'FOUNDATION ONLY', description: 'Assessment setup, examination operations, moderation and publication.' },
    { id: 'gradebook', label: 'Grades & results workspace', code: 'DOC-057', status: 'FOUNDATION ONLY', description: 'Grade entry, moderation, weighted results, release governance and academic history.' },
    { id: 'transcripts', label: 'Transcripts', code: 'DOC-057', status: 'FOUNDATION ONLY', description: 'GPA/CGPA, programme credit aggregation, transcript generation, issuance and verification.' },
    { id: 'timetable-attendance', label: 'Timetabling & attendance', code: 'DOC-058', status: 'FOUNDATION ONLY', description: 'Tenant-scoped timetable draft creation, editing and publication with weekly room, staff and cohort conflict detection are implemented; authoritative resource registry validation, term dependency integration, attendance, lifecycle history and live acceptance remain outstanding.' },
    { id: 'student-results', label: 'My released results', code: 'DOC-052 / DOC-057', status: 'FOUNDATION ONLY', description: 'Authenticated student self-service for identity-bound, institutionally released results.' },
    { id: 'student-portal', label: 'Student portal', code: 'ROLE WORKSPACE', status: 'FOUNDATION ONLY', description: 'Learner-facing entry point for released results, enrolment and student services; destinations retain explicit readiness.' },
    { id: 'faculty-portal', label: 'Faculty workspace', code: 'ROLE WORKSPACE', status: 'FOUNDATION ONLY', description: 'Faculty navigation across teaching, assessment, academic responsibilities and existing staff services; full faculty lifecycle and live acceptance remain in progress.' },
  ]},
  { label: 'University operations', items: [
    { id: 'communications', label: 'Communication & collaboration', code: 'DOC-059', status: 'NOT STARTED', description: 'Institutional notices, announcements, messaging and collaboration.' },
    { id: 'finance', label: 'Finance & payments', code: 'DOC-060', status: 'FOUNDATION ONLY', description: 'A dedicated authenticated finance workspace and client-side response validation are present for fee schedules and student-ledger views; fee-schedule/ledger API integration, payment execution, reconciliation and live institutional acceptance remain outstanding.' },
    { id: 'staff', label: 'Staff & faculty', code: 'DOC-061', status: 'FOUNDATION ONLY', description: 'Staff profile UI foundation exists, but the companion authenticated people-profile API and staff-resource provisioning are not yet integrated; directory search, identity provisioning, employment lifecycle, appointments and faculty administration remain outstanding.' },
    { id: 'library', label: 'Library & digital resources', code: 'DOC-062', status: 'FOUNDATION ONLY', description: 'Tenant-scoped library catalogue search and record creation are integrated; circulation, lending, returns, holds and digital collection delivery remain unimplemented.' },
    { id: 'student-services', label: 'Student services & support', code: 'DOC-063', status: 'NOT STARTED', description: 'Student support cases, services, wellbeing referrals and service workflows.' },
    { id: 'research', label: 'Research administration', code: 'DOC-064', status: 'NOT STARTED', description: 'Research projects, proposals, grants, ethics and institutional research records.' },
    { id: 'quality', label: 'Quality & accreditation', code: 'DOC-065', status: 'NOT STARTED', description: 'Quality assurance, programme review, accreditation evidence and improvement plans.' },
    { id: 'facilities', label: 'Facilities & assets', code: 'DOC-066', status: 'NOT STARTED', description: 'Facilities, rooms, assets, maintenance and resource allocation.' },
    { id: 'reporting', label: 'Analytics & reporting', code: 'DOC-067', status: 'NOT STARTED', description: 'Institutional, academic, operational and management reporting.' },
    { id: 'notifications', label: 'Notifications & messaging', code: 'DOC-068', status: 'FOUNDATION ONLY', description: 'Authenticated tenant-scoped in-app inbox, read state and persisted notification creation; external delivery channels and preferences remain unimplemented.' },
    { id: 'search', label: 'Search & discovery', code: 'DOC-069', status: 'NOT STARTED', description: 'Cross-workspace search, discovery, filtering and relevance.' },
    { id: 'records-management', label: 'Records management', code: 'Cross-cutting', status: 'NOT STARTED', description: 'Institutional records, document lifecycle, retention, legal hold and controlled export.' },
  ]},
  { label: 'Platform ecosystem', items: [
    { id: 'hosting', label: 'Cloud & Hosting OS', code: 'DOC-072', status: 'NOT STARTED', description: 'Hosting orchestration, environments, deployments and infrastructure lifecycle.' },
    { id: 'ai-gateway', label: 'AI Gateway', code: 'DOC-073', status: 'NOT STARTED', description: 'Governed AI provider access, routing, policy and usage controls.' },
    { id: 'agents', label: 'Governed agents & automation', code: 'DOC-074', status: 'NOT STARTED', description: 'Governed autonomous agents, workflows, approvals and execution controls.' },
    { id: 'ai-education', label: 'AI education products', code: 'AI PRODUCT SUITE', status: 'FOUNDATION ONLY', description: 'Ten focused AI education experiences using the authenticated, tenant-scoped ULMS agent runtime; specialist orchestration and acceptance remain in progress.' },
    { id: 'marketplace', label: 'Marketplace & extensions', code: 'DOC-075', status: 'NOT STARTED', description: 'Extension discovery, validation, distribution and lifecycle governance.' },
    { id: 'developer', label: 'Developer platform & APIs', code: 'DOC-076', status: 'NOT STARTED', description: 'Developer portal, API management, SDKs, keys and usage governance.' },
    { id: 'partners', label: 'Partner onboarding', code: 'DOC-077', status: 'NOT STARTED', description: 'Provider adapters, partner registration, certification and onboarding.' },
    { id: 'devices', label: 'Device platform', code: 'DOC-078', status: 'NOT STARTED', description: 'ULMS Device SDK, device registration and Local Device Bridge.' },
    { id: 'tenant-lifecycle', label: 'Global tenant lifecycle', code: 'DOC-079', status: 'NOT STARTED', description: 'Global tenant provisioning, onboarding, lifecycle and deprovisioning.' },
    { id: 'billing', label: 'Platform billing & entitlements', code: 'DOC-080', status: 'NOT STARTED', description: 'Platform subscriptions, entitlements, usage metering and billing.' },
  ]},
];

export function findWorkspace(id: WorkspaceId): WorkspaceItem {
  return workspaceGroups.flatMap(group => group.items).find(item => item.id === id)!;
}

export function WorkspaceNavigation({ active, onSelect }: { active: WorkspaceId; onSelect: (id: WorkspaceId) => void }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => workspaceGroups.map(group => ({
    ...group,
    items: group.items.filter(item => (item.id + ' ' + item.label + ' ' + item.code + ' ' + item.description + ' ' + item.status).toLowerCase().includes(query.trim().toLowerCase())),
  })).filter(group => group.items.length > 0), [query]);

  return (
    <aside className="workspace-sidebar" aria-label="Workspace navigation">
      <div className="sidebar-heading">
        <span className="sidebar-eyebrow">ULMS ECOSYSTEM</span>
        <strong>Workspaces</strong>
      </div>
      <label className="workspace-search">
        <span className="sr-only">Filter workspaces</span>
        <input value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Escape") setQuery(""); }} placeholder="Find by name, capability or code…" type="search" />
      </label>
      <p className="sidebar-result-count" role="status" aria-live="polite">{filtered.reduce((count, group) => count + group.items.length, 0)} of {workspaceGroups.reduce((count, group) => count + group.items.length, 0)} workspaces</p>
      <nav className="workspace-groups" aria-label="All ULMS workspaces">
        {filtered.map(group => (
          <section className="workspace-group" key={group.label} aria-label={group.label}>
            <h2>{group.label}</h2>
            {group.items.map(item => (
              <button key={item.id} type="button" className={active === item.id ? 'workspace-link is-active' : 'workspace-link'}
                aria-current={active === item.id ? 'page' : undefined} onClick={() => onSelect(item.id)}>
                <span className="workspace-link-label">{item.label}</span>
                <span className={item.status === 'FOUNDATION ONLY' ? 'workspace-state foundation' : 'workspace-state planned'}>
                  {item.status === 'FOUNDATION ONLY' ? 'Foundation' : 'Planned'}
                </span>
              </button>
            ))}
          </section>
        ))}
        {filtered.length === 0 && <p className="sidebar-empty">No workspaces match “{query}”.</p>}
      </nav>
      <p className="sidebar-footnote">Navigation reflects the canonical DOC-049–DOC-080 catalogue. Availability does not imply module completion.</p>
    </aside>
  );
}
