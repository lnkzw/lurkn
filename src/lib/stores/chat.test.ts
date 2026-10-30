import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ChatMessage, ChatStatus } from '$lib/ipc';

const bridge = vi.hoisted(() => ({
  listeners: new Map<string, (event: { payload: unknown }) => void>(),
  select: vi.fn(),
  status: vi.fn(),
}));

vi.mock('$lib/ipc', () => ({
  commands: { selectChannel: bridge.select, chatStatus: bridge.status },
  events: Object.fromEntries(
    ['chatBatch', 'chatHistory', 'chatStateChanged', 'moderationEvent'].map((name) => [name, {
      listen: async (handler: (event: { payload: unknown }) => void) => {
        bridge.listeners.set(name, handler);
        return () => bridge.listeners.delete(name);
      },
    }]),
  ),
}));

import { ChatStore } from './chat.svelte';

function emit(name: string, payload: unknown) {
  bridge.listeners.get(name)?.({ payload });
}

const status = (login = 'alpha', state: ChatStatus['state'] = 'connected'): ChatStatus => ({
  channelLogin: login,
  channelId: login,
  state,
  detail: null,
  room: { emoteOnly: false, subscriberOnly: false, uniqueOnly: false, followerOnlyMinutes: null, slowModeSeconds: null },
  roomLabels: [],
});

const line = (id: string, channelId = 'alpha'): ChatMessage => ({
  id, channelId, author: { id: 'user', login: 'user', displayName: 'User', color: null, badges: [] },
  rawText: id, tokens: [], sentAt: '2026-10-30T12:00:00Z',
  kind: 'chat', state: { state: 'sent' }, replyTo: null,
});

let chat: ChatStore;

beforeEach(async () => {
  bridge.select.mockReset().mockResolvedValue({ status: 'ok', data: null });
  bridge.status.mockReset().mockResolvedValue({ status: 'ok', data: status() });
  chat = new ChatStore();
  await chat.start();
});

afterEach(() => {
  chat.sendError = null;
  chat.stop();
  bridge.listeners.clear();
});

describe('chat IPC integration', () => {
  it('clears the old log and ignores late messages/history during a channel switch', async () => {
    emit('chatBatch', { messages: [line('old')] });
    await chat.select('beta');
    emit('chatBatch', { messages: [line('late')] });
    emit('chatHistory', { channelId: 'alpha', messages: [line('older')] });
    expect(chat.messages).toHaveLength(0);
    emit('chatStateChanged', status('beta'));
    emit('chatBatch', { messages: [line('stale'), line('new', 'beta')] });
    expect(chat.messages.map((m) => m.id)).toEqual(['new']);
  });

  it('preserves the log across reconnects and deduplicates replayed messages', () => {
    emit('chatBatch', { messages: [line('a')] });
    emit('chatStateChanged', status('alpha', 'reconnecting'));
    emit('chatStateChanged', status());
    emit('chatBatch', { messages: [line('a'), line('b'), line('b')] });
    expect(chat.messages.map((m) => m.id)).toEqual(['a', 'b']);
    expect(chat.status.state).toBe('connected');
  });

  it('does not let an old selection failure undo a newer selection', async () => {
    let fail!: (result: unknown) => void;
    bridge.select.mockImplementationOnce(() => new Promise((resolve) => { fail = resolve; }));
    const first = chat.select('old');
    await chat.select('beta');
    fail({ status: 'error', error: 'old failed' });
    await first;
    expect(chat.requestedChannel).toBe('beta');
    expect(chat.sendError).toBeNull();
  });

  it('allows retrying a selection that really failed', async () => {
    bridge.select.mockResolvedValueOnce({ status: 'error', error: 'try again' });
    await chat.select('beta');
    expect(chat.requestedChannel).toBeNull();
    await chat.select('beta');
    expect(bridge.select).toHaveBeenCalledTimes(2);
  });

  it('keeps a newer status event instead of a late startup snapshot', async () => {
    chat.stop();
    bridge.status.mockImplementationOnce(async () => {
      emit('chatStateChanged', status('beta'));
      return { status: 'ok', data: status('alpha') };
    });
    await chat.start();
    expect(chat.status.channelLogin).toBe('beta');
  });

  it('unsubscribes on stop and does not duplicate listeners on restart', async () => {
    chat.stop();
    expect(bridge.listeners.size).toBe(0);
    await chat.start();
    expect(bridge.listeners.size).toBe(4);
    emit('chatBatch', { messages: [line('a')] });
    expect(chat.messages).toHaveLength(1);
  });
});

describe('bounded chat under load', () => {
  it('retains only the newest 500 out of 20,000 messages', () => {
    for (let batch = 0; batch < 100; batch++) {
      emit('chatBatch', { messages: Array.from({ length: 200 }, (_, i) => line(`${batch * 200 + i}`)) });
    }
    expect(chat.messages).toHaveLength(500);
    expect(chat.messages[0]?.id).toBe('19500');
    expect(chat.messages.at(-1)?.id).toBe('19999');
    expect(chat.trimmed).toBe(19500);
  });

  it('holds up to 1,500 while scrolled up, then trims back to 500', () => {
    chat.hold(true);
    emit('chatBatch', { messages: Array.from({ length: 2000 }, (_, i) => line(`${i}`)) });
    expect(chat.messages).toHaveLength(1500);
    chat.hold(false);
    expect(chat.messages).toHaveLength(500);
    expect(chat.trimmed).toBe(1500);
  });

  it('bounds backfill too, preserving live messages and the history boundary', () => {
    emit('chatBatch', { messages: [line('live')] });
    emit('chatHistory', { channelId: 'alpha', messages: Array.from({ length: 2000 }, (_, i) => line(`${i}`)) });
    expect(chat.messages).toHaveLength(500);
    expect(chat.history).toBe(499);
    expect(chat.messages.at(-1)?.id).toBe('live');
    emit('chatHistory', { channelId: 'alpha', messages: [line('even older')] });
    expect(chat.history).toBe(499);
    expect(chat.messages).toHaveLength(500);
  });
});
