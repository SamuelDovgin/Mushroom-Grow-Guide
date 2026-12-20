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
| Run sheet, journal, bank log, trials, backup | `today.js`, `journal.js`, `bank-log.js`, `trials.js`, `records.js` |
| My grows, the stage board (`#grows`) | `planner.js` (the board: its lanes and outlook, each card with its prep list and one-tap moves, the Not started rows, and the Vault lane’s cards, which use `bank-log.js`), `planner-model.js` (each batch’s lane, recipe, windows, flushes and standing, and what it was made from with its P number; pure); tests in `tests/planner.test.mjs` (model) and `tests/journal.test.mjs` (board and moves) |
| Pure calculations | `calc.js` (covered by `tests/`) |
| Fix page and bench cards | `fix.js`, `session-cards.js` |
| Prices and the first order | `purchase-catalog.js` (each price carries its checked date), `cart.js` |
| Sources | `content.js` (`baseSources`), `sources-extra.js`, `sources-fix.js`; index in `sources-page.js` |
| Paper Archive and local literature workflow | [Paper archive guide](research/paper-archive/README.md) and `$mycology-paper-summary` |
| Research archive | `research/` — additive only; see `research/README.md`, [10 · Frontier scan](research/10_frontier_and_upkeep/README.md), and [11 · Mycology frontiers and field notes](research/11_myco_frontiers_and_field_notes/README.md) |

Records (journal, bank log, run sheet, trials) are saved in the browser. The Records page saves and restores a backup file.

## Improving the site

[IMPROVEMENTS.md](IMPROVEMENTS.md) is the audit of 2026-12-08: where the app needs the most work, the changes ranked by how much they help, and the design the grow planner in My grows was built from, with what is built so far.
