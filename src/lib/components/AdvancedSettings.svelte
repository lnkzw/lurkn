<script lang="ts">
  import InfoHint from '$lib/components/InfoHint.svelte';
  import { locale, m } from '$lib/i18n.svelte';
  import { commands, type LogInfo } from '$lib/ipc';

  let logs = $state<LogInfo | null>(null);
  let logsOpen = $state(false);
  let logError = $state<string | null>(null);

  async function toggleLogs() {
    logsOpen = !logsOpen;
    if (logsOpen && !logs) {
      logError = null;
      const result = await commands.logTail(300);
      if (result.status === 'ok') logs = result.data;
      else logError = result.error;
    }
  }

  async function openFolder() {
    logError = null;
    const result = await commands.openLogFolder();
    if (result.status === 'error') logError = result.error;
  }
</script>

<section>
  <h3>{m.section_advanced({}, locale())}</h3>
  <div class="check-row">
    <button class="link" onclick={toggleLogs}>
      {logsOpen ? m.hide_log({}, locale()) : m.show_log({}, locale())}
    </button>
    <InfoHint label={m.log_hint_label({}, locale())}>{m.log_hint({}, locale())}</InfoHint>
  </div>
  {#if logsOpen}
    {#if logs?.path}
      <p class="path">{logs.path}</p>
      <button class="link" onclick={openFolder}>{m.open_folder({}, locale())}</button>
    {/if}
    {#if logError}
      <p class="error">{logError}</p>
    {/if}
    <pre>{logs?.lines.join('\n') ?? (logError ? '' : m.loading({}, locale()))}</pre>
  {/if}
</section>

<style>
  h3 {
    margin: 0 0 0.75rem;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-dim);
  }
  .check-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  .link {
    background: none;
    border: none;
    color: var(--text-dim);
    cursor: pointer;
    padding: 0;
    font: inherit;
    font-size: 0.875rem;
    text-decoration: underline;
  }
  .link:hover {
    color: var(--text);
  }
  .path {
    font-family: var(--mono);
    font-size: 0.75rem;
    color: var(--text-dim);
    margin: 0.25rem 0;
    user-select: text;
    word-break: break-all;
  }
  pre {
    margin: 0.5rem 0 0;
    padding: 0.6rem;
    max-height: 14rem;
    overflow: auto;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-family: var(--mono);
    font-size: 0.75rem;
    line-height: 1.5;
    user-select: text;
    white-space: pre-wrap;
    word-break: break-all;
  }
</style>
