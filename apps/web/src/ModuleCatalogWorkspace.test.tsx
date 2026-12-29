// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MODULE_CATALOG } from './module-catalog-data';
import { getModuleWorkspaceId, ModuleCatalogWorkspace } from './ModuleCatalogWorkspace';
import { workspaceGroups } from './WorkspaceNavigation';

afterEach(() => cleanup());

describe('ModuleCatalogWorkspace', () => {
  it('preserves the complete 91-module catalogue with unique identifiers and valid dependency references', () => {
    expect(MODULE_CATALOG).toHaveLength(91);
    const ids = new Set(MODULE_CATALOG.map(module => module.id));
    expect(ids.size).toBe(91);
    for (const module of MODULE_CATALOG) {
      for (const dependency of module.dependencies) expect(ids.has(dependency)).toBe(true);
    }
  });

  it('renders the inventory and supports searching by module identifier', () => {
    render(<ModuleCatalogWorkspace />);
    expect(screen.getByRole('heading', { name: /91-module catalogue/i })).toBeTruthy();
    expect(screen.getByText('91 of 91 modules shown. Select a module to inspect its acceptance criteria.')).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox', { name: /search catalogue/i }), { target: { value: 'PLT-001' } });
    expect(screen.getByRole('status').textContent).toMatch(/^[0-9]+ of 91 modules shown[.] Select a module to inspect its acceptance criteria[.]$/);
    expect(screen.getByRole('button', { name: /PLT-001 Tenant context and isolation/i })).toBeTruthy();
  });

  it('shows module dependencies and acceptance criteria when selected', () => {
    render(<ModuleCatalogWorkspace />);
    fireEvent.click(screen.getByRole('button', { name: /PLT-001 Tenant context and isolation/i }));
    expect(screen.getByRole('heading', { name: 'Tenant context and isolation' })).toBeTruthy();
    expect(screen.getByText(/Every tenant request and async task is bound to trusted tenant context/i)).toBeTruthy();
    expect(within(screen.getByLabelText('Selected module details')).getByText('IAM-001')).toBeTruthy();
  });

  it('provides a workspace destination for every canonical catalogue workstream', () => {
    const workstreams = [...new Set(MODULE_CATALOG.map(module => module.workstream))];
    expect(workstreams).toHaveLength(16);
    for (const workstream of workstreams) {
      const module = MODULE_CATALOG.find(item => item.workstream === workstream)!;
      expect(getModuleWorkspaceId(workstream, module.id)).toBeTruthy();
    }
  });

  it('resolves a module-aware destination for all 91 canonical catalogue entries', () => {
    expect(MODULE_CATALOG).toHaveLength(91);
    for (const module of MODULE_CATALOG) {
      expect(getModuleWorkspaceId(module.workstream, module.id)).toBeTruthy();
    }
  });

  it('routes every catalogue module to a workspace registered in application navigation', () => {
    const registered = new Set(workspaceGroups.flatMap(group => group.items.map(item => item.id)));
    for (const module of MODULE_CATALOG) {
      const destination = getModuleWorkspaceId(module.workstream, module.id);
      expect(destination, module.id).toBeTruthy();
      expect(registered.has(destination!), module.id + ' destination ' + destination).toBe(true);
    }
  });

  it('routes implemented module families to dedicated workspace destinations', () => {
    const expected: Array<[string, string, string]> = [
      ['Academic administration', 'ACA-006', 'admissions'],
      ['Academic administration', 'ACA-008', 'timetable-attendance'],
      ['Learning operations', 'LRN-006', 'gradebook'],
      ['Grades and academic records', 'REC-001', 'gradebook'],
      ['Student, staff and faculty', 'PPL-001', 'student-records'],
      ['Communication and notices', 'COM-003', 'notifications'],
      ['Master Admin Console', 'MAC-003', 'policies'],
      ['Integration and orchestration', 'INT-005', 'hosting'],
      ['Reporting, search and data insights', 'ANA-004', 'search'],
    ];
    for (const [workstream, moduleId, destination] of expected) {
      expect(getModuleWorkspaceId(workstream, moduleId)).toBe(destination);
    }
  });

  it('resolves dedicated destinations for module-specific workspaces and fails closed for unknown domains', () => {
    expect(getModuleWorkspaceId('Academic administration', 'ACA-008')).toBe('timetable-attendance');
    expect(getModuleWorkspaceId('Master Admin Console', 'MAC-003')).toBe('policies');
    expect(getModuleWorkspaceId('Master Admin Console', 'MAC-001')).toBe('tenant-lifecycle');
    expect(getModuleWorkspaceId('Unregistered domain', 'UNKNOWN-001')).toBeUndefined();
  });

  it('opens the selected module workstream through the application navigation callback', () => {
    const destinations: string[] = [];
    render(<ModuleCatalogWorkspace onNavigate={workspace => destinations.push(workspace)} />);
    fireEvent.click(screen.getByRole('button', { name: /ACA-008 Academic calendar and term management/i }));
    fireEvent.click(screen.getByRole('button', { name: /Open Academic administration workspace/i }));
    expect(destinations).toEqual(['timetable-attendance']);
  });
});
