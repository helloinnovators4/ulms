import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceTabs } from './WorkspaceTabs';

afterEach(() => cleanup());

describe('workspace tabs', () => {
  it('exposes open workspaces as accessible tabs and identifies the active tab', () => {
    render(<WorkspaceTabs openTabs={['mac', 'mad']} active="mad" onSelect={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByRole('tablist', { name: 'Open workspace tabs' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Master Admin Dashboard' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tab', { name: 'Master Admin Console' }).getAttribute('aria-selected')).toBe('false');
  });


  it('associates tabs with the caller-provided tab panel', () => {
    render(
      <WorkspaceTabs
        openTabs={['mac', 'mad']}
        active="mad"
        onSelect={vi.fn()}
        onClose={vi.fn()}
        panelId="faculty-workspace-panel"
      />,
    );
    expect(screen.getByRole('tab', { name: 'Master Admin Dashboard' }).getAttribute('aria-controls')).toBe('faculty-workspace-panel');
    expect(screen.getByRole('tab', { name: 'Master Admin Console' }).getAttribute('aria-controls')).toBe('faculty-workspace-panel');
  });

  it('selects and closes tabs through explicit actions', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    render(<WorkspaceTabs openTabs={['mac', 'mad']} active="mac" onSelect={onSelect} onClose={onClose} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Master Admin Dashboard' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close Master Admin Dashboard' }));
    expect(onSelect).toHaveBeenCalledWith('mad');
    expect(onClose).toHaveBeenCalledWith('mad');
  });

  it('supports arrow, Home and End keyboard navigation and moves focus', () => {
    const onSelect = vi.fn();
    render(<WorkspaceTabs openTabs={['mac', 'mad']} active="mac" onSelect={onSelect} onClose={vi.fn()} />);
    const current = screen.getByRole('tab', { name: 'Master Admin Console' });
    const next = screen.getByRole('tab', { name: 'Master Admin Dashboard' });
    current.focus();
    fireEvent.keyDown(current, { key: 'ArrowRight' });
    expect(onSelect).toHaveBeenCalledWith('mad');
    expect(document.activeElement).toBe(next);
    fireEvent.keyDown(next, { key: 'Home' });
    expect(onSelect).toHaveBeenLastCalledWith('mac');
    fireEvent.keyDown(current, { key: 'End' });
    expect(onSelect).toHaveBeenLastCalledWith('mad');
  });

  it('restores focus to a surviving tab when closing the active workspace', () => {
    const onClose = vi.fn();
    render(<WorkspaceTabs openTabs={['mac', 'mad']} active="mac" onSelect={vi.fn()} onClose={onClose} />);
    const activeTab = screen.getByRole('tab', { name: 'Master Admin Console' });
    const closeButton = screen.getByRole('button', { name: 'Close Master Admin Console' });
    const nextTab = screen.getByRole('tab', { name: 'Master Admin Dashboard' });
    activeTab.focus();
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledWith('mac');
    expect(document.activeElement).toBe(nextTab);
  });

  it('does not offer closing the final remaining tab', () => {
    render(<WorkspaceTabs openTabs={['mac']} active="mac" onSelect={vi.fn()} onClose={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Close Master Admin Console' })).toBeNull();
  });
});
