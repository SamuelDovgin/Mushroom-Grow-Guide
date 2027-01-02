// One command for the site's integrity: `npm run check` (or `node scripts/check.mjs`).
// Fails on a dead internal link, an unused or missing source, a route number typed outside
// route.js, a price older than 90 days, a page that fails to render, or a module nothing imports.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { webcrypto } from 'node:crypto';

globalThis.crypto ??= webcrypto;
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);

const { sources } = await import('../content.js');
const { missingSources } = await import('../ui.js');
const { routeData, siteMap, primaryNav, legacy, anchorPrefix, parseHash } = await import('../site.js');
const { guarded } = await import('../route.js');
const { priceDates, PRICE_MAX_DAYS } = await import('../purchase-catalog.js');
const { withDefaults, localDate } = await import('../journal.js');
const { applyPlanAction } = await import('../today.js');
const { listedStage } = await import('../sources-page.js');

const problems = [];
const fail = (area, message) => problems.push(`${area}: ${message}`);

// A state that exercises every page: a running clock, a bank cut from the clean-up plates and not yet proven, Jar A and
// Jar B, buckets with harvests, grain jars made for a bucket from Jar B, a bucket in prep, a restart plate from a vault
// vial, a second culture's kit started (so its plates, jars and vault come next in the grow planner) and its grain in
// prep, and a trial.
const state = withDefaults();
applyPlanAction(state, { arrival: '2026-11-01' });
applyPlanAction(state, { date: ['clone', '2026-11-10'] });
state.bank.push({ id: 'bank1', log: [], lastCheck: '', strain: 'Pearl oyster', code: 'PO1', type: 'water', count: 20, left: 17, generation: 2, banked: '2026-11-20', location: '', notes: '', source: 'g5' });
state.grows.push(
  { id: 'g1', name: 'Bucket 1', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Fruiting', started: '2026-11-05', packed: '2026-11-26', pins: '2026-11-28', expected: '', culture: 'PO1 · P2 · W01', passage: 5, loss: '', cost: 25, dry: 4536, notes: '', vendor: '', harvests: [{ id: 'h1', date: '2026-11-30', weight: 450 }] },
  { id: 'g2', name: 'Bucket 2', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Lost', started: '2026-11-20', packed: '', pins: '', expected: '', culture: '', passage: 3, loss: 'Green mold', cost: null, dry: null, notes: '', vendor: '', harvests: [] },
  { id: 'g3', name: 'Grain jars for O2', species: 'Pearl oyster', method: 'Grain bag', stage: 'Colonizing', started: '2026-12-01', prepared: '2026-11-30', bucket: 'O2', count: 1, prep: ['soak', 'simmer'], source: 'g6', packed: '', pins: '', expected: '', culture: '', passage: 5, loss: '', cost: null, dry: 217, notes: '', vendor: '', harvests: [] },
  { id: 'g4', name: 'O1', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Prep', started: '2026-12-07', prepared: '2026-12-07', prep: ['weigh'], packed: '', pins: '', expected: '', culture: '', passage: null, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] },
  { id: 'g5', name: 'Clean-up plates', species: 'Pearl oyster', method: 'Agar plates', role: 'cleanup', count: 2, stage: 'Ready', started: '2026-11-12', ready: '2026-11-19', packed: '', pins: '', expected: '', culture: '', passage: 2, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] },
  { id: 'g6', name: 'Jar B', species: 'Pearl oyster', method: 'Liquid culture jar', role: 'jarB', count: 1, stage: 'Ready', prepared: '2026-11-18', started: '2026-11-26', ready: '2026-12-05', prep: ['mix', 'lid', 'cook', 'clear'], source: 'g7', packed: '', pins: '', expected: '', culture: '', passage: 4, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] },
  { id: 'g7', name: 'Jar A', species: 'Pearl oyster', method: 'Liquid culture jar', role: 'jarA', count: 1, stage: 'Colonizing', prepared: '2026-11-18', started: '2026-11-20', source: 'g5', packed: '', pins: '', expected: '', culture: '', passage: 3, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] },
  { id: 'g8', name: 'Restart plate', species: 'Pearl oyster', method: 'Agar plates', role: 'restart', count: 1, stage: 'Colonizing', started: '2026-11-21', source: 'bank1', packed: '', pins: '', expected: '', culture: '', passage: 3, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] },
  { id: 'g9', name: 'Grain jars for L1', species: 'Lion’s mane', method: 'Grain bag', stage: 'Prep', started: '2026-12-06', prepared: '2026-12-06', bucket: 'L1', count: 2, prep: ['soak'], packed: '', pins: '', expected: '', culture: '', passage: null, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] },
  { id: 'g10', name: 'Lion’s mane kit', species: 'Lion’s mane', method: 'Ready-to-fruit kit', stage: 'Pinning', started: '2026-12-02', targets: { kind: 'kit', saved: '2026-12-02' }, packed: '', pins: '', expected: '', culture: 'LM1 · P0 · kit', passage: 0, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] });
state.trials.push({ id: 't1', template: 'baseline', started: '2026-11-26', a: 'g1', b: '', result: '', finished: '2026-12-01' });

// Count which sources each page reads.
let tracking = true;
const cited = new Set();
for (const key of Object.keys(sources)) {
  const value = sources[key];
  Object.defineProperty(sources, key, { get() { if (tracking) cited.add(key); return value; }, enumerable: true, configurable: true });
}

