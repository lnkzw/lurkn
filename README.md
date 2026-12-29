# Lurkn in Blood

The Twitch client [Lurkn](https://github.com/lnkzw/lurkn), written again in
[Blood](https://github.com/anomalyco/blood) 0.0.26: who is live among the channels you
follow, their chat with Twitch, 7TV, BetterTTV and FrankerFaceZ emotes, whispers,
moderation, and the stream itself in your own browser. One native program: no WebView, no
JavaScript toolkit. Linux on x86_64 only.

![The chat view with sample data](docs/screenshot.png)

> **An experiment, not a replacement.** Blood is pre-alpha and its TLS and cryptography have
> not been audited. This program sends your Twitch tokens through them. Read
> [SECURITY.md](SECURITY.md) before you log in, and [docs/parity.md](docs/parity.md) for what
> the original does and this does not.
>
> Written with Claude Code. Not affiliated with or endorsed by Twitch.

## Building

You need Clang 19 or newer, a Vulkan driver, and the development packages for Wayland, XCB,
xkbcommon, FreeType, HarfBuzz and Fontconfig. `secret-tool` (libsecret), `notify-send` and
`xdg-open` are used when present.

```sh
curl -fsSL https://blood-lang.org/install.sh | sh   # Blood
scripts/setup-wgpu.sh                               # wgpu-native, in ~/.local/wgpu-native
scripts/build.sh                                    # build/lurkn
```

Log in with the button; Lurkn shows a code to enter on Twitch. Settings and whispers are kept
in `$XDG_DATA_HOME/lurkn-blood`, the session in your keyring, both apart from the original's.
Set `LURKN_CLIENT_ID` to use a Twitch application of your own.

## Development

| Command | Does |
| --- | --- |
| `scripts/gates.sh` | check, lint, dead code, page scripts, tests, build: must pass before a commit |
| `scripts/preview.sh` | draws every view with sample data into `build/preview/` |
| `scripts/build.sh` | the optimised program |

| Read | For |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | packages, threads, the path of a message |
| [docs/decisions.md](docs/decisions.md) | why it is built this way |
| [docs/testing.md](docs/testing.md) | what is tested, and what is not |
| [docs/parity.md](docs/parity.md) | what is missing compared with the original |
| [AGENTS.md](AGENTS.md) | the working rules, and Blood's traps |

MIT, see [LICENSE](LICENSE).
