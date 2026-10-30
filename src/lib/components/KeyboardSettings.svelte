<script lang="ts">
  import { SHORTCUTS } from '$lib/ui/shortcuts';
  import { locale, m } from '$lib/i18n.svelte';
</script>

<section>
  <h3>{m.section_keyboard({}, locale())}</h3>
  <dl class="keys">
    {#each SHORTCUTS as shortcut (shortcut.keys)}
      <dt>
        {#each shortcut.keys.split(' ') as key (key)}
          <kbd>{key}</kbd>
        {/each}
      </dt>
      <dd>{shortcut.what}</dd>
    {/each}
    <dt><kbd>Esc</kbd></dt>
    <dd>{m.close_anything({}, locale())}</dd>
  </dl>
</section>

<style>
  h3 {
    margin: 0 0 0.75rem;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-dim);
  }
  .keys {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: baseline;
    gap: 0.35rem 0.6rem;
    margin: 0;
    font-size: 0.8125rem;
  }
  .keys dt {
    display: flex;
    gap: 0.2rem;
    justify-content: flex-end;
    white-space: nowrap;
  }
  .keys dd {
    margin: 0;
    color: var(--text-dim);
  }
  .keys kbd {
    font: inherit;
    font-family: var(--mono);
    padding: 0 0.35em;
    border: 1px solid var(--border);
    border-radius: 3px;
    background: color-mix(in srgb, var(--text) 6%, transparent);
    color: var(--text);
  }
</style>
