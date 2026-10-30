import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import type { FollowedChannel } from '$lib/ipc';
import { normalise, settings } from '$lib/stores/settings.svelte';
import ChatHeader from './ChatHeader.svelte';

const bridge = vi.hoisted(() => ({
  follows: { toggleDrawer: vi.fn(), watch: vi.fn(), drawerOpen: false },
  whispers: { unread: 0 },
}));
vi.mock('$lib/stores/follows.svelte', () => ({ follows: bridge.follows }));
vi.mock('$lib/stores/whispers.svelte', () => ({ whispers: bridge.whispers }));

const channel: FollowedChannel = {
  channel: {
    user: { id: '1', login: 'alpha', displayName: 'Alpha', avatarUrl: null },
    title: '<untrusted title>', category: null, language: 'en', followedAt: null,
  },
  stream: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  settings.current = normalise({});
  bridge.whispers.unread = 0;
});
afterEach(cleanup);

describe('chat header extraction', () => {
  it('preserves channel, title, drawer and watch actions', async () => {
    render(ChatHeader, { channel, menuOpen: false, toggleMenu: vi.fn() });
    expect(screen.getByRole('heading', { name: 'Alpha' })).toBeTruthy();
    expect(screen.getByText('<untrusted title>').textContent).toBe('<untrusted title>');
    await fireEvent.click(screen.getByRole('button', { name: 'Followed channels' }));
    expect(bridge.follows.toggleDrawer).toHaveBeenCalledOnce();
    await fireEvent.click(screen.getByRole('button', { name: 'Watch the stream' }));
    expect(bridge.follows.watch).toHaveBeenCalledWith('alpha');
  });

  it('keeps menu anchoring, unread badge and outside-pointer protection', async () => {
    bridge.whispers.unread = 105;
    const toggleMenu = vi.fn();
    render(ChatHeader, { channel: null, menuOpen: true, toggleMenu });
    const button = screen.getByRole('button', { name: 'Menu, 105 unread whispers' });
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('99+')).toBeTruthy();
    const outside = vi.fn();
    // Outside the mount root: Svelte delegates pointerdown at that root.
    document.addEventListener('pointerdown', outside);
    try {
      await fireEvent.pointerDown(button);
      expect(outside).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener('pointerdown', outside);
    }
    await fireEvent.click(button);
    expect(toggleMenu).toHaveBeenCalledWith({ x: 0, y: 0, align: 'end' });
    expect(screen.queryByRole('button', { name: 'Watch the stream' })).toBeNull();
  });

  it('uses German accessible labels and preserves the hidden title-bar drag region', () => {
    settings.current = normalise({ language: 'de', window: { hideTitleBar: true } });
    const { container } = render(ChatHeader, { channel, menuOpen: false, toggleMenu: vi.fn() });
    expect(screen.getByRole('button', { name: 'Menü' })).toBeTruthy();
    expect(container.querySelector('header')?.hasAttribute('data-tauri-drag-region')).toBe(true);
  });
});
