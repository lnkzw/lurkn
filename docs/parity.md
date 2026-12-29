# Compared with the original

Compared with Lurkn as of December 2026.

## There

Device login, renewal and logout · follows with live state, viewers and uptime · channel search
and suggestions · chat over EventSub with reconnect · emotes and badges of Twitch, 7TV, BTTV and
FFZ, moving GIFs and overlays included · replies, mentions, links · highlights, ignores, filter
expressions, own commands · completion of emotes, names and commands · whispers · profile card ·
activity list · ban, timeout, delete, clear, announce, room modes · chat history · notifications ·
watching in the browser · synced window · OBS overlay · dark and light theme.

## Missing because of the platform

| What | Why |
| --- | --- |
| Colour emoji in the window | Blood's `ui` does not draw them on Linux; they show as a box. The pages show them. |
| Screen reader support, input methods on Wayland | not in Blood's `ui` on Linux |
| Moving WebP pictures, AVIF | Blood's `image` package decodes the first frame of a WebP and no AVIF. Moving 7TV emotes are fetched as GIF instead. |
| Windows and macOS | not tried; `host` is written for Linux |

## Missing because it was not ported

- German translation; the window is in English only
- Update check and packages for distributions
- System theme, theme files, choice of fonts, sidebar and status bar positions
- Settings and activity in windows of their own, collapsing the sidebar
- Pinned messages, unread divider, thread view, channel preview, keyboard settings
- A log file and its view
- Following and announcing your own stream
- Overlay: test messages and preview
- Import of the original's settings

## Only in the settings file

`settings.json` knows these, but the window has no control for them: which browser and launch
mode, colours, regular expressions and notifications of single highlights, highlighted users and
badges, replacing instead of hiding a phrase, and the overlay's port, colours, sizes and fading.
