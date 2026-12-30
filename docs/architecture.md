<!-- markdownlint-disable MD013 -->

# Architecture

TypeScript and Vite, with no UI framework and no runtime dependencies. The UI is plain DOM. The picture is an SVG string that is rebuilt on every change. Raster export draws that SVG onto a canvas.

## Layout

```text
index.html        app entry page
gallery.html      dev-only page that shows every part at a large size (not built)
public/           favicon, app icons, manifest
src/
  main.ts         entry: loads the language dictionary, then app.ts
  app.ts          UI assembly, drag handling, save buttons (largest file)
  state.ts        State type, defaults, pose presets, normalize(), undo/redo
  figure.ts       skeleton math and stickman drawing
  figures.ts      add / duplicate / delete / flip for the 2nd and later stickmen
  parts.ts        definitions of faces, hands, accessories, held items, effects
  items/          drawing code for accessories, held items and effects
  bubble.ts       speech-bubble shapes
  layers.ts       layer names, default stacking order, reordering
  designs.ts      "My designs" saved in localStorage
  export.ts       SVG / PNG / JPG / WebP export
  settings.ts     settings JSON export and import
  i18n.ts         language switching and t()
  locales/        one dictionary per language
  svg.ts, ui.ts   small SVG helpers and UI widgets
  demo.ts         dev-only sample drawings (not in the build)
  style.css
```

## Data model

- `State` holds the first stickman at the top level (`body`, `pose`, `acc`, ...) and further stickmen in `figures` (an array of `FigureState`). Saves made before multi-figure support have no `figures` and load as the first stickman.
- Layer IDs: the first stickman uses `fig:body`, `acc:cap`, `held:0`, `fx:<name>`. Later stickmen are prefixed with their index (`1/fig:body`, `2/acc:cap`). Text is shared by the whole picture (`text:0`).
- `offsets` (moved amounts) and `layerOrder` (stacking) are keyed by layer ID. Per-item colors (`colors`) are kept per stickman, with IDs that have no prefix.
- Deleting a stickman renumbers the later ones, including their layer IDs (see `figures.ts`).
- Default stacking: one block per stickman (later ones in front), and text in front of everything.

## Loading outside data

State can come from localStorage, a settings JSON file, metadata embedded in an SVG, a share link, or saved designs. All of it goes through `normalize()` in `state.ts`, which checks types and ranges and falls back to defaults. When you add a field to `State`, add its validation there and keep old saves loading.

## Names stored in saved data

Pose, face, item, held item and effect names (for example `Normal`) are stored in saved data as keys. They are English, and the UI translates them for display with `t()`. Renaming one breaks existing saves and share links unless you add a migration in `normalize()`.
