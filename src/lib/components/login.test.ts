import { cleanup, render } from '@testing-library/svelte';
import { afterEach, expect, it, vi } from 'vitest';
import type { AuthStatus } from '$lib/ipc';

const bridge = vi.hoisted(() => ({ status: vi.fn(), cancel: vi.fn() }));

vi.mock('$lib/ipc', () => ({
  commands: { authStatus: bridge.status, authCancel: bridge.cancel },
}));
vi.mock('$lib/clipboard', () => ({ copyText: vi.fn(async () => true) }));

import Login from './Login.svelte';
import { auth } from '$lib/stores/auth.svelte';

const pending: AuthStatus = {
  kind: 'awaitingUser',
  userCode: 'TESTCODE',
  verificationUri: 'https://www.twitch.tv/activate',
  expiresAt: '2026-12-07T01:00:00Z',
};
const authenticated: AuthStatus = {
  kind: 'authenticated',
  userId: '42',
  login: 'viewer',
  storedIn: 'keyring',
  whispers: false,
  moderation: true,
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
  auth.status = { kind: 'loggedOut' };
});

it('leaves the device code screen when authorization succeeds without an event', async () => {
  vi.useFakeTimers();
  auth.status = pending;
  bridge.status
    .mockResolvedValueOnce({ status: 'ok', data: pending })
    .mockResolvedValueOnce({ status: 'ok', data: authenticated });

  const login = render(Login);
  expect(login.getByRole('button', { name: 'Open Twitch' })).toBeTruthy();

  await vi.advanceTimersByTimeAsync(2000);

  expect(auth.status).toEqual(authenticated);
  expect(login.queryByRole('button', { name: 'Open Twitch' })).toBeNull();

  await vi.advanceTimersByTimeAsync(4000);
  expect(bridge.status).toHaveBeenCalledTimes(2);
});

it('discards a status reply from before the user cancelled', async () => {
  auth.status = pending;
  bridge.cancel.mockResolvedValue({ status: 'ok', data: { kind: 'loggedOut' } });
  let reply!: (result: { status: 'ok'; data: AuthStatus }) => void;
  bridge.status.mockReturnValue(new Promise((resolve) => (reply = resolve)));

  const refresh = auth.refreshPendingLogin();
  await auth.cancel();
  reply({ status: 'ok', data: authenticated });
  await refresh;

  expect(auth.status).toEqual({ kind: 'loggedOut' });
});
