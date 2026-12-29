# Compared with the original

Compared with Lurkn as of December 2026.

## There

Device login, renewal and logout · follows with live state, viewers and uptime · channel search
and suggestions · chat over EventSub with reconnect · emotes and badges of Twitch, 7TV, BTTV and
FFZ, moving GIFs and overlays included · replies, mentions, links · highlights, ignores, filter
expressions, own commands · completion of emotes, names and commands · whispers · profile card ·
activity list · ban, timeout, delete, clear, announce, room modes · chat history · notifications ·
watching in the browser, with a choice of browser and launch mode · synced window · OBS overlay ·
dark and light theme · tray icon with menu, which keeps the program when the window closes ·
channel list left, right or on top, with names or pictures only · hints, command menu, emote
button and sent-message history at the message field · chat font · import of the original's
settings · line above unread messages · pinned message, for moderators · jump to the message a reply
answers · conversation around a chatter in their card · status bar with room modes, active filters and connection,
above or below the chat · settings and activity in windows of their own · tile with a
picture of the stream for a channel of the list · menu on a right click on a message · marking chat with
the pointer and copying it. Beyond the original: a browser profile of Lurkn's own for streams, and the whole window in German, not only its menus.

## Missing because of the platform

| What | Why |
| --- | --- |
| Colour emoji in the window | Blood's `ui` does not draw them on Linux; they show as a box. The pages show them. |
| Screen reader support, input methods on Wayland | not in Blood's `ui` on Linux |
| Moving WebP pictures, AVIF | Blood's `image` package decodes the first frame of a WebP and no AVIF. Moving 7TV emotes are fetched as GIF instead. |
| More than 250 pictures at once | Blood's `ui` has 256 places per window. The ones near the messages in view come first; in a very long channel list the last avatars can stay empty. |
| Windows and macOS | not tried; `host` is written for Linux |

## Missing because it was not ported

- Languages other than English and German. What Twitch writes itself, such as "X subscribed", stays as it comes
- Update check and packages for distributions
- Following the system theme (`system` shows dark), theme files, header font
- Hiding the title bar or scrollbars, keyboard settings
- In a message's menu: own commands, unban, timeouts other than 10 minutes, a question before a ban
- A log file and its view
- Following and announcing your own stream
- Overlay: test messages and preview
- Import of the original's whispers; its overlay is imported switched off, since both would want the same port

## Only in the settings file

`settings.json` knows these, but the window has no control for them: colours, regular expressions and notifications of single highlights, highlighted users and
badges, replacing instead of hiding a phrase, and the overlay's port, colours, sizes and fading.