const { renderPage } = await import('../pages.js');
const { homePage } = await import('../home.js');
const { growsAction } = await import('../planner.js');
const { batchSheet, vaultSheet } = await import('../planner-drawer.js');
const { addKinds, addSheet } = await import('../planner-add.js');

const html = {};
for (const route of Object.keys(routeData)) {
  tracking = route !== 'resources';
  try { html[route] = renderPage(route, state); } catch (error) { fail('render', `#${route} threw ${error.message}`); html[route] = ''; }
}
tracking = true;
try { html.home = homePage(state); } catch (error) { fail('render', `home threw ${error.message}`); html.home = ''; }

// The planner's header button, and everything its sheet can show: each batch's and vault entry's drawer, and each Add
// form. One at a time is on the page with the board, so each is read together with it.
if (html.grows) html.grows = growsAction + html.grows;
const sheets = {};
const sheet = (name, draw) => { try { const { kicker, title, body, art = '' } = draw(); sheets[name] = kicker + title + art + body; } catch (error) { fail('render', `the ${name} sheet threw ${error.message}`); } };
for (const grow of state.grows) sheet(grow.name, () => batchSheet(state, grow, localDate()));
for (const entry of state.bank) sheet('vault', () => vaultSheet(state, entry, localDate()));
sheet('Add', () => addSheet(state));
for (const [what] of addKinds) sheet(`Add ${what}`, () => addSheet(state, what));

// Rendered text and ids.
const drawn = [...Object.entries(html), ...Object.entries(sheets).map(([name, body]) => [`grows (${name})`, html.grows + body])];
for (const [route, page] of drawn) {
  for (const bad of ['undefined', 'NaN', '[object Object]', 'Invalid Date', '${']) if (page.includes(bad)) fail('text', `#${route} shows “${bad}”`);
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) fail('ids', `#${route} repeats id ${[...new Set(dupes)].join(', ')}`);
}

// Internal links: every page, the menus, the header and the redirects.
const idsOf = route => new Set([...(html[route] ?? '').matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
const idCache = {};
function checkHash(hash, from) {
  if (!hash || hash === 'main' || hash === 'home') return;
  const [route, anchor] = parseHash(hash);
  if (route === 'home') return fail('links', `${from} links to #${hash}, which is no page`);
  if (!anchor) return;
  idCache[route] ??= idsOf(route);
  if (!idCache[route].has((anchorPrefix[route] ?? '') + anchor)) fail('links', `${from} links to #${hash}; #${route} has no id “${(anchorPrefix[route] ?? '') + anchor}”`);
}
for (const [route, page] of [...Object.entries(html), ...Object.entries(sheets).map(([name, body]) => [`grows (${name})`, body])]) {
  for (const [, hash] of page.matchAll(/href="#([^"]*)"/g)) checkHash(hash, `#${route}`);
  // Links into the research archive must point at a file that is in the repository.
  for (const [, file] of page.matchAll(/href="(research\/[^"#]+)/g)) if (!existsSync(new URL('../' + file, import.meta.url))) fail('links', `#${route} links to ${file}, which is not in the repository`);
}
const indexHtml = readFileSync('index.html', 'utf8');
for (const [, hash] of indexHtml.matchAll(/href="#([^"]*)"/g)) checkHash(hash, 'index.html');
for (const [, routes] of siteMap) for (const route of routes) if (!routeData[route]) fail('links', `menu lists #${route}, which is no page`);
for (const [route] of primaryNav) if (!routeData[route]) fail('links', `header links to #${route}, which is no page`);
for (const [from, to] of Object.entries(legacy)) checkHash(to, `redirect from #${from}`);

// Sources: every key cited on a page or deliberately listed in the Sources index; none missing.
for (const key of missingSources) fail('sources', `“${key}” is cited but not defined`);
for (const key of Object.keys(sources)) if (!cited.has(key) && !listedStage(key)) fail('sources', `“${key}” is cited nowhere and not listed in the Sources index`);

// Route numbers typed outside route.js.
const files = readdirSync('.').filter(file => file.endsWith('.js') && file !== 'route.js');
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const phrase of guarded) if (text.includes(phrase)) fail('route values', `${file} types “${phrase}”; print it from route.js`);
}

// Prices.
const stale = priceDates(localDate()).stale;
if (stale.length) fail('prices', `${stale.length} prices are older than ${PRICE_MAX_DAYS} days: ${stale.join(', ')}`);

// Modules the site never loads.
const reached = new Set();
(function walk(file) {
  if (reached.has(file)) return;
  reached.add(file);
  for (const [, next] of readFileSync(file, 'utf8').matchAll(/from '\.\/([\w-]+\.js)'/g)) walk(next);
})('app.js');
for (const file of files.concat('route.js')) if (!reached.has(file)) fail('modules', `${file} is not imported by app.js or anything it loads`);

const pages = Object.keys(html).length;
const links = [...Object.values(html), ...Object.values(sheets)].reduce((sum, page) => sum + [...page.matchAll(/href="#/g)].length, 0);
console.log(`Checked ${pages} pages and ${Object.keys(sheets).length} planner sheets, ${links} internal links, ${Object.keys(sources).length} sources (${cited.size} cited on pages), ${guarded.length} guarded phrases in ${files.length} files, and every price date.`);
if (problems.length) {
  console.log(`\n${problems.length} problem${problems.length === 1 ? '' : 's'}:`);
  for (const problem of problems) console.log('  ✗ ' + problem);
  process.exit(1);
}
console.log('✓ No problems found.');
