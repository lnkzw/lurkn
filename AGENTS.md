# Working on this project

## Process

1. Find the package that owns the behaviour (docs/architecture.md §1). Rules go into `core` or
   `state`, never into `app`.
2. Write the test first; for a bug, one that fails.
3. `scripts/gates.sh` must pass. After changing a view, run `scripts/preview.sh` and look.
4. After changing a manifest, run `blood pkg lock` and commit `package.lock`.
5. Commit in small steps: `feat(state): …`, `fix(net): …`. Update docs/parity.md when a gap
   closes or opens, and docs/decisions.md when a decision changes.

Never widen a package's `caps` to make something compile; move the code instead. Never print or
log a token.

## Looking things up

`blood guide`, `blood guide ui`, `blood map --sig 'std.text.*'`, `blood show Name`.

## Traps in Blood 0.0.26

- Slicing a `str` inside a character stops the program. Find a boundary first, or compare bytes.
- `$` starts an interpolation; write `$$` for the sign.
- `Vec` has `append_move` and `append_cloned`, no `extend`. Joining is `std.text.join`.
- Channels, sinks, tasks and `Shared` are linear: release each on every path. Do fallible work
  before creating them.
- `std.sys.Clock.sleep` ignores cancelling; `std.tasks.sleep` does not.
- `View.on_input` belongs to the container or node closed last: call it after the brace. Inside, before
  any child, it does nothing, and after a child it lands on that child. `on_click` goes inside.
- A left press reaches only the topmost node with any handler, even one whose mask leaves it out.
- Only the body of `main` or a test may provide `ui.WindowHost`.
- Definitions share one namespace per package, private ones and tests included.
