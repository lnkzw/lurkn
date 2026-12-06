import { cleanup, render } from '@testing-library/svelte';
import { afterEach, expect, it } from 'vitest';
import Chat from './Chat.svelte';

afterEach(cleanup);

it('opens the chat workspace before a channel is selected', () => {
  const view = render(Chat, { channel: null });
  expect(view.container.querySelector('.chat')).not.toBeNull();
});
