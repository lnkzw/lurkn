import { afterEach, describe, expect, it } from 'vitest';
import { tick } from 'svelte';
import { cleanup, render, screen } from '@testing-library/svelte';
import KeyboardSettings from '$lib/components/KeyboardSettings.svelte';
import { settings } from '$lib/stores/settings.svelte';
import { locale, m } from './i18n.svelte';
import english from '../../messages/en.json';
import german from '../../messages/de.json';

afterEach(() => {
  cleanup();
  settings.current.language = 'en';
});

describe('English/German translation preview', () => {
  it('keeps the same message keys and placeholders in both catalogs', () => {
    expect(Object.keys(german).sort()).toEqual(Object.keys(english).sort());
    for (const key of Object.keys(english) as (keyof typeof english)[]) {
      const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      expect(placeholders(german[key])).toEqual(placeholders(english[key]));
    }
  });

  it('uses English by default and formats German message inputs', () => {
    expect(m.settings_title({}, locale())).toBe('Settings');
    settings.current.language = 'de';
    expect(m.menu_unread({ count: 3 }, locale())).toBe('Menü, 3 ungelesene Flüsternachrichten');
  });

  it('rerenders mounted components on a language change without a reload', async () => {
    render(KeyboardSettings);
    expect(screen.getByRole('heading', { name: 'Keyboard' })).toBeTruthy();
    settings.current.language = 'de';
    await tick();
    expect(screen.getByRole('heading', { name: 'Tastatur' })).toBeTruthy();
    expect(screen.getByText('Geöffnete Ansicht schließen')).toBeTruthy();
  });
});
