# Architecture

## 1. Packages

| Package | Does | May use |
| --- | --- | --- |
| `core` | domain types, settings, rules, filters, commands, palette | nothing |
| `wire` | parses EventSub, chat history and the emote providers | nothing |
| `state` | the whole app state and every rule about it | nothing |
| `net` | login, Helix, providers, the EventSub connection | network, clock, random |
| `host` | keyring, files, browsers, notifications, installing an update | files, processes, environment |
| `pages` | the synced window and the OBS overlay | network, clock, random |
| `control` | the socket for scripts and agents, `lurkn ctl`, `lurkn mcp` | files, sockets, standard streams |
| `tray` | the tray icon and its menu over D-Bus | the session bus's socket, clock |
| `succeed` | hands the process over to an updated program | two C functions |
| `app` | the window, the tasks, `main` | all of the above, and the GPU |

Dependencies point one way: `core` ← `wire` ← `state`, `core` ← `host`, and `app` on top. The
capabilities are in each `package.blood`; the compiler enforces them.

## 2. The loop

```
 worker tasks ──News──▶ inbox ─▶ Model.hear ─┐
                                             ├─▶ Model ──▶ draw
 clicks and keys ──────Msg────▶ Model.act ───┘     │
        ▲                                          ▼
        └────────────── hand_out ◀── Job ── Model.take_jobs
```

- `Model` (`state/model.blood`) is owned by the window's thread and touched by no other.
- `Model.act(Msg)` takes what the reader does, `Model.hear(News)` what the world reports. Both
  are plain functions. They leave `Job`s behind instead of doing anything themselves.
- `app/loop.blood` hands each job to a task and feeds the answers back. The loop wakes at least
  every 60 ms, so chat is drawn in batches.

So every behaviour can be tested without a window, a network or a clock.

## 3. Tasks

All live in one `scope` in `app/main.blood`.

| Task | Number | Work |
| --- | --- | --- |
| `worker` | 3 | Twitch calls, links, notifications |
| `keeper` | 1 | all file writes, in order |
| `painter` | 4 | downloads and decodes pictures |
| `listener` | 1 | the EventSub connection |
| `page_host` | 2 | the synced window, the overlay |
| `tray_keeper` | 1 | the tray icon |
| `run_control` | 1 | questions of scripts and agents |

On quit the channels close, `keeper` finishes its queue, and the others are cancelled. Every
wait in a task must be cancellable: `std.tasks.sleep`, not `Clock.sleep`.

C calls into the window system are not thread-safe, so `ui.WindowHost` is provided in `main`
and never reaches a fork. The compiler rejects it otherwise. The same holds for `std.sys.Env`.

## 4. A chat message

EventSub frame → `wire.parse_event` → `ChatNews` → `Model.hear` → rules, filters and emotes
(`dress`) → `Model.log` (the last 500) → `flow` → rows of text and pictures. The same message
goes to the pages as `Job.PageMessages`.

The toolkit cannot put pictures into text, so `app/flow.blood` breaks lines itself. The log is
drawn from the bottom up, only as many messages as fit; the wheel moves by whole messages.

## 5. Pictures

`Model.pictures()` lists what the state shows. Missing ones go to a `painter`, which scales
them to 96 px at most and keeps up to 40 frames of a GIF. The window uploads them to the GPU
and releases unused ones once it holds 1200. A 100 ms timer runs only while one of the latest
40 messages contains a moving emote.

## 6. Twitch

The device code flow with a public client id. Tokens are renewed before they expire and once
after a 401. One EventSub socket carries the subscriptions of the open channel, and of the
reader's own while the overlay shows it. The connection reconnects with growing pauses.
Protocol details are in the original's `docs/architecture.md`, §3 to §6.
