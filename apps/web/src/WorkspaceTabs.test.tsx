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

  it('selects and closes tabs through explicit actions', () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    render(<WorkspaceTabs openTabs={['mac', 'mad']} active="mac" onSelect={onSelect} onClose={onClose} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Master Admin Dashboard' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close Master Admin Dashboard' }));
    expect(onSelect).toHaveBeenCalledWith('mad');
    expect(onClose).toHaveBeenCalledWith('mad');
  });

  it('does not offer closing the final remaining tab', () => {
    render(<WorkspaceTabs openTabs={['mac']} active="mac" onSelect={vi.fn()} onClose={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Close Master Admin Console' })).toBeNull();
  });
});
