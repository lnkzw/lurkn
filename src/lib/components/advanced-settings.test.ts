import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import AdvancedSettings from './AdvancedSettings.svelte';

const bridge = vi.hoisted(() => ({ logTail: vi.fn(), openLogFolder: vi.fn() }));
vi.mock('$lib/ipc', () => ({ commands: bridge }));

beforeEach(() => {
  vi.resetAllMocks();
  bridge.logTail.mockResolvedValue({
    status: 'ok', data: { path: '/logs/lurkn.log', lines: ['redacted log line'] },
  });
  bridge.openLogFolder.mockResolvedValue({ status: 'ok', data: null });
});
afterEach(cleanup);

describe('advanced settings extraction', () => {
  it('loads the log on demand, retains it when hidden and opens its folder', async () => {
    render(AdvancedSettings);
    expect(bridge.logTail).not.toHaveBeenCalled();
    await fireEvent.click(screen.getByRole('button', { name: 'Show log' }));
    expect(await screen.findByText('redacted log line')).toBeTruthy();
    expect(bridge.logTail).toHaveBeenCalledWith(300);
    await fireEvent.click(screen.getByRole('button', { name: 'Open containing folder' }));
    expect(bridge.openLogFolder).toHaveBeenCalledOnce();
    await fireEvent.click(screen.getByRole('button', { name: 'Hide log' }));
    expect(screen.queryByText('redacted log line')).toBeNull();
    await fireEvent.click(screen.getByRole('button', { name: 'Show log' }));
    expect(bridge.logTail).toHaveBeenCalledOnce();
  });

  it('shows a failed load and permits retry instead of displaying Loading forever', async () => {
    bridge.logTail.mockResolvedValueOnce({ status: 'error', error: 'log unavailable' });
    render(AdvancedSettings);
    await fireEvent.click(screen.getByRole('button', { name: 'Show log' }));
    expect(await screen.findByText('log unavailable')).toBeTruthy();
    expect(screen.queryByText('Loading…')).toBeNull();
    await fireEvent.click(screen.getByRole('button', { name: 'Hide log' }));
    await fireEvent.click(screen.getByRole('button', { name: 'Show log' }));
    expect(await screen.findByText('redacted log line')).toBeTruthy();
    expect(screen.queryByText('log unavailable')).toBeNull();
  });

  it('reports an open-folder failure without losing the loaded log', async () => {
    bridge.openLogFolder.mockResolvedValueOnce({ status: 'error', error: 'folder unavailable' });
    render(AdvancedSettings);
    await fireEvent.click(screen.getByRole('button', { name: 'Show log' }));
    await fireEvent.click(await screen.findByRole('button', { name: 'Open containing folder' }));
    expect(await screen.findByText('folder unavailable')).toBeTruthy();
    expect(screen.getByText('redacted log line')).toBeTruthy();
  });
});
