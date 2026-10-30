# Lurkn icon

`icon-refined.vectorcraft` is the approved, editable app master: **E1 — Wölbung**.
It keeps the enlarged dark pupils and centred violet claws, with matte radial
lighting on the eyes and the S3 shadows under the eyes and claws. All app icons
use this design. Earlier explorations may remain locally in `quality-review/`
as reference; they are not part of the shipped artwork.

`icon-refined.svg`, `icon-refined.png` and `icon.png` are generated exports.
`tray-template.svg` and its VectorCraft companion contain the same eye contours
with transparent pupil cutouts, without the tile or claws. macOS receives a
48 × 36 px black-and-alpha image, displayed at 24 × 18 pt and tinted by AppKit.
Windows and Linux use the coloured app icon in the tray.

After editing and saving the native master in VectorCraft, regenerate with:

```sh
python scripts/icons.py --vectorcraft-cli /path/to/vectorcraft-cli
```

The command renders through VectorCraft and uses Tauri to generate the ICO,
ICNS and standard PNG sizes. It also updates the web icon and derives the macOS
template directly from the approved eyes. The native app master is never
overwritten by the export script.
