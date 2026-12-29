# Third-party software

This package contains, besides Lurkn (MIT, see `LICENSE`):

| What | Where | License |
| --- | --- | --- |
| [wgpu-native](https://github.com/gfx-rs/wgpu-native) v29.0.1.1 and the Rust crates it is built from | `lib/lurkn/libwgpu_native.so` | MIT or Apache-2.0 |
| The runtime and packages of [Blood](https://github.com/anomalyco/blood) 0.0.26 | `bin/lurkn` | see `blood/LICENSE` and `blood/THIRD-PARTY-NOTICES.md` |
| [SQLite](https://sqlite.org/copyright.html), through Blood's `bsqlite` | `bin/lurkn` | public domain |

The system's own Wayland, XCB, xkbcommon, FreeType, HarfBuzz, Fontconfig and Vulkan libraries are
used and not included.
