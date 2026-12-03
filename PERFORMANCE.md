# Performance budget

The atlas is a static single-page app. Speed is protected by a budget,
not by good intentions: the checks below run inside `npm test`
(scripts/validate.mjs) and fail the run when they are crossed.

## How loading works since v13

The app is split by view. The first download is only what the home
(map) view needs:

- `index.html`
- the entry JS chunk (shell, home band, world map, fighter card, and
  the core dataset the home view renders from)
- the CSS file

Every other view (Explorer, Search, fighter profiles, the Rooms,
Iconic Images, the GOAT Index, the Simulator, and the rest) is a
separate chunk the browser fetches the first time the reader opens
that view. A cold visit on a fighter or venue deep link
(`#/fighter/<slug>`, `#/venue/<slug>`) loads that view's chunk and
then renders the page, exactly as it did before the split.

## The budget

- Initial load, entry JS plus CSS, gzipped: **at most 345,000 bytes.**
  Measured at the v13 split: 305,912 bytes gzipped (1,132,671 raw).
  Before the split the single bundle measured 359,827 bytes gzipped
  (1,317,196 raw), which is why the budget sits where it does: about
  12 percent of headroom over the split build for ordinary dataset
  growth, and tight enough that merging the views back into the
  entry, or letting a heavy dataset creep into it, fails the gate.
- Thumbnails only: no image reference in the data may point at a
  full-resolution Wikimedia original. Every photograph must use a
  thumbnail URL (thumb.wikimedia.org, or a /thumb/ path). Before v13,
  115 photographs pointed at originals; they were converted to
  thumbnails of the same Commons files at the largest standard width
  not exceeding the original (Wikimedia only generates standard
  widths: 250, 330, 500, 960, 1280, 1920 and up).

## The v15 dataset split

By December 2026 the atlas had grown to 974 fighters and the initial
load sat at 342,589 bytes gzipped, within 2,500 bytes of the budget,
with a 50 fighter expansion still to land. The fix was a second
split, this time by dataset rather than by view. The detail datasets
(images, key bouts and fun facts) moved out of the entry into a lazy
details chunk (src/lib/details.ts) that loads with the first view
that needs photographs, timelines or facts. The home view never
touches it: the hero photograph and the headline counts it renders
live in two small files of their own (src/data/hero.json, an exact
copy of the hero record in images.json, and src/data/fact-index.json,
a count index the validator recomputes from the detail datasets on
every run, so the two can never drift apart). The home page's daily
panel also moved into the lazy set.

Measured initial load after the split, before the expansion:
256,969 bytes gzipped. After the v15 expansion (1,024 fighters, 53
venues, 282 images): 262,612 bytes gzipped, leaving about 82,000
bytes of headroom under the unchanged budget.

## The shipping gate

```
npm run build
npm test
```

`npm test` prints the full chunk table (initial versus lazy, raw and
gzip) on every run, so growth is visible even when it is legal. The
size checks only bite when `dist/` exists, which is why the build
comes first.

## Raising the budget

If a deliberate change needs more room (a much bigger roster, a new
home-view feature), raise INITIAL_GZIP_BUDGET in
scripts/validate.mjs in the same commit, and note the new measured
size and the reason here. Never raise it just to make a failing run
pass without understanding what grew.
