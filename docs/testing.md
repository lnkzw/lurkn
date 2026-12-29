# Testing

`scripts/gates.sh` runs everything; CI runs the same script.

| Covered by tests | How |
| --- | --- |
| Domain rules, filters, commands, settings | `core`, plain functions |
| Payloads of Twitch and the emote providers | `wire`, recorded shapes and malformed input |
| Every behaviour of the app | `state`: messages in, state and jobs out |
| The served pages | `pages`: a real server on loopback, with token, host, method and stream checks |
| The tray's messages and menu | `tray`: encoding, malformed input, what a click means |
| Line breaking, picture frames | `app` |

Not covered by an automatic test:

- **Most of what is behind a login.** Login, follows, live chat, badges and history have been used
  with a real account. Sending, whispers, moderation and pins have not. Do this by hand before relying on
  them: send a message, reply, open a profile, send a whisper, time out a test account, log out.
- **The tray on a real desktop.** It was tried with Noctalia on Hyprland: hide, show, open from the
  menu, quit.
- **The look of the window.** `scripts/preview.sh` draws every view for looking at.
- **The pages' JavaScript.** The gates only parse it. It was run once in headless Chromium.

A bug gets a test that fails before it gets a fix.
