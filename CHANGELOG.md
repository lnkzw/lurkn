# Changelog

What changed in each release, newest first. The release workflow takes a
version's section from here as its release notes, so write it for the people
installing Lurkn, not for the people building it.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/) — while Lurkn is at
0.x, any release may change how something works.

## [Unreleased]

## [0.1.2] - 2026-10-31

### Fixed

- Leave updates to Scoop when Lurkn was installed through its package manifest.
- Ignore late messages and history from the previous channel after switching.
- Keep chat history bounded and discard duplicate messages within a batch.
- Do not let late IPC replies overwrite newer chat or settings state.
- Show log-loading failures instead of leaving a permanent loading message.

### Security

- Write fallback session files privately from creation and replace them atomically,
  so failed saves preserve the previous session instead of truncating it.

### Added

- English/German translation preview for settings navigation, the chat header,
  keyboard heading and log controls, with a language preference shared by all
  windows. Other controls and native messages remain English.

### Changed

- Refresh the app icon with larger dark pupils, centred violet claws, matte
  lighting and soft shadows, with an editable VectorCraft master.
- Use the same eyes as a monochrome macOS menu bar template that adapts to the
  menu bar's appearance.
- Separate chat-header, keyboard and log settings components for smaller,
  independently testable UI sections.
- Build Linux releases in Ubuntu 22.04 userspace on an Ubuntu 24.04 runner,
  retaining the glibc 2.35 floor without the old runner-image dependency.

## [0.1.1] - 2026-10-22

### Fixed

- Align the macOS window buttons with the title bar in the main, settings and
  activity windows, with more room between the buttons and the title.

## [0.1.0] - 2026-10-17

The first public release.

### Twitch

- Log in with Twitch's device code: no password ever reaches Lurkn, and the
  session is kept in your system keyring.
- Followed channels with live status, viewers, uptime and category, as a
  drawer or a docked rail; open any channel by name with `Ctrl K`, and refresh
  who is live with `F5`.
- Chat with Twitch, 7TV, BetterTTV and FrankerFaceZ emotes and badges, replies,
  mentions, an emote picker and completion for names, emotes and commands.
- Whispers, kept on disk because Twitch serves no history for them.
- Optional chat history on join from recent-messages.robotty.de — off by
  default, because turning it on tells that service which channels you open.
- Moderation in channels you moderate: delete, timeout, ban, room modes,
  announcements.

### Reading

- Highlights, ignores, filters and custom commands.
- Notifications when a channel goes live, for whispers and for highlights.
- An activity column for subs, gifts, raids and bits — beside the chat or in a
  window of its own.
- Themes from TOML files in your config folder, reloaded as you save them.

### Watching

- Streams open in your default browser, a browser you pick or a command of your
  own, with app, kiosk and new-window modes on Linux, Windows and macOS.
- Experimental: one synced browser window that follows the channel you pick,
  with Lurkn's chat beside the player for a TV — `Ctrl +` / `Ctrl −` sizes the
  chat in both windows.
- When the channel you are reading raids another, Lurkn goes along: chat
  switches to the raided channel and the synced window follows.
- A chat overlay for OBS as a browser source.

### Everywhere

- A tray icon; closing the window keeps chat and whispers running.
- Tells you when a new version is out. The AppImage, the Windows installer and
  the Mac app install it when you click, and only if it carries Lurkn's
  signature; a `deb`, `rpm` or package-manager install updates the way it was
  installed. Checks can be switched off.
- Settings over the chat or in a window of their own.
- Linux, Windows and macOS builds.
