# Compared with the original

Compared with Lurkn as of December 2026.

## There

Device login, renewal and logout · follows with live state, viewers and uptime · channel search
and suggestions · chat over EventSub with reconnect · emotes and badges of Twitch, 7TV, BTTV and
FFZ, moving GIFs and overlays included · replies, mentions, links · highlights, ignores, filter
expressions, own commands · completion of emotes, names and commands · whispers · profile card ·
activity list · ban, timeout, delete, clear, announce, room modes · chat history · notifications ·
watching in the browser, with a choice of browser and launch mode · synced window · OBS overlay ·
dark and light theme, or as the system has it, and theme files · tray icon with menu, which keeps the program when the window closes ·
channel list left, right or on top, with names or pictures only · hints, command menu, emote
button and sent-message history at the message field · fonts of chat and header · import of the original's
settings and whispers · line above unread messages · pinned message, for moderators · jump to the message a reply
answers · conversation around a chatter in their card · status bar with room modes, active filters and connection,
above or below the chat · settings and activity in windows of their own · tile with a
picture of the stream for a channel of the list · menu on a right click on a message, own commands included · marking chat with
the pointer and copying it · every part of a rule in the settings: colour, regular expression, case,
notification, replacement, filter names, highlighted chatters and badges · every option of the
overlay, with test message and preview · word of your own stream and following it · kinds of activity
· the original's keyboard shortcuts and a list of them · a log without credentials. Beyond the original: the live chat of a YouTube stream in that of a channel, a browser profile of Lurkn's own for streams, and the whole window in German,
French, Spanish, Italian and Russian · drafts, reading place and chat of the last channels kept ·
activity of all of them · a way back after a raid · a list that turns into pictures in a narrow
window · settings with a search · chat in the synced window with a look of its own, links and a
connection that returns after a restart · `lurkn ctl` for scripts and `lurkn mcp` for AI agents.

## Missing because of the platform

| What | Why |
| --- | --- |
| Colour emoji without a font of pictures | Blood's `ui` does not draw them on Linux. Lurkn takes them from a font with a `CBDT` table, such as Noto Color Emoji; one that only holds drawings (`COLRv1`) is no use. Settings and names of channels show a box. |
| Screen reader support, input methods on Wayland | not in Blood's `ui` on Linux |
| Moving WebP pictures, AVIF | Blood's `image` package decodes the first frame of a WebP and no AVIF. Moving 7TV emotes are fetched as GIF instead. |
| More than 250 pictures at once | Blood's `ui` has 256 places per window. The ones near the messages in view come first; in a very long channel list the last avatars can stay empty. |
| Windows and macOS | not tried; `host` is written for Linux |
| Fonts of a theme file | Blood's `ui` cannot replace its built-in faces. The font settings set chat and header; a theme that names fonts gets a line saying so. |
| Hiding scrollbars or the title bar | Blood's `ui` draws no scrollbars, and the window has no title bar of its own to hide |

## Left out on purpose

- Chat floating over the video in the synced window, see [decisions.md](decisions.md) 15

## Missing because it was not ported

- Update check. Packages are ready (`scripts/package.sh`, AUR), but no release is published yet
- What Twitch writes itself, such as "X subscribed", stays in English
- The log is one file of the last 1000 lines rather than one a day
