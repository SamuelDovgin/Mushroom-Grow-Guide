# The Mushroom Lab

A static guide to fruiting a pearl oyster kit, saving a culture from it, and growing a series of buckets. A named ‘Harbor Blue’ culture is the fallback. Serve `index.html` with any static server. The site has no build step.

```sh
python3 -m http.server 8417   # then open http://localhost:8417
npm run check                 # links, sources, route values, price dates, unused modules
npm test                      # calculators, run-sheet dates, bank reminders, backups
```

## Changing a number

Every number on the route lives in `route.js` (`R`, `schedule`, `rules`, `firstOrder`, `agarUse`). Pages print from it, and `npm run check` fails if a guarded phrase is typed anywhere else.

1. Add a row to `decisions` in `route.js` saying what changed and why. It shows on the Decision log page.
2. Change the value in `R`.
3. Add a line to `research/CHANGELOG.md` if research drove the change.
4. Run `npm run check` and `npm test`.

## Where things live

| Area | Files |
| --- | --- |
| Routes, menus, redirects for old links | `site.js` |
| Reopening where you left off (the last page and section, kept in local storage) | `resume.js` (what a saved place may hold) and the saving and restoring in `app.js`; tests in `tests/resume.test.mjs` |
| Page bodies (DOM-free, rendered in Node by the check) | `pages.js` and one module per page |
| The plan and its illustrations | `plan.js`, `plan-art.js` |
| Current pearl oyster and lion’s mane bucket plan | [bucket-plan.js](bucket-plan.js) for the steps, [route.js](route.js) (`R.bucketPlan`) for the recipe, dimensions and hole patterns, and [bucket-holes.js](bucket-holes.js) for other bucket sizes, every species’ hole verdict and the hole trial numbers |
| Substrate energy explorer (`#substrate-energy`) | `substrate-energy.js` (page), `energy-model.js` (model), `energy-data.js` (parameters and evidence rows), `energy-charts.js` (charts), `sources-energy.js` (its sources); tests in `tests/energy.test.mjs` |
| Run sheet, journal, bank log, trials, Records page | `today.js`, `journal.js`, `bank-log.js`, `trials.js`, `records.js` |
| Backup | `backup.js` (what the file holds, when one is due, reading it back), and the Backup part of `app.js` (the share sheet or download, restore and its undo); buttons on the Grow planner, Records and Today; tests in `tests/backup.test.mjs` |
| Grow planner (`#grows`) | `planner.js` (the page: Today, the board's lanes and tiles, the calendar and the history), `planner-drawer.js` (the drawer a tile opens), `planner-add.js` (the ＋ Add forms), `planner-labels.js` (the boxes for what you wrote on each container, and counting on from one label to the next), `planner-recipes.js` (ratios, amounts and prep lists), `planner-words.js` (its wording, dates and bars), `planner-art.js` (its pictures), `planner-moves.js` (every change it saves), `planner-model.js` (each batch's lane, containers, windows and standing, what it was made from, and which run sheet tasks the record shows done; pure) and `planner-app.js` (its sheet, forms and addresses in the browser); tests in `tests/planner*.test.mjs` and `tests/journal.test.mjs` |
| Pure calculations | `calc.js` (covered by `tests/`) |
| Fix page and bench cards | `fix.js`, `session-cards.js` |
| Prices and the first order | `purchase-catalog.js` (each price carries its checked date), `cart.js` |
| Sources | `content.js` (`baseSources`), `sources-extra.js`, `sources-fix.js`; index in `sources-page.js` |
| Paper Archive and local literature workflow | [Paper archive guide](research/paper-archive/README.md) and `$mycology-paper-summary` |
| Research archive | `research/` — additive only; see `research/README.md`, [10 · Frontier scan](research/10_frontier_and_upkeep/README.md), and [11 · Mycology frontiers and field notes](research/11_myco_frontiers_and_field_notes/README.md) |

Records (journal, bank log, run sheet, trials, shopping list) are saved in the browser, as one object. The Grow planner and the Records page export it as a backup file and restore it.

## Improving the site

[IMPROVEMENTS.md](IMPROVEMENTS.md) is the audit of 2026-12-08: where the app needs the most work, the changes ranked by how much they help, and the design the first grow planner was built from, with what is built so far.
