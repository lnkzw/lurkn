# Decisions

1. **Native window instead of a WebView.** Blood ships `ui`; a WebView would have meant C
   bindings and a second language. The price is in [parity.md](parity.md): emoji only as pictures, no
   screen reader support, no input methods on Wayland.
2. **State as pure functions with jobs as output.** `state` has no capabilities, so the
   compiler guarantees that its tests cover the behaviour without mocks.
3. **JSON files instead of SQLite.** The data is small and always read whole. Files are
   replaced atomically; one that cannot be read is renamed to `*.broken`, not overwritten.
4. **An own data folder and keyring entry.** Twitch replaces the refresh token on every use, so
   two programs sharing one session would log each other out.
5. **The pages are kept as HTML and JavaScript.** They run in the reader's browser and in OBS.
   They are the original's pages with the server side ported.
6. **Whispers and moderation by a separate login button**, so the plain login asks for less.
7. **`-fno-vectorize`.** Clang 23.1 miscompiled some of Blood's loops with vectorization on.
   It is set in the wrapper that `scripts/setup-wgpu.sh` writes. Remove it once a newer Clang
   or Blood passes the tests without it.
8. **Lint warnings fail the gates, advice does not.** Most remaining advice is about results
   dropped on purpose, such as removing a file that may not exist.
9. **D-Bus by hand for the tray.** Blood has no D-Bus package. `tray` speaks the part a
   StatusNotifierItem and its menu need, over `std.sys.Unix`, and polls the socket eight times a
   second. Without a tray, closing the window ends the program.
10. **The original's settings are imported once**, on the first start beside it, and again only by
   a button. Its SQLite file is opened read only with `bsqlite`. The settings that were here
   before stay in `settings.before-import.json`.
11. **One Lurkn at a time**, held by a lock on `running` in the data folder, which the system frees
   even after a crash. A second start leaves a file `show` there and ends: a window in the tray
   opens, for one that is open there is a notification, since Blood's `ui` cannot raise a window.
12. **Streams stay in a real browser.** Blood Browser, the engine written in Blood, plays no video, and
    Twitch turns down logins in embedded engines. The player goes by the browser's login on
    twitch.tv, not by Lurkn's, and shows ads without it. An option gives streams a profile of
    their own in the installed browser, one folder for each, off by default. Fetching a Chromium
    was left out: some 420 MB, and its security updates would be ours.
13. **The code speaks English, tables the rest.** `core/words.blood` (German) and `core/words_*.blood`
    have the English text as their key,
    with gaps (`Reply to {}`), and are asked only when a text is shown. So errors from any package
    need no codes. `scripts/check-words.py` in the gates finds texts without an entry, and entries
    nobody uses. Only Lurkn's own words may go through it, never what somebody wrote.
    Flags beside the languages are drawn in `app/signs.blood`: the toolkit shows no coloured emoji on
    Linux.
14. **The log holds no chat.** It notes starts, the connection and failures, in the data folder that
    only the reader's account can open. `core.redact` runs where the file is written, so no caller
    can forget it.
15. **Nothing floats over the player.** Twitch does not allow it and may refuse to play. Chat in the
    synced window is a column beside it, with its own look, kept by the browser and not by Lurkn.
16. **The window's port and token last.** That trades a token of one session for a window that
    connects again by itself. What it grants shrank to reading.
17. **Agents ask through a socket, not through the window.** `lurkn ctl` and `lurkn mcp` send a
    question to the Lurkn that runs, and `Model.answer` decides, in `state`, like every other rule.
    Settings are reached by their path in the settings file, so a new one needs no new command.
    Writing in chat has no question at all, rather than one that is refused.
18. **Emoji are pictures from this computer's font.** `core/emoji.blood` finds them, `host/emoji.blood`
    reads the PNG out of the font, and the window draws it like an emote, so nothing is fetched. A
    text field draws its own text: it gets a copy of the window's font, made at every start, in
    which each emoji is a wide gap, and the pictures lie over the gaps.
19. **No YouTube chat.** Built, used for an evening and taken out again (`git log --grep YouTube`).
    Google counts the limit for the whole app and wants one project per app, so every reader would
    need a key of their own, which lasts five hours a day; messages came 10 to 30 seconds late.
    Lurkn's own server would solve it, but Lurkn stays a program that needs nobody's upkeep.
20. **Lurkn replaces itself, but only with what we signed.** Blood's TLS is unaudited, so an update
    is believed for its Ed25519 signature, not for where it came from. The signed file names version
    and checksum, so an old release cannot pass for a new one. The key is with whoever releases, not
    in CI: a stolen GitHub account cannot reach installed programs. `install.sh` does the replacing,
    as for the first install, and the new program takes over the process, because a service manager
    would end a child with its parent. That one call into C is all that `succeed` holds.
