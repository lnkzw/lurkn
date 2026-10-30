# Local Linux test installation

Version 0.1.2 is a local test candidate, not a published release. This installation
uses the current machine's libraries; it does not test AppImage portability or
Pacman/AUR packaging. No root access or system package changes are needed.

## Installed files

- Executable and license files: `~/.local/lib/lurkn/0.1.2/`.
- Command: `~/.local/bin/lurkn`, linked to that executable.
- Application-menu entry: `~/.local/share/applications/io.github.lnkzw.lurkn.desktop`.
- Icon: `~/.local/share/icons/hicolor/256x256/apps/io.github.lnkzw.lurkn.png`.

The executable is a production build from `pnpm tauri build --no-bundle`.
`BUILD.txt` beside it records the source commit and executable SHA-256.
The installation does not read, copy, overwrite or remove Twitch credentials,
settings, chat history or the system keyring. The app uses the same user profile
as other Lurkn installations; launching it can update that profile normally.

## Start the correct version

If another Lurkn is already running, use its tray menu to **Quit** first.
Closing only its window may leave it running. The single-instance mechanism
otherwise opens that existing app rather than the new executable.

Then open **Lurkn** from the application menu, or run:

```sh
~/.local/bin/lurkn
```

Check that Settings shows **0.1.2** before testing. Run through
[release-acceptance.md](release-acceptance.md), starting with session restoration,
chat/channel switching, window settings, tray and notifications. Login and
authenticated message sending remain manual tests.

Updates are manual for this unbundled installation. Its in-app updater must not
offer to install a release. An existing AppImage remains untouched and can still
be launched after quitting this candidate; using an older version with a profile
already written by a newer version is not guaranteed to preserve new settings.

## Remove this test installation

Quit the candidate first. Remove only the files listed above, after checking that
the command and desktop entry still belong to this installation. For the exact
layout documented here:

```sh
test "$(readlink "$HOME/.local/bin/lurkn")" = "$HOME/.local/lib/lurkn/0.1.2/lurkn" &&
  rm "$HOME/.local/bin/lurkn"
rm "$HOME/.local/share/applications/io.github.lnkzw.lurkn.desktop"
rm "$HOME/.local/share/icons/hicolor/256x256/apps/io.github.lnkzw.lurkn.png"
rm "$HOME/.local/lib/lurkn/0.1.2/lurkn" \
  "$HOME/.local/lib/lurkn/0.1.2/LICENSE" \
  "$HOME/.local/lib/lurkn/0.1.2/THIRD_PARTY_LICENSES.md" \
  "$HOME/.local/lib/lurkn/0.1.2/BUILD.txt"
rmdir "$HOME/.local/lib/lurkn/0.1.2"
rmdir "$HOME/.local/lib/lurkn"
```

Do not remove `~/.config/lurkn`, `~/.local/share/lurkn` or keyring entries as part
of uninstalling the executable; those belong to the user profile.
