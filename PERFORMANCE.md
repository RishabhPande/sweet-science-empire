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
