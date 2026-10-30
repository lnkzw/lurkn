# Release acceptance

## Current implementation status (2026-10-31)

Version 0.1.2 is prepared as a local test candidate, with reviewed changes split
into local commits. No push, tag, package-manager activation or release
publication is part of this work. The latest GitHub release has not been queried.
Existing icon, updater and packaging work is preserved alongside the security
and QA changes. See [local-install.md](local-install.md) for the user-local Linux
installation and the manual handover from an already running AppImage.

| Workstream | Implemented | Remaining gate |
| --- | --- | --- |
| Session storage | Private temporary file, sync before atomic replace, failed-write/replace and Unix permission/symlink tests | Native CI, especially Windows replacement |
| Review hygiene | Changelog/release-status corrections; separate local commits using the groups below | Maintainer review before pushing |
| Native acceptance | Repeatable matrix below | Actual Linux/Windows/macOS installer and authenticated GUI checks |
| Distribution | Existing AUR/Scoop generation, checksum/schema/hook checks; updater ownership marker | Accounts, suitable public assets, native package tests, explicit activation |
| QA | Local CI recipes match main CI; channel-switch/reconnect, multiwindow IPC, 20,000-message burst and bounded history tests | Actual WebView end-to-end and rendered performance measurements |
| Maintainability | ChatHeader, KeyboardSettings and AdvancedSettings extracted; reactive EN/DE preview; Linux runner/container migration | Further settings sections; full translation/native error codes; hosted release run |

### Local checks for this working tree

- `cargo test --workspace --locked`: 515 passed; 7 intentionally ignored live/API
  or installed-environment checks.
- `pnpm test`: 233 passed across 32 files, including extracted component behavior.
- Shared AUR/Scoop metadata tests: 20 passed.
- Rust formatting, Clippy with warnings denied, ESLint, Svelte/TypeScript checks
  and the no-raw-HTML guard passed.
- All workflow files passed actionlint, including its ShellCheck integration.
- `pnpm tauri build --no-bundle` produced the Linux release executable. No
  installer, signed updater package or native GUI pass is implied.
- Generated IPC bindings remained byte-identical after regeneration. The new
  language field is committed together with its Rust source and frontend use.
- `cargo deny check licenses bans sources` passed; regenerated third-party
  notices match the checked-in working copy. Advisory checks are separate.

## Native matrix — fill in for each candidate

Record tag/commit, asset SHA-256, OS version, architecture, installer/package,
tester, date and evidence link. Use **pass**, **fail** or **not run**; do not turn
an earlier version's result, a Wine run or an IPC mock into a native pass.
All cells below start **not run** for the next candidate.

| Scenario | Linux | Windows | macOS |
| --- | --- | --- | --- |
| Clean install; first-launch warnings; app/license files present | not run | not run | not run |
| Login, restart, restored session, logout, login again | not run | not run | not run |
| Chat send/reply/emotes, channel switch, offline/reconnect | not run | not run | not run |
| Default and chosen browser; app/kiosk; synced window | not run | not run | not run |
| Tray hide/show/quit; light/dark icon and open menu | not run | not run | not run |
| Desktop notifications for live/whispers/highlights | not run | not run | not run |
| Settings/main/activity windows agree after changes and restart | not run | not run | not run |
| EN/DE preview switches live; other text stays English as disclosed | not run | not run | not run |
| Resize, narrow layout, fullscreen enter/exit, title-bar buttons | not run | not run | not run |
| OBS overlay: enable, chat, browser source, disable | not run | not run | not run |
| Upgrade from previous published version; session/settings retained | not run | not run | not run |
| Uninstall removes package files, retains user data | not run | not run | not run |

Also test a busy channel while scrolled up: history stays readable, unread and
stripe markers remain stable, then returning to the bottom cuts back to 500
messages. Unit/load tests prove bounded arrays, not frame rate or native RAM use.
For the migrated Linux workflow, confirm glibc 2.35 compatibility, no bundled
libwayland, startup on current Mesa, and all signed updater platform entries.

## Distribution, one channel at a time

1. **AUR:** obtain account and dedicated verified SSH credentials; use the latest
   public stable Debian asset. Review the generated package/artifact, install on
   a normal desktop, authenticate, chat, open a browser, upgrade and uninstall.
   Confirm the app only announces updates. Only then enable
   `AUR_PUBLISH_ENABLED`; verify the public package before documenting commands.
2. **Scoop:** create the bucket and scoped token; use a new Windows asset with
   ownership-marker support. Test WebView2 present and absent, paths with spaces,
   install, authenticated use, upgrade, uninstall and retained user data. Confirm
   no in-app install button. Only then enable `SCOOP_PUBLISH_ENABLED`.
3. **Homebrew:** start after those paths are accepted. Resolve ownership before
   writing a cask: a marker must not modify the signed/sealed `.app` bundle.
   Proposed policy is package-manager-owned updates; bundle-safe detection still
   needs implementation and a native test. No cask is claimed ready.
4. **winget:** submit only after the real NSIS install/upgrade/uninstall matrix
   passes; this path uses the installer rather than Scoop extraction. Confirm
   its update policy in the submission. No PR is opened automatically.

Keep publication disabled when a gate is missing. Do not create accounts,
request registration retries, upload credentials or publish to work around it.
Activation commands and secret names are in [release.md](release.md).

## Review/commit groups

These boundaries guide the local candidate commits; shared files are kept with
the changes they need:

1. **Existing artwork:** app/tray masters, generated icons and `tray.rs`.
2. **Existing packaging/updater:** AUR/Scoop templates, workflows, scripts and
   tests; `update.rs`; associated architecture/release documentation.
3. **Session security:** `lurkn-auth` storage and tests, manifests/lockfile.
4. **IPC correctness/QA:** chat/settings read models, tests, CI and just recipes.
5. **UI/i18n:** extracted components, catalogs/project, language wire type and
   generated bindings, Vite/package files and third-party notices.
6. **Release infrastructure/docs:** runner/container migration, acceptance matrix
   and final changelog alignment. Split shared-file hunks interactively after
   review; do not stage unrelated local assets or `.serena` metadata wholesale.

`cargo test --workspace --locked` regenerates `src/lib/ipc/bindings.ts`; never
edit it by hand. `just guard-bindings` compares against Git and should remain
clean after the source/generated pair is committed.

## Translation maintenance

Edit `messages/en.json` and `messages/de.json` with identical keys/placeholders.
Run `pnpm i18n:compile` (also run by `pnpm check` and the Vite plugin). Generated
`src/lib/paraglide` is ignored. `locale()` reads Rust-owned settings, and calls
pass the locale explicitly so every window updates without reload/localStorage.
The compiler's pinned message-format plugin is fetched on a cold build; warm
builds cache it in the ignored inlang project cache.
