import { settings } from '$lib/stores/settings.svelte';
export { m } from '$lib/paraglide/messages.js';

/** Explicit options keep translations reactive without reloads or localStorage.
 * Rust persists and broadcasts the preference to every window.
 */
export function locale() {
  return { locale: settings.current.language };
}
