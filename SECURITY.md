# Security

## The main risk

Blood is pre-alpha, and its TLS, X.509 and cryptography packages have had no independent
audit. Every connection of this program goes through them, including the ones that carry your
Twitch access and refresh tokens. A flaw there could let someone on the network read or use
them. If that worries you, use the original Lurkn. To withdraw access at any time, disconnect
Lurkn in Twitch's settings under *Connections*.

## What is held, and where

- **The Twitch session** (access and refresh token) in the keyring, through `secret-tool`,
  handed over on standard input. Without a keyring it goes into
  `$XDG_DATA_HOME/lurkn-blood/session.json`, mode 0600, and the settings say so. Logging out
  removes it and reports an error if it can still be read afterwards. It does not revoke the
  token at Twitch.
- **Settings, follows and up to 5000 whispers** as JSON in the same folder, unencrypted.
- **A log** of the last 1000 lines in the same folder: starts, the connection and failures. It
  holds no chat, no whispers and no login.
- There is no telemetry. No password ever reaches the program.

## Rights asked for

The plain login asks to read follows and to read and write chat. Whispers and moderation are
asked for only by the second login button.

## Who it talks to

Twitch; 7TV, BetterTTV and FrankerFaceZ for emotes; and `recent-messages.robotty.de` only with
chat history switched on, which tells that service which channels you open.

## What it serves on this computer

Both are off by default and listen on `127.0.0.1` only. Both refuse requests whose `Host` is
not a loopback name, against DNS rebinding.

- **The synced window**: port 7374 and a 128-bit token, required on every request. Both stay the
  same, so that a window left open finds Lurkn after a restart. The token is in `window.key` in
  the data folder, for your account only; delete the file for a new one. The address with it is on
  the browser's command line and in its history, so other programs of your account can see it. It
  grants reading the page and nothing else.
- **The OBS overlay**: a fixed port and no token. It shows chat that is public anyway.

## Untrusted text

Names, titles and messages come from strangers. The window draws them as plain text. The
pages insert them as text nodes, never as HTML. Notifications escape markup. Only `http` and
`https` links open. Pictures are limited in size before they are decoded.

## What the compiler checks

Each package's manifest lists the capabilities it may use, and Blood refuses code that goes
beyond them. `core`, `wire` and `state` have none: the code that reads network input cannot
itself reach the network, files or processes.
