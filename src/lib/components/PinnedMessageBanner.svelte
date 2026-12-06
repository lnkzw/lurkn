<script lang="ts">
  import type { PinnedMessage } from '$lib/ipc';
  import { locale, m } from '$lib/i18n.svelte';

  interface Props {
    pin: PinnedMessage;
    hidden: boolean;
    toggle: () => void;
  }

  let { pin, hidden, toggle }: Props = $props();
</script>

<section class="pin" aria-label={m.pinned_message({}, locale())}>
  <div class="heading">
    <strong>{m.pinned_message({}, locale())}</strong>
    <button type="button" aria-expanded={!hidden} onclick={toggle}>
      {hidden ? m.show_pinned_message({}, locale()) : m.hide_pinned_message({}, locale())}
    </button>
  </div>
  {#if !hidden}
    <p><strong>{pin.senderName}:</strong> {pin.text}</p>
  {/if}
</section>

<style>
  .pin {
    flex: 0 0 auto;
    min-width: 0;
    padding: 0.35rem 0.75rem;
    border-bottom: 1px solid var(--border);
    border-inline-start: 2px solid var(--accent);
    background: var(--bg);
    font-size: 0.8125rem;
    overflow-wrap: anywhere;
  }

  .heading {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.25rem 0.75rem;
  }

  button {
    padding: 0.15rem 0.35rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: transparent;
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }

  button:hover,
  button:focus-visible {
    border-color: var(--accent);
  }

  p {
    max-height: 5rem;
    overflow: auto;
    margin: 0.25rem 0 0;
    white-space: pre-wrap;
  }
</style>
