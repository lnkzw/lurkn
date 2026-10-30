<script lang="ts">
  import SidebarIcon from '$lib/components/SidebarIcon.svelte';
  import { locale, m } from '$lib/i18n.svelte';
  import type { FollowedChannel } from '$lib/ipc';
  import { chatFontStack, settings } from '$lib/stores/settings.svelte';
  import { follows } from '$lib/stores/follows.svelte';
  import { whispers } from '$lib/stores/whispers.svelte';

  interface Props {
    channel: FollowedChannel | null;
    menuOpen: boolean;
    toggleMenu: (at: { x: number; y: number; align: 'end' }) => void;
  }

  let { channel, menuOpen, toggleMenu }: Props = $props();
  const windowSettings = $derived(settings.current.window);
  const headerFont = $derived(
    chatFontStack(windowSettings.headerFont, windowSettings.headerCustomFont),
  );
  const streamTitle = $derived(channel?.channel.title ?? null);
</script>

<header
  data-tauri-drag-region={windowSettings.hideTitleBar ? '' : undefined}
  style:font-size="{windowSettings.headerFontSize}px"
  style:--header-font={headerFont}
>
  {#if !settings.current.sidebar.collapsed}
    <button
      class="icon"
      onclick={() => follows.toggleDrawer()}
      aria-label={m.followed_channels({}, locale())}
      aria-expanded={follows.drawerOpen}
      title={m.followed_channels({}, locale())}
    >
      <SidebarIcon size={Math.round(windowSettings.headerFontSize * 1.1)} />
    </button>
  {/if}
  <h2>{channel?.channel.user.displayName ?? 'Lurkn'}</h2>
  {#if streamTitle}
    <span class="title" title={streamTitle}>{streamTitle}</span>
  {/if}
  <span class="spacer"></span>
  {#if channel}
    <button
      class="icon watch"
      onclick={() => follows.watch(channel.channel.user.login)}
      aria-label={m.watch_stream({}, locale())}
      title={m.watch_stream({}, locale())}
    >
      <!-- Material Icons live_tv (Apache-2.0). -->
      <svg class="filled" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 6h-7.59l3.29-3.29L16 2l-4 4-4-4-.71.71L10.59 6H3c-1.1 0-2 .89-2 2v12c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.11-.9-2-2-2zm0 14H3V8h18v12zM9 10v8l7-4z" />
      </svg>
    </button>
  {/if}
  <!-- Do not let the outside-pointer handler close and immediately reopen it. -->
  <button
    class="icon"
    class:on={menuOpen}
    onpointerdown={(e) => e.stopPropagation()}
    onclick={(e) => {
      const r = e.currentTarget.getBoundingClientRect();
      toggleMenu({ x: r.right, y: r.bottom, align: 'end' });
    }}
    aria-label={whispers.unread > 0
      ? m.menu_unread({ count: whispers.unread }, locale())
      : m.menu({}, locale())}
    aria-haspopup="menu"
    aria-expanded={menuOpen}
    title={m.menu({}, locale())}
  >
    <svg class="filled" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="3" cy="8" r="1.4" />
      <circle cx="8" cy="8" r="1.4" />
      <circle cx="13" cy="8" r="1.4" />
    </svg>
    {#if whispers.unread > 0}
      <span class="badge">{whispers.unread > 99 ? '99+' : whispers.unread}</span>
    {/if}
  </button>
</header>

<style>
  header {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    height: var(--rail-item-height);
    flex: 0 0 auto;
    padding: 0 0.5rem;
    border-bottom: 1px solid var(--border);
    min-width: 0;
    font-family: var(--header-font, var(--font));
  }
  h2 {
    margin: 0;
    flex: 0 0 auto;
    font-size: 1em;
    font-weight: 600;
    white-space: nowrap;
  }
  .spacer {
    flex: 1 1 auto;
    min-width: 0;
  }
  .icon {
    flex: 0 0 auto;
    background: none;
    border: none;
    color: var(--text-dim);
    cursor: pointer;
    padding: 0.25rem;
    display: grid;
    place-items: center;
    border-radius: var(--radius);
    position: relative;
  }
  .icon svg {
    width: 1em;
    height: 1em;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.3;
    stroke-linecap: round;
  }
  .icon svg.filled {
    width: 1.2em;
    height: 1.2em;
    fill: currentColor;
    stroke: none;
  }
  .icon:hover,
  .icon.on {
    color: var(--text);
    background: color-mix(in srgb, var(--text) 10%, transparent);
  }
  .icon.watch {
    color: var(--accent);
    background: color-mix(in srgb, var(--accent) 14%, transparent);
  }
  .icon.watch:hover {
    background: color-mix(in srgb, var(--accent) 26%, transparent);
  }
  .badge {
    position: absolute;
    top: 0;
    right: 0;
    min-width: 1.1em;
    padding: 0 0.25em;
    border-radius: 999px;
    background: var(--accent);
    color: var(--on-accent);
    font-size: 0.5625rem;
    font-weight: 700;
    line-height: 1.3;
    text-align: center;
  }
  .title {
    flex: 0 1 auto;
    min-width: 0;
    font-size: 0.85em;
    color: var(--text-dim);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
