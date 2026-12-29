# Testing

`scripts/gates.sh` runs everything; CI runs the same script.

| Covered by tests | How |
| --- | --- |
| Domain rules, filters, commands, settings | `core`, plain functions |
| Payloads of Twitch and the emote providers | `wire`, recorded shapes and malformed input |
| Every behaviour of the app | `state`: messages in, state and jobs out |
| The served pages | `pages`: a real server on loopback, with token, host, method and stream checks |
| Line breaking, picture frames | `app` |

Not covered by an automatic test:

- **Anything behind a login.** Calls to Helix, EventSub subscriptions, sending, whispers and
  moderation have been written from the documentation and the original, and have not been run
  against a real account. Do this by hand before relying on it: log in, open a live channel,
  send a message, reply, open a profile, send a whisper, time out a test account, log out.
- **The look of the window.** `scripts/preview.sh` draws every view for looking at.
- **The pages' JavaScript.** The gates only parse it. It was run once in headless Chromium.

A bug gets a test that fails before it gets a fix.
