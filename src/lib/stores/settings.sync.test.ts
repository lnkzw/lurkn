import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Settings, ThemeState } from '$lib/ipc';

const bridge = vi.hoisted(() => ({
  settings: new Set<(event: { payload: Settings }) => void>(),
  themes: new Set<(event: { payload: ThemeState }) => void>(),
  get: vi.fn(),
  set: vi.fn(),
}));

vi.mock('$lib/ipc', () => ({
  commands: {
    settingsGet: bridge.get,
    settingsSet: bridge.set,
    themeCurrent: vi.fn(async () => ({ status: 'ok', data: { theme: null, problems: [] } })),
  },
  events: {
    settingsChanged: {
      listen: vi.fn(async (callback: (event: { payload: Settings }) => void) => {
        bridge.settings.add(callback);
        return () => bridge.settings.delete(callback);
      }),
    },
    themeChanged: {
      listen: vi.fn(async (callback: (event: { payload: ThemeState }) => void) => {
        bridge.themes.add(callback);
        return () => bridge.themes.delete(callback);
      }),
    },
  },
}));

import { normalise, SettingsStore } from './settings.svelte';

const windows: SettingsStore[] = [];
function broadcast(payload: Settings) {
  for (const receive of bridge.settings) receive({ payload });
}
async function openWindow() {
  const store = new SettingsStore();
  windows.push(store);
  await store.start();
  return store;
}

beforeEach(() => {
  vi.clearAllMocks();
  bridge.get.mockResolvedValue({ status: 'ok', data: {} });
  bridge.set.mockImplementation(async (data: Settings) => {
    broadcast(data);
    return { status: 'ok', data };
  });
});
afterEach(() => {
  for (const store of windows.splice(0)) store.stop();
  bridge.settings.clear();
  bridge.themes.clear();
});

describe('settings window IPC read models', () => {
  it('propagates edits between main and settings windows through Rust broadcasts', async () => {
    const main = await openWindow();
    const settings = await openWindow();
    await settings.update({ theme: 'light' });
    expect(main.current.theme).toBe('light');
    await settings.update({ language: 'de' });
    expect(main.current.language).toBe('de');
    expect(document.documentElement.lang).toBe('de');
    await main.updateWindow({ showHeader: false });
    expect(settings.current.window.showHeader).toBe(false);
    expect(settings.current.theme).toBe('light');
  });

  it('does not replace a newer broadcast with a stale startup snapshot', async () => {
    bridge.get.mockImplementationOnce(() => new Promise((resolve) => {
      queueMicrotask(() => {
        broadcast({ theme: 'light' });
        resolve({ status: 'ok', data: { theme: 'dark' } });
      });
    }));
    expect((await openWindow()).current.theme).toBe('light');
  });

  it('does not roll back a newer remote edit when an old save reply arrives', async () => {
    const store = await openWindow();
    let reply!: (value: unknown) => void;
    bridge.set.mockImplementationOnce(() => new Promise((resolve) => { reply = resolve; }));
    const saving = store.update({ theme: 'dark' });
    broadcast({ theme: 'light' });
    reply({ status: 'ok', data: { theme: 'dark' } });
    await saving;
    expect(store.current.theme).toBe('light');
  });

  it('reports a failed save without claiming it was persisted', async () => {
    const store = await openWindow();
    bridge.set.mockResolvedValueOnce({ status: 'error', error: 'disk full' });
    await store.update({ theme: 'light' });
    expect(store.saveError).toBe('disk full');
  });

  it('cleans up listeners and restores persisted state on reopening', async () => {
    const old = await openWindow();
    old.stop();
    expect(bridge.settings.size).toBe(0);
    expect(bridge.themes.size).toBe(0);
    bridge.get.mockResolvedValueOnce({ status: 'ok', data: { theme: 'light' } });
    const reopened = await openWindow();
    expect(reopened.current).toEqual(normalise({ theme: 'light' }));
    expect(bridge.settings.size).toBe(1);
    expect(bridge.themes.size).toBe(1);
  });
});
