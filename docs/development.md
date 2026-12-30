<!-- markdownlint-disable MD013 -->

# Development and release

## Requirements

Node.js 22 or later.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at <http://localhost:5173> |
| `npm run typecheck` | `tsc --noEmit` (strict, no unused locals or parameters) |
| `npm run build` | Typecheck, then build into `dist/` |
| `npm run preview` | Serve the production build |

## Dev-only tools

- `http://localhost:5173/gallery.html` shows every part at a large size. It is not in the build.
- `#tab=text&demo=bubbles` in the URL starts on a tab and loads a sample drawing from `src/demo.ts`. Names: `bubbles`, `tails`, `designs`, `family`, `fxbody:<effect>[,<pose>]`. Not in the build.

## CI

`.github/workflows/ci.yml` runs `npm ci` and `npm run build` on every push to `main` and on every pull request.

## Release

`.github/workflows/release.yml` builds and deploys `dist/` to GitHub Pages on every push to `main`.

One-time setup: Settings → Pages → Source → "GitHub Actions".

### Google Analytics (optional)

The app loads GA4 only in a production build, and only when `VITE_GA_MEASUREMENT_ID` is set (for example `G-XXXXXXXXXX`). The dev server never loads it.

- GitHub Pages: set `VITE_GA_MEASUREMENT_ID` in `.github/workflows/release.yml`.
- Local build: put `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in `.env.local` (ignored by git), or set it on the command line.

The build uses `base: './'` (see `vite.config.ts`), so `dist/` also works when hosted in a sub-directory.

## Updating GitHub Actions

Pin to the major version (for example `actions/checkout@v7`) and check for new majors from time to time.

## Manual check before a release

There are no automated tests. After changes, open the app and check:

- Add, duplicate and delete a stickman; undo and redo.
- Drag an item, a held item, an effect and text; change the stacking order.
- Export PNG, JPG, WebP and SVG; load the exported SVG back in.
- Copy a share link and open it in a new tab.
- Reload to confirm that autosave restores the state.
- Switch the language.
