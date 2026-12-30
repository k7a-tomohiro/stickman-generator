<!-- markdownlint-disable MD013 -->

# Adding parts

Add one entry to the right table in `src/parts.ts` (the drawing code for items is in `src/items/`). It then shows up in the picker and its thumbnail automatically. Run `npm run dev` and open `http://localhost:5173/gallery.html` to see every part at a large size, with black, white and filled heads.

Also add the display name to each `src/locales/*.ts` (English is the key) (see [translations.md](translations.md)).

## Coordinates

| Table | Coordinates |
| --- | --- |
| `FACES` | Head-local. Head radius = 2, origin = head center. Eyes at x = ±0.7, mouth at y ≈ 0.6 to 1.1. |
| `ACCESSORIES` | Head-local. Head radius = 1. Set `cat` (hat / hair / face / body) and `layer` (behind or in front of the head, over the torso, behind the legs, behind the body). |
| `HELD` | Origin = wrist, unit = u (head radius = 3u). Draw it pointing up. |
| `EFFECTS` | Head-local. Head radius = 1. |

Effects that cover the whole body (circle, cross, concentration lines, applause, speed lines) must be listed in `BODY_FX`. They then use body coordinates: origin = center of the visible figure (top of head to feet), unit = 1/5 of the standing height. The second argument gives the body extents and the wrist and foot positions, so the effect fits any proportions (2.5 to 5 heads) and pose.

## Colors

Use one of: `'c'` (chosen color), `'d'` / `'dd'` (darker), `'m'` / `'l'` (lighter), `'k'` (outline black), `'w'` (white), `'n'` (none), or `#rrggbb`. Item colors are separate from the figure's line and fill colors, so changing the body color does not change items.

## Drawing order for items

Draw fill, then shadow (bottom right), then highlight (top left), then outline. `h.blob(shape, { rim, shade, hi })` does this in order and clips shadow and highlight to the shape. Draw patterns inside `h.clip(shape)`.

## Checklist

1. Add the entry.
2. Check it in `gallery.html`.
3. Add translations.
4. Run `npm run build`.
