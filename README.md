<div align="center">

<img src="packaging/linux/256x256.png" width="112" alt="">

# Lurkn

**Twitch chat beside your stream, in one light native window.**

See who is live, read and write chat with 7TV, BetterTTV and FrankerFaceZ emotes, and open the
stream in your own browser, where your login, points and subs keep working.

[Install](#install) · [What it does](#what-it-does) · [For scripts and agents](#for-scripts-and-agents) · [Security](SECURITY.md) · [Changes](CHANGELOG.md)

![Lurkn with the list of channels on the right](docs/screenshot.png)

</div>

> [!WARNING]
> **Alpha.** Lurkn is written in [Blood](https://github.com/anomalyco/blood), a language that is
> itself pre-alpha. Its TLS and cryptography have not been audited, and your Twitch session goes
> through them. Read [SECURITY.md](SECURITY.md) before you log in.

## Install

Linux on x86_64, with glibc 2.38 or newer (Ubuntu 24.04, Debian 13, Fedora 39, Arch) and a Vulkan
driver.

Download `lurkn-…-linux-x86_64.tar.gz` from the [releases](https://github.com/lnkzw/lurkn/releases),
then:

```sh
tar -xzf lurkn-*-linux-x86_64.tar.gz
cd lurkn-*-linux-x86_64
./install.sh            # into ~/.local; ./install.sh --remove takes it away
```

Lurkn looks for a new version once a day and installs it when you click *Update*. The version before
stays and starts with `~/.local/lib/lurkn/previous/bin/lurkn`.

Emoji need a font with pictures, such as Noto Color Emoji (`noto-fonts-emoji`,
`fonts-noto-color-emoji`).

Log in with the button: Lurkn shows a code to enter on Twitch and never sees your password.

Windows and macOS are not there yet. The earlier Lurkn, built with Tauri, is in the branch
[`tauri`](https://github.com/lnkzw/lurkn/tree/tauri).

## What it does

- **Fits beside a stream.** The list of channels goes left or right, with names or as pictures. From 320 px of width on, everything stays usable.
- **Loses nothing.** Drafts, your reading place and the last chats wait where you left them. A raid
  takes you along, and one click takes you back.
- **Chat as you want it.** Highlights, ignores, filters, own commands, fonts, themes, and a search
  over all settings.
- **The stream stays in your browser.** Optionally in one window that follows the channel, with
  chat beside the player and a look of its own.
- **For streamers and moderators.** A chat overlay for OBS, timeouts, bans, pins and room modes.
- **Whispers, notifications, a tray icon**, and six languages.

What is missing is in [docs/parity.md](docs/parity.md).

## For scripts and agents

Allow it in *Settings → Account and system*, then ask the Lurkn that is running:

```sh
lurkn ctl channels
lurkn ctl set chat.fontSize 15
lurkn ctl help
```

`lurkn mcp` offers the same to AI agents over the
[Model Context Protocol](https://modelcontextprotocol.io). For Claude Code:

```sh
claude mcp add lurkn -- lurkn mcp
```

They can read the open chat and change settings, and you can take back each change. They cannot
write in chat or see whispers.

## Privacy

No telemetry and no account with Lurkn. It talks to Twitch, to the three emote providers, to GitHub
once a day for new versions (you can switch that off) and, only
with chat history switched on, to `recent-messages.robotty.de`, which then learns which channels you
open. Settings and whispers are in `~/.local/share/lurkn-blood`, your session is in the keyring.

## Building

You need Clang 19 or newer and the development packages for Wayland, XCB, xkbcommon, FreeType,
HarfBuzz and Fontconfig.

```sh
curl -fsSL https://blood-lang.org/install.sh | sh   # Blood
scripts/setup-wgpu.sh                               # wgpu-native, in ~/.local/wgpu-native
scripts/build.sh                                    # build/lurkn
```

`scripts/gates.sh` must pass before a commit. [docs/architecture.md](docs/architecture.md) explains
how it is built, [docs/decisions.md](docs/decisions.md) why, and [AGENTS.md](AGENTS.md) holds the
working rules.

---

Written with Claude Code: a person decides what it does and what ships, the assistant writes most
of the code. Not affiliated with or endorsed by Twitch. MIT, see [LICENSE](LICENSE).
