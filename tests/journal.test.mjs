import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R, schedule } from '../route.js';
import { addDays, addMonths, bucketMix, costPerPound } from '../calc.js';
import { withDefaults, displayDate, grams, growForm, localDate, renderCare, saveJournal, usd, windowText } from '../journal.js';
import { growsPage, applyGrowAction, applyPrepTick } from '../planner.js';
import { rangeOf, recipeFor } from '../planner-model.js';
import { applyPlanAction } from '../today.js';
import { backupJson, parseBackup } from '../records.js';
import { bucketPlanPage } from '../bucket-plan.js';
import { bankAction, bankLogPage } from '../bank-log.js';
import { trialsPage } from '../trials.js';
import { costCalculator } from '../tools.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const record = (page, id) => page.match(new RegExp(`<article class="record[^"]*" id="batch-${id}">[\\s\\S]*?</article>`))?.[0] ?? '';
// One lane of the board, with its cards.
const lane = (page, key) => page.match(new RegExp(`<section class="planner-lane" id="batch-lane-${key}"[\\s\\S]*?</section>`))?.[0] ?? '';
const inLane = (page, key, grow) => lane(page, key).includes(`id="batch-${grow.id}"`);
const S = R.bucketPlan;
const today = localDate();
const start = (state, key) => {
  const [, id] = applyGrowAction(state, { id: key, action: 'start' });
  return state.grows.find(grow => grow.id === id);
};
const act = (state, grow, action, from) => applyGrowAction(state, { id: grow.id, action, from })[0];
const weeksFrom = (date, [low, high]) => [addDays(date, low * 7), addDays(date, high * 7)];
// The Edit form's fields as it posts them for a batch, with any changed.
const editValues = (grow, changes = {}) => ({
  name: grow.name, species: grow.species, method: grow.method, stage: grow.stage, started: grow.started, packed: grow.packed ?? '', pins: grow.pins ?? '',
  expected: '', culture: '', jarA: '', jarB: '', passage: '', loss: '', cost: '', dry: '', notes: '', ...changes
});
// Each fold on a page: whether it starts open, and its id.
const folds = html => [...html.matchAll(/<details\b([^>]*)>/g)].map(([, attrs]) => ({ open: /\sopen\b/.test(attrs), id: attrs.match(/\sid="([^"]*)"/)?.[1] }));
const fold = (html, id) => folds(html).find(entry => entry.id === id);

test('a kit or an outdoor bed is started, and a bucket is still injected', () => {
  const grows = [
    { id: 'kit', name: 'Kit 1', species: 'Pearl oyster', method: 'Ready-to-fruit kit', stage: 'Fruiting', started: '2026-12-03', passage: 0, harvests: [] },
    { id: 'bed', name: 'Bed 1', species: 'Wine cap', method: 'Outdoor bed or log', stage: 'Colonizing', started: '2026-12-04', passage: 3, harvests: [] },
    { id: 'bucket', name: 'Bucket 1', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Colonizing', started: '2026-12-01', passage: 5, harvests: [] }
  ];
  const page = growsPage(withDefaults({ version: 1, grows }));
  for (const grow of grows.slice(0, 2)) {
    const card = record(page, grow.id);
    assert.ok(card.includes(`<p>Started ${displayDate(grow.started)}</p>`), `${grow.method} shows Started`);
    assert.doesNotMatch(card, /Injected/);
    assert.ok(card.includes(`<p class="lineage">P${grow.passage}</p>`), `${grow.method} has no grain P number`);
  }
  const bucket = record(page, 'bucket');
  assert.ok(bucket.includes(`<p>Injected ${displayDate('2026-12-01')}</p>`));
  assert.ok(bucket.includes('<p class="lineage">grain at P5</p>'));
});

test('with nothing saved, My grows lists the route’s starts in order: the kit, both jars, the plates, the vault and the four buckets', () => {
  const page = growsPage(withDefaults());
  const plans = [...page.matchAll(/<article class="record planner-card is-planned" id="batch-plan-([^"]+)">/g)].map(match => match[1]);
  assert.deepEqual(plans, ['kit', 'jarA', 'jarB', 'clone', 'cleanup', 'vault', ...S.buckets]);
  for (const [key, words] of [['clone', 'Cloned today'], ['cleanup', 'Transferred today'], ['vault', 'Banked today'], ['jarA', 'Broth made today'], ['jarB', 'Broth made today']]) {
    assert.match(record(page, `plan-${key}`), new RegExp(`data-grow-action="start" data-id="${key}" aria-label="${words}, [^"]+">${words}</button>`), key);
  }
  assert.ok(record(page, 'plan-clone').includes(`<h3>Clone plates · ${R.clone.plates} plates</h3>`));
  assert.ok(record(page, 'plan-cleanup').includes(`<h3>Clean-up plates · ${R.bank.cleanupPlates} plates</h3>`));
  assert.ok(record(page, 'plan-vault').includes(`<h3>The vault · ${R.bank.vials} water vials and ${R.bank.slants} ${R.names.slants}</h3>`));
  assert.ok(plans.every(key => lane(page, 'planned').includes(`id="batch-plan-${key}"`)), 'all in the Not started lane');
  assert.doesNotMatch(page, /<article class="record planner-card" id="batch-/);
  assert.match(page, /<dt>Active batches<\/dt><dd>0<\/dd>/);
  // Each bucket offers its grain jars and its pellets; each start button names its batch. A plan's recipe shows targets only.
  for (const id of S.buckets) {
    assert.ok(page.includes(`aria-label="Grain prep started today, ${id}"`) && page.includes(`aria-label="Pellets heated today, ${id}"`), id);
    assert.ok(record(page, `plan-${id}`).includes('Its grain: none yet.'), id);
  }
  assert.doesNotMatch(page, /Grain injected today/);
  const plan = record(page, `plan-${S.buckets[0]}`);
  assert.ok(plan.includes(grams(bucketMix({ spawnPercent: S.oyster.spawnPercent }).spawnG)));
  assert.doesNotMatch(plan, /data-form="weigh"|<th scope="col">Recorded/);
  // The other lanes say what arrives in them, and with nothing late or due there is no outlook.
  for (const key of ['prep', 'growing', 'ready', 'fruiting', 'vault']) assert.match(lane(page, key), /<span class="planner-count">0<\/span>[\s\S]*<p class="planner-empty">/, key);
  assert.doesNotMatch(page, /Today’s outlook/);
});

test('the board puts each batch in one lane by its stage, with a chip for each lane and its count', () => {
  const grow = (id, method, stage, extra = {}) => ({ id, name: id, species: R.parent.name, method, stage, started: addDays(today, -3), packed: '', pins: '', harvests: [], ...extra });
  const grows = [
    grow('bucket-prep', 'Oyster bucket', 'Prep', { prepared: addDays(today, -1) }),
    grow('grain-prep', 'Grain bag', 'Prep', { prepared: addDays(today, -1) }),
    grow('old-bucket', 'Oyster bucket', 'Grain bag'),
    grow('grain-growing', 'Grain bag', 'Colonizing'),
    grow('bucket-growing', 'Oyster bucket', 'Colonizing', { packed: addDays(today, -2) }),
    grow('kit-waiting', 'Ready-to-fruit kit', 'Pinning'),
    grow('grain-ready', 'Grain bag', 'Ready', { ready: today }),
    grow('kit-pins', 'Ready-to-fruit kit', 'Pinning', { pins: today }),
    grow('bucket-fruiting', 'Oyster bucket', 'Fruiting', { packed: addDays(today, -30), pins: addDays(today, -10) }),
    grow('bucket-resting', 'Oyster bucket', 'Resting', { packed: addDays(today, -40), pins: addDays(today, -20) }),
    grow('done', 'Oyster bucket', 'Finished'),
    grow('lost', 'Grain bag', 'Lost')
  ];
  const page = growsPage(withDefaults({ version: 1, grows }));
  const lanes = { prep: ['bucket-prep', 'grain-prep'], growing: ['old-bucket', 'grain-growing', 'bucket-growing', 'kit-waiting'], ready: ['grain-ready'], fruiting: ['kit-pins', 'bucket-fruiting', 'bucket-resting'] };
  for (const [key, ids] of Object.entries(lanes)) {
    const found = [...lane(page, key).matchAll(/<article class="record[^"]*" id="batch-([^"]+)">/g)].map(match => match[1]);
    assert.deepEqual(found, ids, key);
    assert.ok(page.includes(`<a class="chip" href="#grows/lane-${key}">`) && lane(page, key).includes(`<span class="planner-count">${ids.length}</span>`), key);
  }
  // Finished and lost batches are off the board, in their fold.
  for (const id of ['done', 'lost']) assert.ok(!Object.keys(lanes).some(key => lane(page, key).includes(`id="batch-${id}"`)) && record(page, id), id);
  assert.match(page, /Finished and lost \(2\)/);
  // Grain jars get a compact card; a bucket or the kit keeps its full card.
  assert.match(page, /<article class="record planner-card is-compact" id="batch-grain-growing">/);
  assert.match(page, /<article class="record planner-card" id="batch-bucket-growing">/);
});

test('today’s outlook lists each card that is late or expected now, late first, and links to it', () => {
  const kitLate = { id: 'k', name: 'Kit', species: R.parent.name, method: 'Ready-to-fruit kit', stage: 'Pinning', started: addDays(today, -(R.kit.pinDays[1] + 1)), pins: '', harvests: [] };
  const due = { id: 'o2', name: 'O2', species: R.parent.name, method: 'Oyster bucket', stage: 'Pinning', started: addDays(today, -40), packed: addDays(today, -S.flushWeeks[0][0] * 7), pins: addDays(today, -2), harvests: [] };
  const quiet = { id: 'g', name: 'Grain jars for O1', species: R.parent.name, method: 'Grain bag', stage: 'Colonizing', started: today, harvests: [] };
  const page = growsPage(withDefaults({ version: 1, grows: [due, quiet, kitLate] }));
  const rows = page.match(/<section class="panel planner-outlook"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.deepEqual([...rows.matchAll(/<li><a href="#grows\/([^"]+)">/g)].map(match => match[1]), ['k', 'o2']);
  assert.match(rows, /status-pill late">Late<\/span> pins expected by/);
  assert.match(rows, /status-pill due">Expected now<\/span> first flush expected/);
});

test('starting the kit starts the run sheet’s clock, or starts on the day the clock says it came', () => {
  const stopped = withDefaults();
  const [message] = applyGrowAction(stopped, { id: 'kit', action: 'start' });
  const kit = stopped.grows[0];
  assert.deepEqual([kit.name, kit.method, kit.stage, kit.started, kit.culture, kit.passage], [`${R.parent.name} kit`, 'Ready-to-fruit kit', 'Pinning', today, `${R.parent.code} · P0 · kit`, 0]);
  assert.equal(stopped.plan.arrival, today);
  assert.match(message, /clock started too/);
  assert.deepEqual([kit.targets.kind, kit.targets.saved, kit.undo], ['kit', today, undefined]);
  assert.doesNotMatch(growsPage(stopped), /id="batch-plan-kit"/);
  assert.ok(record(growsPage(stopped), kit.id).includes(`<p class="lineage">From ${R.parent.code} · P0 · kit</p>`), 'its P number once');

  const arrived = addDays(today, -2);
  const running = withDefaults();
  applyPlanAction(running, { arrival: arrived });
  assert.ok(growsPage(running).includes(`Start the kit (arrived ${displayDate(arrived)})`));
  assert.equal(start(running, 'kit').started, arrived);
  assert.equal(running.plan.arrival, arrived);

  // A kit due later starts today and leaves the clock's date alone.
  const early = withDefaults();
  applyPlanAction(early, { arrival: addDays(today, 3) });
  assert.equal(start(early, 'kit').started, today);
  assert.equal(early.plan.arrival, addDays(today, 3));
});

test('a bucket starts in prep the day its pellets are heated, moves on one tap at a time, and the day’s last move can be undone', () => {
  const state = withDefaults();
  const o1 = start(state, S.buckets[0]);
  assert.deepEqual([o1.name, o1.method, o1.stage, o1.started, o1.prepared, o1.packed, o1.targets.kind], [S.buckets[0], 'Oyster bucket', 'Prep', today, today, '', 'oyster']);
  let page = growsPage(state);
  assert.ok(inLane(page, 'prep', o1));
  assert.ok(record(page, o1.id).includes('<p class="planner-status"><strong>Prep</strong> · pellets heated today · first flush expected'));
  assert.match(record(page, o1.id), /aria-label="Bucket packed today, O1"/);
  assert.doesNotMatch(page, /id="batch-plan-O1"/);

  assert.match(act(state, o1, 'packed'), /^O1: packed today\. It’s colonizing now\. Nothing on the board was ready/);
  assert.deepEqual([o1.stage, o1.packed, 'source' in o1], ['Colonizing', today, false]);
  page = growsPage(state);
  assert.ok(inLane(page, 'growing', o1));
  assert.match(record(page, o1.id), />Undo: packed today</);
  assert.equal(act(state, o1, 'undo'), `Undid “packed today” on ${o1.name}. It’s back to prep.`);
  assert.deepEqual([o1.stage, o1.packed, 'undo' in o1], ['Prep', '', false]);
  assert.doesNotMatch(record(growsPage(state), o1.id), /Undo:/);

  act(state, o1, 'packed');
  act(state, o1, 'pins');
  assert.deepEqual([o1.stage, o1.pins], ['Pinning', today]);
  assert.equal(saveJournal(state, { form: 'harvest', id: o1.id, values: { date: today, weight: '420', flush: '1', note: ' First cluster ' } }), 'Harvest saved.');
  assert.deepEqual([o1.stage, 'undo' in o1], ['Fruiting', false]);
  assert.deepEqual(o1.harvests.map(({ weight, flush, note }) => [weight, flush, note]), [[420, 1, 'First cluster']]);

  act(state, o1, 'rest');
  assert.equal(o1.stage, 'Resting');
  // Pins again keep the first pins' date, as if they came ten days ago.
  const firstPins = addDays(today, -10);
  o1.pins = firstPins;
  assert.match(act(state, o1, 'pins'), /first pins stay/);
  assert.deepEqual([o1.stage, o1.pins], ['Pinning', firstPins]);
  act(state, o1, 'undo');
  assert.deepEqual([o1.stage, o1.pins], ['Resting', firstPins]);
  // A pick moves a resting batch back to fruiting.
  saveJournal(state, { form: 'harvest', id: o1.id, values: { date: today, weight: '90', flush: '2', note: '' } });
  assert.equal(o1.stage, 'Fruiting');
  assert.equal('note' in o1.harvests[1], false);

  act(state, o1, 'finish');
  assert.equal(o1.stage, 'Finished');
  page = growsPage(state);
  assert.match(page, /Finished and lost \(1\)/);
  assert.match(record(page, o1.id), /Undo: finished/);
  assert.ok(record(page, o1.id).includes(`<strong>Finished</strong> · ${grams(510)} in 2 flushes`));
  // An undo lasts the day it was made, and a move that doesn't fit the stage changes nothing.
  o1.undo.date = addDays(today, -1);
  assert.doesNotMatch(growsPage(state), /Undo: finished/);
  assert.deepEqual(applyGrowAction(state, { id: o1.id, action: 'undo' }), ['', '']);
  assert.deepEqual(applyGrowAction(state, { id: o1.id, action: 'packed' }), ['', '']);
  assert.deepEqual(applyGrowAction(state, { id: 'gone', action: 'pins' }), ['', '']);
});

test('the weigh-out sheet saves what you weighed and scales the targets after the pellets', () => {
  const state = withDefaults();
  const l1 = start(state, S.buckets.find(id => id.startsWith('L')));
  const values = { dry: '800', waterG: '1200', spawnG: '', packedG: '' };
  assert.equal(saveJournal(state, { form: 'weigh', id: l1.id, values }), 'Weights saved.');
  assert.deepEqual([l1.dry, l1.waterG, l1.spawnG, l1.packedG], [800, 1200, null, null]);
  const sheet = record(growsPage(state), l1.id).match(/<form class="planner-sheet" data-form="weigh"[\s\S]*?<\/form>/)?.[0] ?? '';
  const scaled = bucketMix({ pelletsG: 800, waterRatio: S.waterG / S.pelletsG, spawnPercent: S.lion.spawnPercent });
  assert.ok(sheet.includes(`<td data-label="Target"><div>${grams(scaled.spawnG)}</div></td>`));
  assert.ok(sheet.includes(`<td data-label="Target"><div>${grams(scaled.totalG)}</div></td>`));
  assert.ok(sheet.includes(`<td data-label="Actual"><div>${grams(800 + 1200)}</div></td>`), 'hydrated adds the two weights');
  assert.ok(sheet.includes(`follow the ${grams(800)} you weighed`));
  assert.ok(sheet.includes('name="dry" min="0" max="1000000" step="any" value="800"'));
  assert.ok(sheet.includes('name="spawnG" min="0" max="1000000" step="any" value=""'));
  assert.match(saveJournal(state, { form: 'weigh', id: l1.id, values: { ...values, dry: '-1' } }), /can’t be negative/);
  assert.equal(l1.dry, 800);
  saveJournal(state, { form: 'weigh', id: l1.id, values: { dry: '', waterG: '', spawnG: '', packedG: '' } });
  assert.deepEqual([l1.dry, l1.waterG], [null, null]);
});

test('a lion’s mane bucket nine days after packing shows its first flush window', () => {
  const packed = addDays(today, -9);
  const grow = { id: 'l1', name: 'L1', species: R.second.name, method: 'Lion’s mane bucket', stage: 'Colonizing', started: addDays(packed, -20), packed, pins: '', harvests: [] };
  const card = record(growsPage(withDefaults({ version: 1, grows: [grow] })), 'l1');
  const when = windowText(...S.flushWeeks[0].map(weeks => addDays(packed, weeks * 7)));
  assert.ok(card.includes(`<strong>Colonizing</strong> · day 9 since packing · first flush expected ${when}`));
  assert.ok(card.includes(`<th scope="row">First flush</th><td data-label="When"><div>${when}</div></td><td data-label="Target"><div>${S.lion.firstG[0]}–${grams(S.lion.firstG[1])}</div></td>`));
  // Lion’s mane’s second flush is the optional one, and says so beside its name.
  assert.ok(card.includes('<th scope="row">Second flush <span class="planner-optional">(optional)</span></th>'));
  assert.match(card, /aria-label="Pins today, L1"/);
});

test('a date window names its year once, or both years across a new year', () => {
  const within = windowText('2026-12-01', '2026-12-15');
  assert.equal(within.match(/2026/g).length, 1);
  assert.ok(within.endsWith(` to ${displayDate('2026-12-15')}`));
  assert.equal(windowText('2026-12-29', '2027-01-12'), `${displayDate('2026-12-29')} to ${displayDate('2027-01-12')}`);
  assert.equal(windowText('2026-12-01', '2026-12-01'), displayDate('2026-12-01'));
  if (displayDate('2026-12-15') === 'Dec 15, 2026') {
    assert.equal(within, 'Dec 1 to Dec 15, 2026');
    assert.equal(windowText('2026-12-29', '2027-01-12'), 'Dec 29, 2026 to Jan 12, 2027');
  }
});

test('a late window says so and links to Fix a problem', () => {
  const started = addDays(today, -(R.kit.pinDays[1] + 1));
  const grow = { id: 'k', name: 'Kit', species: R.parent.name, method: 'Ready-to-fruit kit', stage: 'Pinning', started, pins: '', harvests: [] };
  const card = record(growsPage(withDefaults({ version: 1, grows: [grow] })), 'k');
  assert.ok(card.includes(`pins expected by ${displayDate(addDays(started, R.kit.pinDays[1]))}, nothing recorded yet. <a href="#fix/fruiting">`));
  assert.match(card, /status-pill late">Late</);
  // Today's care list says the same, with the kit's own care.
  const care = renderCare(withDefaults({ version: 1, grows: [grow] }));
  assert.ok(care.includes(`Mist under the flaps twice a day, ${R.kit.sprays} sprays each time`));
  assert.match(care, /pins expected by/);
  // With nothing growing, Today points to the cards you start batches from.
  assert.match(renderCare(withDefaults()), /Start the kit or a bucket from its card in <a href="#grows">My grows<\/a>/);
});

test('records saved before the planner still render, with nothing lost', () => {
  // The same two records scripts/check.mjs renders.
  const grows = [
    { id: 'g1', name: 'Bucket 1', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Fruiting', started: '2026-11-05', packed: '2026-11-26', pins: '2026-11-28', expected: '', culture: 'PO1 · P2 · W01', passage: 5, loss: '', cost: 25, dry: 4536, notes: '', vendor: '', harvests: [{ id: 'h1', date: '2026-11-30', weight: 450 }] },
    { id: 'g2', name: 'Bucket 2', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Lost', started: '2026-11-20', packed: '', pins: '', expected: '', culture: '', passage: 3, loss: 'Green mold', cost: null, dry: null, notes: '', vendor: '', harvests: [] }
  ];
  const state = withDefaults({ version: 1, grows: structuredClone(grows) });
  const page = growsPage(state);
  for (const bad of ['undefined', 'NaN', '[object Object]', 'Invalid Date']) assert.ok(!page.includes(bad), bad);
  const g1 = record(page, 'g1');
  assert.ok(g1.includes(`Flush 1 · ${displayDate('2026-11-30')} · ${grams(450)}`));
  assert.ok(g1.includes('<p class="lineage">From PO1 · P2 · W01, grain at P5</p>'));
  assert.match(g1, /biological efficiency/);
  assert.match(page, /Finished and lost \(1\)/);
  assert.match(record(page, 'g2'), /Lost to: Green mold/);
  assert.deepEqual(state.grows, grows, 'rendering changes nothing');
});

test('the planner’s fields survive an edit and a backup file', () => {
  const state = withDefaults();
  const o2 = start(state, S.buckets[1]);
  saveJournal(state, { form: 'weigh', id: o2.id, values: { dry: '1000', waterG: '1500', spawnG: '375', packedG: '2870' } });
  saveJournal(state, { form: 'harvest', id: o2.id, values: { date: today, weight: '12', flush: '3', note: 'Side pin' } });
  act(state, o2, 'packed');
  const before = structuredClone(o2);
  const values = { name: o2.name, species: o2.species, method: o2.method, stage: o2.stage, started: o2.started, packed: o2.packed, pins: '', expected: '', culture: '', jarA: '', jarB: '', passage: '', loss: '', cost: '', dry: '1000', notes: 'Edited' };
  assert.equal(saveJournal(state, { form: 'grow', id: o2.id, values }), 'Batch updated.');
  for (const field of ['waterG', 'spawnG', 'packedG', 'targets', 'undo', 'harvests']) assert.deepEqual(o2[field], before[field], field);
  assert.equal(o2.notes, 'Edited');
  const [restored] = parseBackup(backupJson(state));
  assert.deepEqual(restored, state);
  assert.deepEqual(restored.grows[0].harvests.map(({ flush, note }) => [flush, note]), [[3, 'Side pin']]);
  assert.equal(restored.version, 1);
});

test('a bucket saved at its grain jars before they had cards still reads “Grain jars”, grows, and packs as before', () => {
  // A record from before grain jars were batches of their own: the bucket's grain was injected the day it started.
  const o1 = { id: 'o1', name: S.buckets[0], species: R.parent.name, method: 'Oyster bucket', stage: 'Grain bag', started: today, packed: '', pins: '', expected: '', culture: '', jarA: '', jarB: '', passage: 5, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] };
  const state = withDefaults({ version: 1, grows: [o1] });
  const page = growsPage(state);
  const card = record(page, o1.id);
  assert.ok(inLane(page, 'growing', o1));
  assert.ok(card.includes('<p class="planner-status"><strong>Grain jars</strong> · injected today'));
  assert.ok(card.includes(`<p class="planner-kind">${R.parent.name} · Oyster bucket</p>`));
  assert.match(card, /aria-label="Bucket packed today, O1"/);
  assert.ok(renderCare(state).includes('<p>Grain jars · '));
  assert.ok(bucketPlanPage(state).includes('<td data-label="Now"><div>Grain jars</div></td>'));
  // The Stage select shows "Grain jars" for the stored 'Grain bag' and posts 'Grain bag' back; the Method select too.
  const posted = card.match(/<select name="stage">[\s\S]*?<option value="([^"]+)" selected>Grain jars<\/option>/)?.[1];
  assert.equal(posted, 'Grain bag');
  assert.ok(card.includes('<option>Colonizing</option>'));
  assert.ok(card.includes('<option value="Grain bag">Grain jars</option>'), 'the method reads Grain jars');
  assert.equal(saveJournal(state, { form: 'grow', id: o1.id, values: editValues(o1, { stage: posted, notes: 'Jars shaken', passage: '5' }) }), 'Batch updated.');
  assert.equal(o1.stage, 'Grain bag');
  // Packing it looks for no grain card: it was its own grain, and keeps its P number.
  assert.equal(act(state, o1, 'packed'), `${o1.name}: packed today. It’s colonizing now.`);
  assert.deepEqual([o1.stage, o1.packed, o1.passage, 'source' in o1], ['Colonizing', today, 5, false]);
  assert.equal(act(state, o1, 'undo'), `Undid “packed today” on ${o1.name}. It’s back to grain jars.`);
  assert.deepEqual([o1.stage, o1.packed], ['Grain bag', '']);
});

test('a stage reads as you’d say it on every screen', () => {
  // A kit is waiting for pins until it has pins or a pick, and its undo says so.
  const kitState = withDefaults();
  const kit = start(kitState, 'kit');
  assert.ok(record(growsPage(kitState), kit.id).includes('<p class="planner-status"><strong>Waiting for pins</strong>'));
  act(kitState, kit, 'pins');
  assert.ok(record(growsPage(kitState), kit.id).includes('<p class="planner-status"><strong>Pinning</strong>'));
  assert.equal(act(kitState, kit, 'undo'), `Undid “pins today” on ${kit.name}. It’s back to waiting for pins.`);
  assert.deepEqual([kit.stage, kit.pins], ['Pinning', '']);
});

test('an edit that changes the stage, packed date or pins date drops the undo, and any other edit keeps it', () => {
  for (const change of [{ stage: 'Pinning' }, { packed: addDays(today, -1) }, { pins: today }]) {
    const state = withDefaults();
    const o1 = start(state, S.buckets[0]);
    act(state, o1, 'packed');
    saveJournal(state, { form: 'grow', id: o1.id, values: editValues(o1, { started: addDays(today, -20), notes: 'Lid taped', dry: '1000' }) });
    assert.equal(o1.undo?.action, 'packed', 'an edit to other fields keeps it');
    assert.equal(saveJournal(state, { form: 'grow', id: o1.id, values: editValues(o1, change) }), 'Batch updated.');
    assert.equal('undo' in o1, false, Object.keys(change)[0]);
    assert.doesNotMatch(record(growsPage(state), o1.id), /Undo:/);
  }
});

test('the status line says what is expected now, or with nothing left to expect what has been picked so far', () => {
  const packed = addDays(today, -80);
  const pick = (id, days, weight, flush) => ({ id, date: addDays(packed, days), weight, flush });
  const grows = [
    { id: 'done', name: 'O1', species: R.parent.name, method: 'Oyster bucket', stage: 'Resting', started: addDays(packed, -20), packed, pins: addDays(packed, 18), harvests: [pick('h1', 25, 400, 1), pick('h2', 40, 150, 2)] },
    { id: 'due', name: 'O2', species: R.parent.name, method: 'Oyster bucket', stage: 'Pinning', started: addDays(today, -45), packed: addDays(today, -S.flushWeeks[0][0] * 7), pins: addDays(today, -2), harvests: [] },
    { id: 'bed', name: 'Bed', species: 'Wine cap', method: 'Outdoor bed or log', stage: 'Colonizing', started: addDays(today, -30), packed: '', pins: '', harvests: [] }
  ];
  const page = growsPage(withDefaults({ version: 1, grows }));
  assert.ok(record(page, 'done').includes(`<p class="planner-status"><strong>Resting</strong> · day 80 since packing · ${grams(550)} picked so far</p>`));
  assert.ok(record(page, 'due').includes('first flush expected') && record(page, 'due').includes('<span class="status-pill due">Expected now</span></p>'));
  assert.ok(record(page, 'bed').includes('<p class="planner-status"><strong>Colonizing</strong> · day 30</p>'), 'no picks, nothing said');
  assert.doesNotMatch(page, /nothing else expected|Due now/);
  // A Recorded cell holding only a timing pill is marked, so a phone shows the pill without the "Recorded" label.
  assert.ok(record(page, 'due').includes('<td data-label="Recorded" data-pill><div><span class="status-pill due">Expected now</span></div></td>'));
  assert.match(record(page, 'done'), /<th scope="row">Colonized<\/th>[\s\S]*?<td data-label="Recorded"><div>[^<]+<span class="status-pill/);
  // Pearl oyster’s third flush is the optional one.
  assert.ok(record(page, 'done').includes('<th scope="row">Third flush <span class="planner-optional">(optional)</span></th>'));
  assert.ok(record(page, 'done').includes('<th scope="row">Second flush</th>'));
});

// A card's face, and the one fold below it that holds the rest.
const faceOf = card => card.split('<details class="planner-more"')[0];
const moreOf = card => card.slice(card.indexOf('<details class="planner-more"'));

test('the harvest log sits on the face, open, while a batch fruits, and the weigh-out moves into the card’s fold once the bucket is packed', () => {
  const state = withDefaults();
  const kit = start(state, 'kit');
  const o1 = start(state, S.buckets[0]);
  const harvests = grow => fold(growsPage(state), `harvests-${grow.id}`);
  const card = grow => record(growsPage(state), grow.id);
  // A kit waiting for pins, and a bucket in prep or colonizing, keep the log closed in the card's fold.
  assert.equal(harvests(kit).open, false);
  assert.ok(moreOf(card(kit)).includes(`id="harvests-${kit.id}"`));
  assert.equal(harvests(o1).open, false);
  act(state, kit, 'pins');
  assert.equal(harvests(kit).open, true);
  assert.ok(faceOf(card(kit)).includes(`id="harvests-${kit.id}"`), 'on the face once there are pins');
  assert.doesNotMatch(moreOf(card(kit)), /planner-harvests/);
  // In prep the weigh-out sheet sits on the face beside the prep list; packed, it moves into the fold beside what to expect.
  assert.match(faceOf(card(o1)), /<div class="planner-sheets"><div class="planner-prep">[\s\S]*<\/div><form class="planner-sheet" data-form="weigh"/);
  assert.doesNotMatch(moreOf(card(o1)), /data-form="weigh"/);
  act(state, o1, 'packed');
  assert.doesNotMatch(faceOf(card(o1)), /data-form="weigh"/);
  assert.match(moreOf(card(o1)), /^<details class="planner-more" id="more-[^"]+"><summary>Details and Edit batch<span class="visually-hidden"> for O1<\/span><\/summary>\s*<div class="planner-sheets"><div class="planner-sheet planner-expect">[\s\S]*?<\/div><form class="planner-sheet" data-form="weigh"/);
  assert.equal(harvests(o1).open, false);
  // From pins on the log is on the face, open, and the weigh-out stays in the fold with what you weighed.
  act(state, o1, 'pins');
  assert.equal(harvests(o1).open, true);
  assert.ok(faceOf(card(o1)).includes(`id="harvests-${o1.id}"`));
  saveJournal(state, { form: 'weigh', id: o1.id, values: { dry: '1004', waterG: '1498', spawnG: '381', packedG: '2883' } });
  assert.ok(moreOf(card(o1)).includes(`<td data-label="Actual"><div>${grams(1004 + 1498)}</div></td>`));
  // A pinning bucket with no pins date (set in the Edit form) keeps the log closed in the fold; so does a finished one.
  saveJournal(state, { form: 'grow', id: o1.id, values: editValues(o1, { pins: '' }) });
  assert.equal(harvests(o1).open, false);
  assert.ok(moreOf(card(o1)).includes(`id="harvests-${o1.id}"`));
  act(state, o1, 'finish');
  assert.equal(harvests(o1).open, false);
  assert.ok(moreOf(card(o1)).includes(`id="harvests-${o1.id}"`));
  assert.ok(moreOf(card(o1)).includes('data-form="weigh"'));
});

test('a card’s face is short: its name, what it is, its line, where it stands and its moves, with the rest in one closed fold', () => {
  const state = withDefaults();
  const kit = start(state, 'kit');
  const clone = start(state, 'clone');
  act(state, clone, 'ready');
  const cleanup = start(state, 'cleanup');
  const page = growsPage(state);
  const card = record(page, cleanup.id);
  // The face, in order: name, kind, lineage with its code, P number and nearest source, status, moves.
  const face = faceOf(card);
  const order = ['<h3 tabindex="-1">Clean-up plates</h3>', `<p class="planner-kind">${R.parent.name} · ${R.bank.cleanupPlates} agar plates</p>`,
    `<p class="lineage">${R.parent.code} · P2 · from Clone plates</p>`, '<p class="planner-status"><strong>Growing</strong> · transferred today', '<div class="planner-actions">'];
  assert.deepEqual(order.map(part => face.indexOf(part)), [...order.map(part => face.indexOf(part))].sort((a, b) => a - b));
  assert.ok(order.every(part => face.includes(part)), 'every part on the face');
  assert.doesNotMatch(face, /<table|planner-edit|Made from, nearest first/);
  // The fold: closed, its id from the batch, its short button naming the batch for screen readers, the whole line, Edit
  // batch last.
  assert.deepEqual(fold(page, `more-${cleanup.id}`), { open: false, id: `more-${cleanup.id}` });
  const more = moreOf(card);
  assert.ok(more.startsWith(`<details class="planner-more" id="more-${cleanup.id}"><summary>Details and Edit batch<span class="visually-hidden"> for Clean-up plates</span></summary>`));
  assert.ok(more.includes(`<p class="lineage">Made from, nearest first: Clone plates, ${kit.name}</p>`));
  assert.ok(more.includes(`Transferred ${displayDate(today)}`));
  assert.match(more, /<details class="planner-edit" id="edit-[^"]+"><summary>Edit batch[\s\S]*<\/details>\s*<\/details>\s*<\/article>$/);
  assert.equal(fold(page, `edit-${cleanup.id}`).open, false);
  // A card with nothing to expect still has the fold, for its history and Edit batch, under the same button.
  const bed = { id: 'bed', name: 'Bed', species: 'Wine cap', method: 'Outdoor bed or log', stage: 'Colonizing', started: today, packed: '', pins: '', harvests: [] };
  const bedCard = record(growsPage(withDefaults({ version: 1, grows: [bed] })), 'bed');
  assert.match(bedCard, /<summary>Details and Edit batch<span class="visually-hidden"> for Bed<\/span><\/summary>/);
});

test('every batch card’s fold has the same short button, and a vault card’s its own', async () => {
  const state = withDefaults();
  const kit = start(state, 'kit');
  start(state, 'jarA');
  const clone = start(state, 'clone');
  act(state, clone, 'ready');
  const cleanup = start(state, 'cleanup');
  act(state, cleanup, 'ready');
  start(state, 'vault');
  start(state, `grain-${S.buckets[0]}`);
  act(state, start(state, S.buckets[1]), 'packed');
  act(state, kit, 'pins');
  act(state, clone, 'finish');
  const page = growsPage(state);
  const buttons = [...page.matchAll(/<details class="planner-more" id="more-([^"]+)"><summary>([\s\S]*?)<\/summary>/g)].map(([, id, words]) => [id, words]);
  // The kit, Jar A, the plates (the clone plates used up), the grain and two buckets: one button each, the same words.
  assert.deepEqual(buttons.filter(([id]) => !id.startsWith('vault-')).map(([id]) => id).sort(), state.grows.map(grow => grow.id).sort());
  for (const grow of state.grows) assert.ok(buttons.some(([id, words]) => id === grow.id && words === `Details and Edit batch<span class="visually-hidden"> for ${grow.name}</span>`), grow.name);
  const vault = buttons.filter(([id]) => id.startsWith('vault-'));
  assert.deepEqual(vault.map(([id]) => id), state.bank.map(entry => `vault-${entry.id}`));
  for (const [id, words] of vault) assert.match(words, /^Next check and history<span class="visually-hidden"> for /, id);
  assert.doesNotMatch(page, /<summary>(What to expect|History),/);
  // The plan's pack step sends you there for the weigh-out and the notes once the bucket is packed.
  const { renderPage } = await import('../pages.js');
  assert.ok(renderPage('plan', withDefaults()).includes('Enter the weights on its weigh-out sheet and note how you did the heat step in Notes, both under “Details and Edit batch”.'));
});

test('only a bucket in prep, or a batch card with its fold open, takes the whole row of the lane on a wide screen', async () => {
  const css = (await import('node:fs')).readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  // A vault card's fold is three short lines, so opening it leaves the card in the grid.
  assert.ok(css.includes('.planner-cards>.planner-card.is-wide,.planner-cards>.planner-card:not(.is-vault):has(>details[open]:not(.planner-harvests)){grid-column:1/-1}'));
  assert.doesNotMatch(css, /planner-card:not\(\.is-compact\)/);
  const state = withDefaults();
  const o1 = start(state, S.buckets[0]);
  const kit = start(state, 'kit');
  let page = growsPage(state);
  assert.match(record(page, o1.id), /^<article class="record planner-card is-wide"/);
  assert.match(record(page, kit.id), /^<article class="record planner-card" /);
  act(state, o1, 'packed');
  assert.match(record(growsPage(state), o1.id), /^<article class="record planner-card" /);
  // The harvest log's Remove buttons and every fold button are 44 px tall on a touch screen.
  const coarse = css.slice(css.indexOf('@media (pointer:coarse){\n  .planner-actions'));
  assert.ok(coarse.slice(0, coarse.indexOf('\n}')).includes('.planner-harvests li .small-button'));
  assert.ok(coarse.slice(0, coarse.indexOf('\n}')).includes('.planner-card summary{min-height:44px'));
});

test('a bucket comes back as a new round once its batch is finished or lost', () => {
  const [o1Id, , , l2Id] = S.buckets;
  const state = withDefaults();
  const o1 = start(state, o1Id);
  const l2 = start(state, l2Id);
  const plans = () => [...growsPage(state).matchAll(/<article class="record planner-card is-planned" id="batch-plan-([^"]+)">\s*<h3>([^<]*)<\/h3>/g)].map(([, key, title]) => [key, title]);
  assert.ok(!plans().some(([key]) => key === o1Id || key === l2Id));
  act(state, o1, 'finish');
  saveJournal(state, { form: 'grow', id: l2.id, values: editValues(l2, { loss: 'Green mold' }) });
  assert.equal(l2.stage, 'Lost');
  assert.deepEqual(plans().filter(([key]) => key === o1Id || key === l2Id), [[o1Id, `${o1Id} round 2 · ${R.parent.name} bucket`], [l2Id, `${l2Id} round 2 · ${R.second.name} bucket`]]);
  // Starting it names the batch for its round, and the handbook's table follows the new round.
  const second = start(state, o1Id);
  assert.deepEqual([second.name, second.stage, second.method], [`${o1Id} round 2`, 'Prep', 'Oyster bucket']);
  assert.ok(!plans().some(([key]) => key === o1Id));
  const row = bucketPlanPage(state).match(new RegExp(`<tr><th scope="row"><code>${o1Id}</code></th>[\\s\\S]*?</tr>`))?.[0] ?? '';
  assert.ok(row.includes('<td data-label="Now"><div>Prep</div></td>'), row);
  act(state, second, 'finish');
  assert.equal(start(state, o1Id).name, `${o1Id} round 3`);
});

test('every fold on My grows has its own id, and none takes a card’s batch- prefix', () => {
  const state = withDefaults();
  start(state, 'kit');
  const [o1, o2, l1] = S.buckets.slice(0, 3).map(id => start(state, id));
  act(state, o1, 'packed');
  act(state, o1, 'pins');
  saveJournal(state, { form: 'harvest', id: o1.id, values: { date: today, weight: '300', flush: '1', note: '' } });
  act(state, o2, 'finish');
  saveJournal(state, { form: 'grow', id: l1.id, values: editValues(l1, { loss: 'Green mold' }) });
  state.grows.push({ id: 'bed', name: 'Bed', species: 'Wine cap', method: 'Outdoor bed or log', stage: 'Colonizing', started: today, packed: '', pins: '', harvests: [] });
  const page = growsPage(state);
  const list = folds(page);
  assert.ok(list.length >= 15, `${list.length} folds`);
  for (const { id } of list) {
    assert.ok(id, 'every fold has an id');
    assert.ok(!id.startsWith('batch-'), id);
  }
  const ids = [...page.matchAll(/\sid="([^"]*)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'no id is used twice');
});

test('a bucket’s prep list ticks and saves, then moves into the card’s fold once it is packed as a record of what was ticked', () => {
  const state = withDefaults();
  const o1 = start(state, S.buckets[0]);
  let card = record(growsPage(state), o1.id);
  // On the face while in prep, with the handbook's numbers, beside the weigh-out sheet, and a link to the bench card.
  assert.ok(faceOf(card).includes(`<div class="planner-sheets"><div class="planner-prep"><h4>Prep<span class="visually-hidden"> for ${o1.name}</span></h4>`));
  assert.ok(card.includes(`Weigh ${grams(S.pelletsG)} of pellets and ${grams(S.waterG)} of water`));
  assert.ok(card.includes('> Pour the water just off the boil, stir and cover</label>'));
  assert.ok(card.includes(`> Hold ${S.holdF} °F for about ${S.holdHours} hours by the probe; with no probe, keep it covered and note the batch as unmeasured</label>`));
  assert.ok(card.includes('href="#cards/pack"'));
  for (const step of ['weigh', 'pour']) assert.equal(applyPrepTick(state, { id: o1.id, step, checked: true }), true);
  applyPrepTick(state, { id: o1.id, step: 'pour', checked: false });
  assert.deepEqual(o1.prep, ['weigh']);
  assert.equal(applyPrepTick(state, { id: 'gone', step: 'weigh', checked: true }), false);
  assert.match(record(growsPage(state), o1.id), /data-prep="weigh" data-id="[^"]+" checked>/);
  act(state, o1, 'packed');
  const page = growsPage(state);
  card = record(page, o1.id);
  assert.doesNotMatch(faceOf(card), /planner-prep/);
  assert.equal(fold(page, `more-${o1.id}`).open, false);
  assert.ok(moreOf(card).includes(`<div class="planner-prep"><h4>Prep<span class="visually-hidden"> for ${o1.name}</span>: 1 of 4 ticked</h4>`));
  assert.ok(moreOf(card).includes(`Pellets heated ${displayDate(today)} · Packed ${displayDate(today)}`));
  // A bucket saved before prep lists has none to fold.
  const old = { id: 'old', name: 'O2', species: R.parent.name, method: 'Oyster bucket', stage: 'Colonizing', started: today, packed: today, pins: '', harvests: [] };
  assert.doesNotMatch(record(growsPage(withDefaults({ version: 1, grows: [old] })), 'old'), /planner-prep/);
});

test('grain jars start from their bucket’s row, show their prep, and packing that bucket uses them up until undo puts them back', () => {
  const state = withDefaults();
  const [o1Id] = S.buckets;
  const recipe = recipeFor({ method: 'Oyster bucket' });
  const [started, grainId] = applyGrowAction(state, { id: `grain-${o1Id}`, action: 'start' });
  const grain = state.grows.find(grow => grow.id === grainId);
  assert.equal(started, `Grain jars for ${o1Id}: prep started today. Its prep list is on its card, in Prep.`);
  assert.deepEqual([grain.name, grain.method, grain.stage, grain.prepared, grain.started, grain.bucket, grain.count, grain.species, grain.targets.kind],
    [`Grain jars for ${o1Id}`, 'Grain bag', 'Prep', today, today, o1Id, recipe.jars, R.parent.name, 'grain']);
  assert.deepEqual(applyGrowAction(state, { id: `grain-${o1Id}`, action: 'start' }), ['', ''], 'one load at a time');
  let page = growsPage(state);
  // The bucket's row says where its grain stands and now offers only the pellets.
  const row = record(page, `plan-${o1Id}`);
  assert.ok(row.includes(`Its grain: <a href="#grows/${grain.id}">Grain jars for ${o1Id}</a>, in prep since ${displayDate(today)}.`));
  assert.doesNotMatch(row, /Grain prep started today/);
  // The pellets wait for the grain: their button stays small until the grain is ready.
  assert.match(row, /<button class="small-button" type="button" data-grow-action="start" data-id="O1" aria-label="Pellets heated today, O1">/);
  // Its compact card sits in Prep with its steps, the rye for its bucket and a box for what you weighed, the box above
  // the steps, and beside its button what inoculating means.
  let card = record(page, grain.id);
  assert.ok(inLane(page, 'prep', grain));
  assert.ok(card.includes(`<p class="planner-kind">${R.parent.name} · ${recipe.jars} grain jar${recipe.jars === 1 ? '' : 's'} for ${o1Id}</p>`));
  assert.ok(card.includes('<strong>Prep</strong> · prep started today'));
  for (const words of [`Soak the rye ${R.grainJar.soakHours} hours`, `Simmer ${R.grainJar.simmerMin} minutes`, `${R.grainJar.headroomIn} inches of headroom`, `Canner, ${R.grainJar.cannerMinutes} minutes`, `about ${grams(recipe.ryeG)} of dry rye in`]) assert.ok(faceOf(card).includes(words), words);
  assert.ok(faceOf(card).indexOf('name="dry"') < faceOf(card).indexOf('planner-prep-list'), 'the rye before the steps');
  assert.ok(card.includes('href="#cards/grain"'));
  assert.match(card, /aria-label="Inoculated today, Grain jars for O1">Inoculated today<\/button><\/div>\s*<p class="help planner-hint">Inoculate each jar with [^<]+ mL of Jar B\.<\/p>/);
  assert.ok(card.includes(`Inoculate each jar with ${R.syringeDay.grainMl} mL of Jar B.`));
  assert.doesNotMatch(card.match(/<div class="planner-actions">[\s\S]*?<\/div>/)?.[0], /Used up|Mark finished/);
  applyPrepTick(state, { id: grain.id, step: 'soak', checked: true });
  assert.equal(saveJournal(state, { form: 'weigh', id: grain.id, values: { dry: '220' } }), 'Weights saved.');
  assert.deepEqual([grain.prep, grain.dry], [['soak'], 220]);
  assert.ok(record(growsPage(state), grain.id).includes('name="dry" min="0" max="1000000" step="any" value="220"'));

  // Inoculated: it grows from today, with nothing on the board to draw from.
  assert.equal(act(state, grain, 'inoculated'), `Grain jars for ${o1Id}: inoculated today. Nothing on the board was ready to draw from, so set Made from under Edit batch if you want it traced.`);
  assert.deepEqual([grain.stage, grain.started, grain.prepared, 'source' in grain], ['Colonizing', today, today, false]);
  page = growsPage(state);
  card = record(page, grain.id);
  const white = windowText(...weeksFrom(today, rangeOf(R.grain.weeks)));
  assert.ok(inLane(page, 'growing', grain));
  assert.ok(card.includes(`<strong>Colonizing</strong> · inoculated today · grain fully white expected ${white}`));
  assert.ok(card.includes(`<th scope="row">Grain fully white</th><td data-label="When"><div>${white}</div></td><td data-label="Recorded" data-empty><div>—</div></td>`));
  assert.ok(moreOf(card).includes(': 1 of 5 ticked</h4>'));
  assert.doesNotMatch(card, /planner-hint/);
  assert.ok(record(page, `plan-${o1Id}`).includes(`, colonizing; grain fully white expected ${white}.`));
  assert.match(record(page, `plan-${o1Id}`), /class="small-button" type="button" data-grow-action="start" data-id="O1"/);
  assert.equal(act(state, grain, 'undo'), `Undid “inoculated today” on Grain jars for ${o1Id}. It’s back to prep.`);
  assert.deepEqual([grain.stage, grain.started, grain.prepared], ['Prep', today, today]);
  act(state, grain, 'inoculated');

  assert.equal(act(state, grain, 'ready'), `Grain jars for ${o1Id}: fully white today. It’s ready for ${o1Id}.`);
  assert.deepEqual([grain.stage, grain.ready], ['Ready', today]);
  page = growsPage(state);
  assert.ok(inLane(page, 'ready', grain));
  card = record(page, grain.id);
  assert.match(card, />Undo: fully white today</);
  // Ready, it says what it feeds next, linking to its bucket's row, and can be marked used up.
  assert.ok(faceOf(card).includes(`<p class="planner-next">Next: <a href="#grows/plan-${o1Id}">${o1Id}</a>. Heat its pellets the evening before you pack.</p>`));
  assert.match(faceOf(card), new RegExp(`data-grow-action="finish" data-id="${grain.id}" aria-label="Used up, Grain jars for ${o1Id}">Used up</button>`));
  assert.ok(record(page, `plan-${o1Id}`).includes(`, fully white since ${displayDate(today)} and ready.`));
  assert.match(record(page, `plan-${o1Id}`), /<button class="button" type="button" data-grow-action="start" data-id="O1" aria-label="Pellets heated today, O1">/);

  // Heat the bucket's pellets and pack it: the grain made for it is its source, gives it its P number, and is used up.
  grain.passage = 5;
  const o1 = start(state, o1Id);
  assert.ok(record(growsPage(state), grain.id).includes(`<p class="planner-next">Next: <a href="#grows/${o1.id}">${o1Id}</a>. Pack it once its pellets have cooled.</p>`));
  assert.equal(act(state, o1, 'packed'), `${o1Id}: packed today with Grain jars for ${o1Id}, now used up. It’s colonizing now.`);
  assert.deepEqual([o1.stage, o1.source, o1.passage, grain.stage, 'undo' in grain], ['Colonizing', grain.id, 5, 'Finished', false]);
  page = growsPage(state);
  assert.ok(record(page, o1.id).includes(`<p class="lineage">${R.parent.code} · P5 · from Grain jars for ${o1Id}</p>`));
  assert.ok(record(page, grain.id).includes('<strong>Used up</strong>'));
  assert.ok(page.match(/<details class="panel planner-fold" id="planner-closed">[\s\S]*?<details class="panel planner-fold" id="planner-add">/)?.[0].includes(`id="batch-${grain.id}"`));
  // Undo puts both back, the grain with its own undo.
  assert.equal(act(state, o1, 'undo'), `Undid “packed today” on ${o1Id}. It’s back to prep. Grain jars for ${o1Id} is back to ready.`);
  assert.deepEqual([o1.stage, o1.packed, 'source' in o1, o1.passage, grain.stage, grain.undo?.action], ['Prep', '', false, null, 'Ready', 'ready']);
  // With the grain changed since, undoing a pack leaves the grain alone.
  act(state, o1, 'packed');
  grain.stage = 'Lost';
  act(state, o1, 'undo');
  assert.equal(grain.stage, 'Lost');
  // Grain you pack before marking it fully white is used up all the same, and the message says it wasn't marked.
  grain.stage = 'Colonizing';
  assert.equal(act(state, o1, 'packed'), `${o1Id}: packed today with Grain jars for ${o1Id}, which weren’t marked fully white yet and are now used up. It’s colonizing now.`);
  assert.deepEqual([o1.source, grain.stage], [grain.id, 'Finished']);
  act(state, o1, 'undo');
  assert.equal(grain.stage, 'Colonizing');
});

test('inoculated grain jars draw from a ready Jar B of their strain before Jar A, and take its strain and the next P number', () => {
  const jar = (id, role, species, passage, stage = 'Ready') => ({ id, name: role === 'jarA' ? 'Jar A' : 'Jar B', species, method: 'Liquid culture jar', role, stage, started: addDays(today, -20), ready: addDays(today, -6), passage, harvests: [] });
  const state = withDefaults({ version: 1, grows: [jar('a', 'jarA', R.parent.name, 3), jar('b', 'jarB', R.parent.name, 4), jar('c', 'jarB', R.second.name, 4), jar('d', 'jarB', R.parent.name, 4, 'Colonizing')] });
  const grain = start(state, `grain-${S.buckets[0]}`);
  assert.equal(act(state, grain, 'inoculated'), `${grain.name}: inoculated today from Jar B, so it’s P5.`);
  assert.deepEqual([grain.source, grain.passage, grain.species], ['b', 5, R.parent.name]);
  assert.ok(record(growsPage(state), grain.id).includes(`<p class="lineage">${R.parent.code} · P5 · from Jar B</p>`));
  act(state, grain, 'undo');
  assert.deepEqual(['source' in grain, grain.passage, grain.stage], [false, null, 'Prep']);
  // With Jar B used up, Jar A stands in.
  state.grows.find(grow => grow.id === 'b').stage = 'Finished';
  act(state, grain, 'inoculated');
  assert.deepEqual([grain.source, grain.passage], ['a', 4]);
});

test('a move asks which source when the candidates aren’t one strain, and takes the one you choose', () => {
  const [o1Id] = S.buckets;
  const load = (id, species) => ({ id, name: `Grain ${id}`, species, method: 'Grain bag', stage: 'Ready', bucket: o1Id, started: addDays(today, -20), ready: today, passage: 5, harvests: [] });
  const state = withDefaults({ version: 1, grows: [load('x', R.parent.name), load('y', R.second.name)] });
  const o1 = start(state, o1Id);
  const card = record(growsPage(state), o1.id);
  assert.match(card, /<div class="planner-actions"><label class="planner-from">Made from <select data-grow-from>\s*<option value="">Choose<\/option><option value="x">Grain x · Pearl oyster · P5<\/option><option value="y">Grain y · Lion’s mane · P5<\/option>/);
  assert.deepEqual(applyGrowAction(state, { id: o1.id, action: 'packed' }), [`Choose what ${o1Id} was made from in the list beside its button, then tap it again.`, o1.id, '[data-grow-from]']);
  assert.equal(o1.stage, 'Prep', 'nothing moved');
  act(state, o1, 'packed', 'y');
  assert.deepEqual([o1.source, o1.species, state.grows.find(grow => grow.id === 'y').stage, state.grows.find(grow => grow.id === 'x').stage], ['y', R.second.name, 'Finished', 'Ready']);
});

test('ready grain jars have a Used up button, made for a bucket or not, and closed grain reads Used up', () => {
  const loose = { id: 'loose', name: 'Spare grain', species: R.parent.name, method: 'Grain bag', stage: 'Ready', started: addDays(today, -20), ready: today, harvests: [] };
  const tied = { ...loose, id: 'tied', name: 'Grain for O1', bucket: S.buckets[0] };
  const state = withDefaults({ version: 1, grows: [loose, tied] });
  const page = growsPage(state);
  assert.match(record(page, 'loose'), /<button class="small-button" type="button" data-grow-action="finish" data-id="loose" aria-label="Used up, Spare grain">Used up<\/button>/);
  assert.match(record(page, 'tied'), /<button class="small-button" type="button" data-grow-action="finish" data-id="tied" aria-label="Used up, Grain for O1">Used up<\/button>/);
  // Still growing, neither has one: grain is used up by packing its bucket or by this button once ready.
  assert.doesNotMatch(record(growsPage(withDefaults({ version: 1, grows: [{ ...tied, stage: 'Colonizing' }] })), 'tied'), /data-grow-action="finish"/);
  assert.equal(act(state, loose, 'finish'), 'Spare grain: used up.');
  assert.match(record(growsPage(state), 'loose'), /<strong>Used up<\/strong>[\s\S]*>Undo: used up</);
  // A bucket finds spare ready grain of its strain when none made for it is left, and leaves it for the next bucket.
  act(state, loose, 'undo');
  tied.stage = 'Lost';
  const o1 = start(state, S.buckets[0]);
  act(state, o1, 'packed');
  assert.deepEqual([o1.source, loose.stage], ['loose', 'Ready']);
});

test('the Edit form offers what a batch was made from, saves the new fields, and drops an undo whose fields it changes', () => {
  const state = withDefaults();
  state.bank.push({ id: 'v1', log: [], lastCheck: '', strain: R.parent.name, code: R.parent.code, type: 'water', count: 20, left: 20, generation: 2, banked: today, location: '', notes: '' });
  const grain = start(state, `grain-${S.buckets[0]}`);
  const o1 = start(state, S.buckets[0]);
  const form = growForm(state, o1);
  assert.match(form, /<select name="source"><option value="" selected>Nothing recorded<\/option>/);
  assert.ok(form.includes(`<option value="${grain.id}">Grain jars for O1 · Prep</option>`));
  assert.ok(form.includes(`<option value="v1">${R.parent.code} vault vials · P2 · banked ${displayDate(today)}</option>`));
  // Which bucket grain is for is on the grain's form, not the bucket's.
  assert.doesNotMatch(form, /name="bucket"/);
  assert.ok(growForm(state, grain).includes(`<label>Grain jars for bucket <select name="bucket"><option value="">None</option><option selected>${S.buckets[0]}</option>`));
  // A batch made from this one isn't offered, so a chain can't loop.
  grain.source = o1.id;
  assert.doesNotMatch(growForm(state, o1), new RegExp(`<option value="${grain.id}"`));
  assert.match(saveJournal(state, { form: 'grow', id: o1.id, values: editValues(o1, { source: grain.id }) }), /can’t be its source/);
  delete grain.source;
  assert.equal(saveJournal(state, { form: 'grow', id: grain.id, values: editValues(grain, { source: 'v1', bucket: 'O2', count: '2', ready: '', prepared: today }) }), 'Batch updated.');
  assert.deepEqual([grain.source, grain.bucket, grain.count, 'ready' in grain, grain.prepared], ['v1', 'O2', 2, false, today]);
  assert.ok(record(growsPage(state), grain.id).includes(`<p class="lineage">${R.parent.code} · from ${R.parent.code} vault vials</p>`));
  // Blank removes a field; a form that doesn't send one leaves it alone.
  saveJournal(state, { form: 'grow', id: grain.id, values: editValues(grain, { source: '', bucket: '' }) });
  assert.deepEqual(['source' in grain, 'bucket' in grain, grain.count], [false, false, 2]);
  assert.match(saveJournal(state, { form: 'grow', id: grain.id, values: editValues(grain, { count: '0' }) }), /whole number/);
  // An undo goes stale when an edit changes a field its move changed: here the start date inoculating moved.
  grain.prepared = grain.started = addDays(today, -2);
  act(state, grain, 'inoculated');
  assert.deepEqual(grain.undo.before, { stage: 'Prep', started: addDays(today, -2) });
  saveJournal(state, { form: 'grow', id: grain.id, values: editValues(grain, { notes: 'Lid taped', prepared: grain.prepared }) });
  assert.equal(grain.undo?.action, 'inoculated');
  saveJournal(state, { form: 'grow', id: grain.id, values: editValues(grain, { started: addDays(today, -1) }) });
  assert.equal('undo' in grain, false);
});

test('Today’s care list leaves off what has no daily job and nothing expected, and keeps grain jars while they colonize', () => {
  const state = withDefaults();
  const grain = start(state, `grain-${S.buckets[0]}`);
  start(state, S.buckets[1]);
  assert.match(renderCare(state), /Nothing in <a href="#grows">My grows<\/a> has a daily job or anything expected today/);
  act(state, grain, 'inoculated');
  const care = renderCare(state);
  assert.ok(care.includes(`<a href="#grows/${grain.id}">Grain jars for O1</a>`));
  assert.ok(care.includes(`Check the jars at ${R.grain.colonizeF} °F`));
  assert.doesNotMatch(care, /O2<\/a>/);
});

/* ---------- Plates, broth and the vault ---------- */
const gap = id => schedule.find(task => task.id === id).days;

test('the clone plates start from the kit as P1 and the clean-up plates from them as P2, each about its days from the run sheet, and neither row comes back', () => {
  const state = withDefaults();
  const kit = start(state, 'kit');
  const [cloned, cloneId] = applyGrowAction(state, { id: 'clone', action: 'start' });
  const clone = state.grows.find(grow => grow.id === cloneId);
  assert.equal(cloned, `Clone plates: cloned today from ${kit.name}, so they’re P1.`);
  assert.deepEqual([clone.method, clone.role, clone.stage, clone.started, clone.count, clone.source, clone.passage, clone.species, 'prepared' in clone],
    ['Agar plates', 'clone', 'Colonizing', today, R.clone.plates, kit.id, 1, R.parent.name, false]);
  let page = growsPage(state);
  assert.doesNotMatch(page, /id="batch-plan-clone"/);
  assert.ok(inLane(page, 'growing', clone));
  let card = record(page, clone.id);
  assert.ok(card.includes(`<p class="planner-kind">${R.parent.name} · ${R.clone.plates} agar plates</p>`));
  assert.ok(card.includes(`<strong>Growing</strong> · cloned today · ready for the clean-up transfer about ${displayDate(addDays(today, gap('cleanup')))}</p>`));
  assert.ok(card.includes(`<p class="lineage">${R.parent.code} · P1 · from ${kit.name}</p>`));
  assert.match(card, /aria-label="Ready today, Clone plates">Ready today</);
  assert.doesNotMatch(card, /data-grow-action="finish"/, 'used up only once ready');
  // Judged by eye: expected from its day on, with Fix a problem for plates, and never late.
  clone.started = addDays(today, -30);
  card = record(growsPage(state), clone.id);
  assert.ok(card.includes(`ready for the clean-up transfer about ${displayDate(addDays(clone.started, gap('cleanup')))} <span class="status-pill due">Expected now</span>. <a href="#fix/plate">Fix a problem: Plates</a>`));
  assert.doesNotMatch(card, /status-pill late/);
  assert.equal(act(state, clone, 'ready'), 'Clone plates: ready today.');
  page = growsPage(state);
  assert.ok(inLane(page, 'ready', clone));
  card = record(page, clone.id);
  assert.match(card, /aria-label="Used up, Clone plates">Used up</);
  // Ready, the day count goes, and the card says what it feeds next, linking to that row.
  assert.ok(card.includes('<p class="planner-status"><strong>Ready</strong></p>'));
  assert.ok(faceOf(card).includes('<p class="planner-next">Next: <a href="#grows/plan-cleanup">the clean-up transfer</a>.</p>'));

  const cleanup = start(state, 'cleanup');
  assert.deepEqual([cleanup.role, cleanup.count, cleanup.source, cleanup.passage, cleanup.stage], ['cleanup', R.bank.cleanupPlates, clone.id, 2, 'Colonizing']);
  card = record(growsPage(state), cleanup.id);
  assert.ok(card.includes(`<strong>Growing</strong> · transferred today · ready to bank about ${displayDate(addDays(today, gap('bank')))}</p>`));
  assert.ok(faceOf(card).includes(`<p class="lineage">${R.parent.code} · P2 · from Clone plates</p>`));
  assert.ok(moreOf(card).includes(`<p class="lineage">Made from, nearest first: Clone plates, ${kit.name}</p>`));
  assert.ok(faceOf(record(growsPage(state), clone.id)).includes(`<p class="planner-next">Next: <a href="#grows/${cleanup.id}">the clean-up transfer</a>.</p>`), 'once started, its card');
  // Ready, the clean-up plates feed the vault and Jar A.
  act(state, cleanup, 'ready');
  assert.ok(faceOf(record(growsPage(state), cleanup.id)).includes('<p class="planner-next">Next: <a href="#grows/plan-vault">the vault</a> and <a href="#grows/plan-jarA">Jar A</a>.</p>'));
  // Used up, the plates don't come back as a row.
  assert.equal(act(state, clone, 'finish'), 'Clone plates: used up.');
  assert.doesNotMatch(growsPage(state), /id="batch-plan-(clone|cleanup)"/);
});

test('the clone row asks which kit when two of different strains are running, and the plates take the one you choose', () => {
  const kitOf = (id, species, code) => ({ id, name: `${species} kit`, species, method: 'Ready-to-fruit kit', stage: 'Pinning', started: addDays(today, -5), culture: `${code} · P0 · kit`, passage: 0, harvests: [] });
  const state = withDefaults({ version: 1, grows: [kitOf('po', R.parent.name, R.parent.code), kitOf('lm', R.second.name, R.second.code)] });
  assert.match(record(growsPage(state), 'plan-clone'), /<label class="planner-from">Made from <select data-grow-from>\s*<option value="">Choose<\/option><option value="po">Pearl oyster kit · Pearl oyster · P0<\/option><option value="lm">Lion’s mane kit · Lion’s mane · P0<\/option>/);
  assert.deepEqual(applyGrowAction(state, { id: 'clone', action: 'start' }), ['Choose what the clone plates were made from in the list beside its button, then tap it again.', 'plan-clone', '[data-grow-from]']);
  assert.equal(state.grows.length, 2, 'nothing started');
  const [, id] = applyGrowAction(state, { id: 'clone', action: 'start', from: 'lm' });
  const plates = state.grows.find(grow => grow.id === id);
  assert.deepEqual([plates.source, plates.species, plates.passage], ['lm', R.second.name, 1]);
  assert.ok(record(growsPage(state), id).includes(`<p class="lineage">${R.second.code} · P1 · from Lion’s mane kit</p>`));
});

test('Jar A and Jar B start in prep the day their broth is made, are inoculated from the clean-up plates and Jar A, and come back as a new round once used up', () => {
  const state = withDefaults();
  const jarA = start(state, 'jarA');
  const jarB = start(state, 'jarB');
  assert.deepEqual([jarA.method, jarA.role, jarA.stage, jarA.started, jarA.prepared, jarA.count, jarA.name], ['Liquid culture jar', 'jarA', 'Prep', today, today, 1, 'Jar A']);
  assert.equal(jarB.role, 'jarB');
  let page = growsPage(state);
  assert.doesNotMatch(page, /id="batch-plan-jar[AB]"/);
  assert.ok(inLane(page, 'prep', jarA) && inLane(page, 'prep', jarB));
  let card = record(page, jarA.id);
  assert.ok(card.includes(`<p class="planner-kind">${R.parent.name} · Liquid culture · parent jar</p>`));
  assert.ok(record(page, jarB.id).includes(`<p class="planner-kind">${R.parent.name} · Liquid culture · working jar</p>`));
  assert.ok(card.includes(`<strong>Prep</strong> · broth made today · clear-broth check about ${displayDate(addDays(today, R.broth.clearCheckDays))}</p>`));
  for (const words of [`Stir ${R.broth.jarA.maltG} g of light malt into ${R.broth.jarA.waterMl} mL of distilled water`, `Pot, ${R.pot.minutes} minutes, then a ${R.pot.release}`, `Leave it ${R.broth.clearCheckDays} days`, 'href="#cards/pot"']) assert.ok(faceOf(card).includes(words), words);
  assert.ok(record(page, jarB.id).includes(`Stir ${R.broth.jarB.maltG} g of light malt into ${R.broth.jarB.waterMl} mL`));
  assert.doesNotMatch(card, /data-grow-action="finish"/);
  // Beside each one's button, what inoculating it means.
  assert.ok(faceOf(card).includes('<p class="help planner-hint">Inoculate it with a square from the clean-up plate, or from the restart plate.</p>'));
  assert.ok(faceOf(record(page, jarB.id)).includes('<p class="help planner-hint">Inoculate it with a few mL of Jar A.</p>'));
  // Broth in prep isn't grown yet, so Jar B can't be inoculated from Jar A until Jar A has been.
  assert.doesNotMatch(card, /planner-from/);
  assert.match(act(state, jarB, 'inoculated'), /^Jar B: inoculated today\. Nothing on the board was ready/);
  assert.equal('source' in jarB, false);
  act(state, jarB, 'undo');
  // The clear-broth check comes due by eye, links to Fix a problem for the jars, and joins the outlook.
  jarA.prepared = jarA.started = addDays(today, -R.broth.clearCheckDays);
  page = growsPage(state);
  assert.ok(record(page, jarA.id).includes('<span class="status-pill due">Expected now</span>. <a href="#fix/jars">Fix a problem: Jar A and Jar B</a>'));
  assert.ok(page.includes(`<li><a href="#grows/${jarA.id}">Jar A</a> <span class="status-pill due">Expected now</span> clear-broth check about`));

  // Inoculated from the clean-up plates: P3, growing from today, with the broth's days to ready and Jar A's months.
  state.grows.push({ id: 'cu', name: 'Clean-up plates', species: R.parent.name, method: 'Agar plates', role: 'cleanup', stage: 'Ready', started: addDays(today, -9), ready: addDays(today, -1), passage: 2, harvests: [] });
  assert.equal(act(state, jarA, 'inoculated'), 'Jar A: inoculated today from Clean-up plates, so it’s P3.');
  assert.deepEqual([jarA.stage, jarA.prepared, jarA.started, jarA.source, jarA.passage], ['Colonizing', addDays(today, -R.broth.clearCheckDays), today, 'cu', 3]);
  card = record(growsPage(state), jarA.id);
  const grown = windowText(...rangeOf(R.broth.growDays).map(days => addDays(today, days)));
  assert.ok(card.includes(`<strong>Growing</strong> · inoculated today · ready expected ${grown}</p>`));
  // Inoculating records the clear-broth check with the day it was inoculated, here on its day, so no pill.
  assert.ok(card.includes(`<th scope="row">Clear-broth check</th><td data-label="When"><div>about ${displayDate(today)}</div></td><td data-label="Recorded"><div>${displayDate(today)}</div></td>`));
  assert.ok(card.includes(`<th scope="row">Restart from the vault</th><td data-label="When"><div>${windowText(...rangeOf(R.working.jarAMonths).map(months => addMonths(today, months)))}</div>`));
  assert.ok(moreOf(card).includes(': 0 of 4 ticked</h4>'), 'its prep moves into the fold');
  assert.doesNotMatch(card, /planner-hint/);
  assert.equal(act(state, jarA, 'ready'), 'Jar A: ready today.');
  assert.ok(faceOf(record(growsPage(state), jarA.id)).includes(`<p class="planner-next">Next: <a href="#grows/${jarB.id}">Jar B</a>.</p>`));
  assert.ok(record(growsPage(state), jarA.id).includes(`new Jar B`) === false);
  assert.ok(record(growsPage(state), jarA.id).includes('restart from the vault expected'));

  assert.equal(act(state, jarB, 'inoculated'), 'Jar B: inoculated today from Jar A, so it’s P4.');
  act(state, jarB, 'ready');
  card = record(growsPage(state), jarB.id);
  assert.ok(card.includes(`new Jar B expected ${windowText(...rangeOf(R.working.jarBMonths).map(months => addMonths(today, months)))}`));
  assert.ok(faceOf(card).includes(`<p class="planner-next">Next: <a href="#grows/plan-${S.buckets[0]}">grain jars</a>.</p>`));
  assert.equal(act(state, jarB, 'finish'), 'Jar B: used up.');
  page = growsPage(state);
  assert.ok(record(page, 'plan-jarB').includes('<h3>Jar B round 2 · the working jar</h3>'));
  assert.equal(start(state, 'jarB').name, 'Jar B round 2');
  assert.doesNotMatch(growsPage(state), /id="batch-plan-jarB"/);
});

test('a ready card’s Next line links only to a card or row of its own strain, and names what it feeds unlinked when none is on the board', () => {
  const ready = (id, name, species, role, method) => ({ id, name, species, method, role, count: 1, stage: 'Ready', started: addDays(today, -10), ready: today, passage: 3, packed: '', pins: '', harvests: [] });
  const next = (state, id) => faceOf(record(growsPage(state), id)).match(/<p class="planner-next">[\s\S]*?<\/p>/)?.[0];
  const oysters = S.buckets.filter(id => !id.startsWith('L')), [l1] = S.buckets.filter(id => id.startsWith('L'));
  // A Pearl oyster Jar B, with lion's mane grain in prep and both oyster buckets running: no grain of its strain waits.
  const state = withDefaults();
  for (const id of oysters) start(state, id);
  const lionGrain = start(state, `grain-${l1}`);
  assert.equal(lionGrain.species, R.second.name);
  state.grows.push(ready('jb', 'Jar B', R.parent.name, 'jarB', 'Liquid culture jar'));
  assert.equal(next(state, 'jb'), '<p class="planner-next">Next: grain jars.</p>');
  // Grain of its own strain in prep is linked.
  state.grows.push({ ...lionGrain, id: 'go', name: `Grain jars for ${oysters[0]}`, species: R.parent.name, bucket: oysters[0], undo: null });
  assert.equal(next(state, 'jb'), `<p class="planner-next">Next: <a href="#grows/go">Grain jars for ${oysters[0]}</a>.</p>`);
  // A second culture's Jar A and clean-up plates skip the Pearl oyster rows for Jar B, the vault and Jar A, and link
  // only to its own.
  const second = withDefaults();
  second.grows.push(ready('lja', 'LM Jar A', R.second.name, 'jarA', 'Liquid culture jar'), ready('lcu', 'LM clean-up plates', R.second.name, 'cleanup', 'Agar plates'));
  assert.ok(['jarA', 'jarB', 'vault'].every(key => growsPage(second).includes(`id="batch-plan-${key}"`)), 'the rows are on the board');
  assert.equal(next(second, 'lja'), '<p class="planner-next">Next: Jar B.</p>');
  assert.equal(next(second, 'lcu'), '<p class="planner-next">Next: the vault and <a href="#grows/lja">Jar A</a>.</p>');
  // Its own grain made for a bucket of another strain names the bucket unlinked.
  const grain = ready('lg', `Grain jars for ${oysters[0]}`, R.second.name, undefined, lionGrain.method);
  second.grows.push({ ...grain, bucket: oysters[0] });
  assert.equal(next(second, 'lg'), `<p class="planner-next">Next: ${oysters[0]}.</p>`);
});

test('banking day adds the vault vials and backup slants to the bank log from the clean-up plates, and the Vault lane works their buttons', () => {
  const state = withDefaults();
  state.grows.push({ id: 'cu', name: 'Clean-up plates', species: R.parent.name, method: 'Agar plates', role: 'cleanup', stage: 'Ready', started: addDays(today, -8), ready: today, passage: 2, culture: '', harvests: [] });
  assert.ok(record(growsPage(state), 'plan-vault').includes('href="#bank-log/tracker"'));
  const [message, focusId] = applyGrowAction(state, { id: 'vault', action: 'start' });
  assert.equal(message, `Banked today: ${R.bank.vials} vault vials and ${R.bank.slants} ${R.names.slants} from Clean-up plates, at P2. Both are in the Vault lane and your Bank log.`);
  const [vials, slants] = state.bank;
  assert.equal(focusId, `vault-${vials.id}`);
  // The shape the Bank log's own form saves, with what it was cut from.
  const shape = ['id', 'log', 'lastCheck', 'strain', 'code', 'type', 'count', 'left', 'generation', 'banked', 'location', 'notes', 'source'];
  for (const entry of [vials, slants]) assert.deepEqual(Object.keys(entry), shape);
  assert.deepEqual([vials.type, vials.count, vials.left, vials.generation, vials.code, vials.strain, vials.banked, vials.source, vials.log],
    ['water', R.bank.vials, R.bank.vials, 2, R.parent.code, R.parent.name, today, 'cu', [{ date: today, text: `Banked ${R.bank.vials} containers` }]]);
  assert.deepEqual([slants.type, slants.count, slants.left, slants.source], ['slant', R.bank.slants, R.bank.slants, 'cu']);
  assert.deepEqual(applyGrowAction(state, { id: 'vault', action: 'start' }), ['', ''], 'the row is gone once the bank has entries');

  let page = growsPage(state);
  assert.doesNotMatch(page, /id="batch-plan-vault"/);
  const vaultIds = [...lane(page, 'vault').matchAll(/<article class="record[^"]*" id="batch-([^"]+)">/g)].map(match => match[1]);
  assert.deepEqual(vaultIds, [`vault-${vials.id}`, `vault-${slants.id}`]);
  assert.match(lane(page, 'vault'), /<h2 id="lane-vault-title">Vault <span class="planner-count">2<\/span><\/h2>/);
  let card = record(page, `vault-${vials.id}`);
  // Never checked, each says when to prove it, on the run sheet's day for that after banking.
  const proof = addDays(today, gap('prove'));
  assert.ok(card.includes(`<p>Not proven yet. Plate one plug about ${displayDate(proof)} and tap Check passed when it grows clean. <a href="#plan/prove">Prove the vault</a></p>`));
  assert.ok(record(page, `vault-${slants.id}`).includes(`<p>Not proven yet. Plate one scraping about ${displayDate(proof)} and tap Check passed`));
  assert.doesNotMatch(page, /Today’s outlook/, 'not before its day');
  for (const words of [`<h3 tabindex="-1">${R.parent.code} vault vials</h3>`, `<p class="planner-kind">${R.parent.name} · Sterile water vials · P2</p>`, `<span class="status-pill">On track</span> · ${R.bank.vials} of ${R.bank.vials} left`,
    `data-bank-action="use" data-id="${vials.id}" aria-label="Use one, ${R.parent.code} vault vials">Use one</button>`, 'data-bank-action="check-pass"', 'data-bank-action="check-fail"',
    '<p class="lineage">From Clean-up plates</p>', 'href="#bank-log/tracker"']) assert.ok(card.includes(words), words);
  assert.ok(record(page, `vault-${slants.id}`).includes(`<h3 tabindex="-1">${R.parent.code} ${R.names.slants}</h3>`));
  // Its next check, what it was cut from and the Bank log link wait in its fold, closed.
  assert.doesNotMatch(faceOf(card), /Next check|class="lineage"|bank-log\/tracker/);
  assert.deepEqual(fold(page, `more-vault-${vials.id}`), { open: false, id: `more-vault-${vials.id}` });
  assert.ok(moreOf(card).startsWith(`<details class="planner-more" id="more-vault-${vials.id}"><summary>Next check and history<span class="visually-hidden"> for ${R.parent.code} vault vials</span></summary>`));
  assert.ok(moreOf(card).includes(`<p>Next check ${displayDate(addMonths(today, 12))} · Re-bank by ${displayDate(addMonths(today, 12 * R.bank.renewYears))}</p>`));

  // Its buttons are the Bank log's own.
  const button = (entry, action) => ({ dataset: { id: entry.id, bankAction: action } });
  assert.deepEqual(bankAction(button(vials, 'use'), state, () => true), [`Logged one container used. ${R.bank.vials - 1} left.`, vials.id]);
  assert.ok(record(growsPage(state), `vault-${vials.id}`).includes(`${R.bank.vials - 1} of ${R.bank.vials} left`));
  // From its proving day on, an unproven entry joins Today's outlook, linking to its card.
  vials.banked = slants.banked = addDays(today, -gap('prove'));
  page = growsPage(state);
  assert.ok(page.includes(`<li><a href="#grows/vault-${vials.id}">${R.parent.code} vault vials</a> <span class="status-pill due">Expected now</span> not proven yet: plate one plug now</li>`));
  assert.ok(page.includes(`<li><a href="#grows/vault-${slants.id}">${R.parent.code} ${R.names.slants}</a> <span class="status-pill due">Expected now</span> not proven yet: plate one scraping now</li>`));
  // From that day on, and long after it, when its check has come round too, the card says to plate one now rather than
  // give a date gone by.
  for (const banked of [addDays(today, -gap('prove')), addMonths(today, -13)]) {
    vials.banked = slants.banked = banked;
    page = growsPage(state);
    assert.ok(record(page, `vault-${vials.id}`).includes('<p>Not proven yet. Plate one plug now and tap Check passed when it grows clean. <a href="#plan/prove">Prove the vault</a></p>'));
    assert.ok(record(page, `vault-${slants.id}`).includes('<p>Not proven yet. Plate one scraping now and tap Check passed when it grows clean.'));
  }
  vials.banked = slants.banked = addDays(today, 1 - gap('prove'));
  assert.ok(record(growsPage(state), `vault-${vials.id}`).includes(`Plate one plug about ${displayDate(addDays(today, 1))} and tap`), 'a day early, still its date');
  slants.lastCheck = today;
  assert.doesNotMatch(record(growsPage(state), `vault-${slants.id}`), /Not proven yet/);
  vials.banked = slants.banked = today;
  // A check that has come round joins Today's outlook, linking to the card, until it is logged.
  vials.banked = addMonths(today, -13);
  page = growsPage(state);
  assert.ok(page.includes(`<li><a href="#grows/vault-${vials.id}">${R.parent.code} vault vials</a> <span class="status-pill due">Viability check due</span> since ${displayDate(addMonths(vials.banked, 12))}</li>`));
  bankAction(button(vials, 'check-pass'), state, () => true);
  assert.doesNotMatch(growsPage(state), /Today’s outlook/);
  // An empty entry says so on its card, with Use one off, and stays out of the outlook.
  Object.assign(slants, { left: 0, banked: addMonths(today, -13) });
  page = growsPage(state);
  card = record(page, `vault-${slants.id}`);
  assert.ok(card.includes('<span class="status-pill late">Empty — re-bank</span> · 0 of'));
  assert.match(card, /data-bank-action="use" data-id="[^"]+" disabled/);
  assert.doesNotMatch(page, /Today’s outlook/);
  // The Bank log says where else its entries show.
  assert.ok(bankLogPage(state).includes('<a href="#grows/lane-vault">Vault lane of My grows</a>'));
});

test('Today’s care list gives growing broth and plates their daily look, in the guide’s words, and lists a ready jar only once its replacement is due', () => {
  const batch = (id, name, method, role, stage, extra = {}) => ({ id, name, species: R.parent.name, method, role, stage, started: today, harvests: [], ...extra });
  const old = batch('old', 'Jar A', 'Liquid culture jar', 'jarA', 'Ready', { started: addDays(today, -20), ready: addDays(today, -6) });
  const state = withDefaults({ version: 1, grows: [
    batch('jar', 'Jar B', 'Liquid culture jar', 'jarB', 'Colonizing', { prepared: addDays(today, -3) }),
    batch('clone', 'Clone plates', 'Agar plates', 'clone', 'Colonizing'),
    batch('cu', 'Clean-up plates', 'Agar plates', 'cleanup', 'Colonizing'),
    old
  ] });
  let care = renderCare(state);
  for (const words of ['<a href="#grows/jar">Jar B</a>', `Keep it at ${R.grain.colonizeF} °F and look for white clouds or strands of mycelium in clear broth`, 'swirl it gently once a day without splashing the filter',
    '<a href="#grows/clone">Clone plates</a>', 'white, fuzzy growth leaving the tissue', '<a href="#grows/cu">Clean-up plates</a>', 'for even white growth']) assert.ok(care.includes(words), words);
  assert.doesNotMatch(care, /#grows\/old"/);
  old.started = addMonths(today, -rangeOf(R.working.jarAMonths)[0]);
  care = renderCare(state);
  assert.ok(care.includes('<a href="#grows/old">Jar A</a>') && care.includes('restart from the vault expected'));
});

test('a trial offers only batches that fruit, and keeps a batch already chosen', () => {
  const grow = (id, method) => ({ id, name: id, species: R.parent.name, method, stage: 'Colonizing', started: today, harvests: [] });
  const state = withDefaults({ version: 1, grows: [grow('bucket', 'Oyster bucket'), grow('grain', 'Grain bag'), grow('jar', 'Liquid culture jar'), grow('plates', 'Agar plates'), grow('kit', 'Ready-to-fruit kit')] });
  state.trials.push({ id: 't1', template: 'lcage', started: today, a: 'grain', b: '', result: '', finished: '' });
  const page = trialsPage(state);
  const options = arm => [...(page.match(new RegExp(`<select data-trial-arm="t1:${arm}"[\\s\\S]*?</select>`))?.[0] ?? '').matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(options('a'), ['bucket', 'grain', 'kit']);
  assert.deepEqual(options('b'), ['bucket', 'kit']);
});

test('a load of grain jars saved before the board reads as grain jars, grows, is used up once ready, and its cost stays out of cost per pound', () => {
  const old = { id: 'old-grain', name: 'Grain bag 1', species: R.parent.name, method: 'Grain bag', stage: 'Grain bag', started: addDays(today, -10), packed: '', pins: '', expected: '', culture: 'PO1 · P4 · Jar B', jarA: '', jarB: '', passage: 5, loss: '', cost: 6, dry: 2100, notes: '', vendor: '', harvests: [] };
  const bucket = { id: 'b1', name: 'Bucket 1', species: R.parent.name, method: 'Oyster bucket', stage: 'Fruiting', started: addDays(today, -60), packed: addDays(today, -40), pins: addDays(today, -15), expected: '', culture: '', passage: 5, loss: '', cost: 25, dry: 1000, notes: '', vendor: '', harvests: [{ id: 'h1', date: addDays(today, -5), weight: 450 }] };
  const state = withDefaults({ version: 1, grows: [old, bucket] });
  let page = growsPage(state);
  const white = windowText(...weeksFrom(old.started, rangeOf(R.grain.weeks)));
  assert.ok(inLane(page, 'growing', old));
  assert.ok(record(page, old.id).includes(`<strong>Grain jars</strong> · day 10 since inoculating · grain fully white expected ${white}</p>`));
  assert.ok(record(page, old.id).includes('<p class="lineage">From PO1 · P4 · Jar B, P5</p>'));
  assert.ok(page.includes(`<dt>Cost per pound</dt><dd>${usd(costPerPound(25, 450))}</dd>`));
  assert.ok(costCalculator(state).includes('<dt>Batches with a cost</dt><dd>1 of 1</dd>'));
  assert.equal(act(state, old, 'ready'), 'Grain bag 1: fully white today. It’s ready.');
  page = growsPage(state);
  assert.match(record(page, old.id), /aria-label="Used up, Grain bag 1">Used up</);
  assert.equal(act(state, old, 'finish'), 'Grain bag 1: used up.');
  assert.ok(record(growsPage(state), old.id).includes('<strong>Used up</strong>'));
});

test('the board’s new fields and a vault entry’s source survive a backup file, and the restored board reads the same', () => {
  const state = withDefaults();
  start(state, 'kit');
  const clone = start(state, 'clone');
  act(state, clone, 'ready');
  const cleanup = start(state, 'cleanup');
  applyGrowAction(state, { id: 'vault', action: 'start' });
  const jarA = start(state, 'jarA');
  act(state, jarA, 'inoculated');
  const grain = start(state, `grain-${S.buckets[0]}`);
  applyPrepTick(state, { id: grain.id, step: 'soak', checked: true });
  act(state, grain, 'inoculated');
  act(state, grain, 'ready');
  const o1 = start(state, S.buckets[0]);
  act(state, o1, 'packed');
  assert.deepEqual([state.bank[0].source, jarA.role, jarA.source, jarA.prepared, grain.bucket, grain.count, grain.prep, grain.ready, o1.undo.also[0].id], [cleanup.id, 'jarA', cleanup.id, today, S.buckets[0], recipeFor({ method: 'Oyster bucket' }).jars, ['soak'], today, grain.id]);
  const [restored] = parseBackup(backupJson(state));
  assert.deepEqual(restored, state);
  assert.equal(growsPage(restored), growsPage(state));
});

test('Edit batch sets a jar’s or plates’ role on the route, and a blank or unknown role removes it', () => {
  const state = withDefaults();
  const jar = start(state, 'jarA');
  assert.match(growForm(state, jar), /<label>Role on the route <select name="role"><option value="">None<\/option><option value="jarA" selected>Jar A<\/option><option value="jarB">Jar B<\/option><\/select><\/label>/);
  assert.match(growForm(state, undefined, { method: 'Agar plates' }), /<select name="role"><option value="" selected>None<\/option><option value="clone">Clone plates<\/option><option value="cleanup">Clean-up plates<\/option><option value="restart">Restart plate<\/option><\/select>/);
  assert.doesNotMatch(growForm(state), /name="role"/, 'a bucket has no role');
  assert.equal(saveJournal(state, { form: 'grow', id: jar.id, values: editValues(jar, { role: 'jarB', prepared: jar.prepared }) }), 'Batch updated.');
  assert.equal(jar.role, 'jarB');
  let page = growsPage(state);
  assert.ok(record(page, jar.id).includes('Liquid culture · working jar'));
  assert.ok(record(page, 'plan-jarA').includes('<h3>Jar A · the parent jar</h3>'), 'with no Jar A open, its row is back');
  // A role of another kind's, blank or unknown, is removed.
  for (const role of ['', 'jarC', 'cleanup']) {
    saveJournal(state, { form: 'grow', id: jar.id, values: editValues(jar, { role: 'jarB', prepared: jar.prepared }) });
    saveJournal(state, { form: 'grow', id: jar.id, values: editValues(jar, { role, prepared: jar.prepared }) });
    assert.equal('role' in jar, false, `role “${role}”`);
  }
  // Moved to a method whose form shows no role, a jar loses the one it had.
  saveJournal(state, { form: 'grow', id: jar.id, values: editValues(jar, { role: 'jarB', prepared: jar.prepared }) });
  saveJournal(state, { form: 'grow', id: jar.id, values: editValues(jar, { method: 'Oyster bucket', stage: 'Colonizing', prepared: jar.prepared }) });
  assert.deepEqual([jar.method, 'role' in jar], ['Oyster bucket', false]);
  // A jar added by hand with a role takes that place on the route.
  assert.match(saveJournal(state, { form: 'grow', values: { ...editValues({ name: 'Jar A round 2', species: R.parent.name, method: 'Liquid culture jar', stage: 'Prep', started: today }), role: 'jarA', prepared: today } }), /added/i);
  page = growsPage(state);
  assert.doesNotMatch(page, /id="batch-plan-jarA"/);
  assert.ok(page.includes('Liquid culture · parent jar'));
});

test('the Edit and Add forms show each kind its own fields and stages, and a field a form doesn’t show keeps what was saved', () => {
  const state = withDefaults();
  const labels = form => [...form.matchAll(/<label>([^<]*?)\s*<(?:input|select|textarea)/g)].map(match => match[1]);
  const stagesIn = form => [...(form.match(/<select name="stage">[\s\S]*?<\/select>/)?.[0] ?? '').matchAll(/>([^<]+)<\/option>/g)].map(match => match[1]);
  const everyone = ['Batch name', 'Strain', 'Method', 'Stage', 'Made from', 'Total batch cost ($)', 'If lost, the cause', 'Notes'];
  const has = (form, list) => list.every(label => labels(form).some(found => found.startsWith(label)));
  const kit = start(state, 'kit');
  const grain = start(state, `grain-${S.buckets[0]}`);
  const o1 = start(state, S.buckets[0]);
  const jar = start(state, 'jarA');
  const kitForm = growForm(state, kit), grainForm = growForm(state, grain), bucketForm = growForm(state, o1), jarForm = growForm(state, jar);
  for (const form of [kitForm, grainForm, bucketForm, jarForm]) assert.ok(has(form, [...everyone, 'Started', 'P number']), labels(form).join(' | '));
  // Each kind's own fields.
  assert.ok(has(bucketForm, ['Pellets heated', 'Bucket packed', 'First pins', 'Dry pellets (g)', 'Planned next harvest']));
  assert.ok(has(kitForm, ['First pins', 'Planned next harvest']));
  assert.ok(has(grainForm, ['Prep began', 'Fully white', 'Grain jars for bucket', 'Quart jars', 'Dry rye (g)']));
  assert.ok(has(jarForm, ['Role on the route', 'Broth made', 'Marked ready']));
  // And not another kind's.
  assert.ok(!labels(kitForm).some(label => /packed|Pellets|Dry|bucket|Role|ready|Prep/.test(label)), labels(kitForm).join(' | '));
  assert.ok(!labels(grainForm).some(label => /packed|pins|harvest|Role/.test(label)), labels(grainForm).join(' | '));
  assert.ok(!labels(jarForm).some(label => /packed|pins|harvest|Dry|Quart|Plates|bucket/.test(label)), labels(jarForm).join(' | '));
  assert.ok(!labels(bucketForm).some(label => /Role|ready|Quart|Culture it came from|Jar A it came/.test(label)), labels(bucketForm).join(' | '));
  // The stages each kind can be at, in words.
  assert.deepEqual(stagesIn(jarForm), ['Prep', 'Growing', 'Ready', 'Used up', 'Lost']);
  assert.deepEqual(stagesIn(grainForm), ['Prep', 'Colonizing', 'Ready', 'Used up', 'Lost']);
  assert.deepEqual(stagesIn(bucketForm), ['Prep', 'Colonizing', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost']);
  assert.deepEqual(stagesIn(kitForm), ['Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost']);
  // A bucket saved with the older lineage fields still shows them.
  o1.culture = 'PO1 · P2 · W01';
  assert.ok(has(growForm(state, o1), ['Culture it came from']));
  // Saving a form that doesn't send a field keeps what was saved in it.
  Object.assign(kit, { packed: '2026-11-01', dry: 900 });
  const values = Object.fromEntries([...kitForm.matchAll(/name="(\w+)"/g)].map(([, name]) => [name, name === 'stage' ? 'Pinning' : String(kit[name] ?? '')]));
  assert.equal(saveJournal(state, { form: 'grow', id: kit.id, values: { ...values, notes: 'Misted' } }), 'Batch updated.');
  assert.deepEqual([kit.packed, kit.dry, kit.notes], ['2026-11-01', 900, 'Misted']);
  // The Add form shows a bucket's fields until its Method changes; drawn again for a kit, it keeps what was typed and
  // shows only the kit's fields, so a bucket field typed before carries nothing into the save.
  assert.ok(has(growForm(state), ['Pellets heated', 'Bucket packed']));
  const redrawn = growForm(state, undefined, { name: 'Gift kit', method: 'Ready-to-fruit kit', stage: 'Colonizing', packed: '2026-11-02', dry: '800' });
  assert.ok(redrawn.includes('value="Gift kit"'));
  assert.ok(!labels(redrawn).some(label => /packed|Dry/.test(label)));
  assert.match(redrawn, /<option selected>Pinning<\/option>|<option value="Pinning" selected>/, 'a stage the kit can’t be at falls back to its first');
  const posted = Object.fromEntries([...redrawn.matchAll(/name="(\w+)"[^>]*?(?:value="([^"]*)")?/g)].map(([, name, value]) => [name, value ?? '']));
  assert.equal(saveJournal(state, { form: 'grow', values: { ...posted, name: 'Gift kit', species: R.parent.name, method: 'Ready-to-fruit kit', stage: 'Pinning', started: today, source: '', loss: '', notes: '' } }), 'Batch added.');
  const added = state.grows.find(grow => grow.name === 'Gift kit');
  assert.deepEqual([added.packed, added.dry], ['', null]);
});

test('a restart plate comes back beside a later Jar A, is plated from a vault vial it logs as used, and feeds the new Jar A', () => {
  const months = rangeOf(R.working.jarAMonths)[0];
  const jar = (id, name, role, started, passage) => ({ id, name, species: R.parent.name, method: 'Liquid culture jar', role, stage: 'Ready', started, prepared: addDays(started, -3), ready: addDays(started, 10), passage, harvests: [] });
  const state = withDefaults({ version: 1, grows: [jar('a1', 'Jar A', 'jarA', addMonths(today, -months), 3), jar('b1', 'Jar B', 'jarB', addDays(today, -10), 4)] });
  state.bank.push({ id: 'v1', log: [], lastCheck: today, strain: R.parent.name, code: R.parent.code, type: 'water', count: R.bank.vials, left: 17, generation: 2, banked: addMonths(today, -months), location: '', notes: '' });
  let page = growsPage(state);
  // Jar A is due for replacing, so its row is back for round 2, and with it the restart plate's, after the plates'.
  const plans = [...lane(page, 'planned').matchAll(/id="batch-plan-([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(plans, ['kit', 'jarA', 'clone', 'cleanup', 'restart', ...S.buckets]);
  assert.ok(record(page, 'plan-jarA').includes('<h3>Jar A round 2 · the parent jar</h3>'));
  const row = record(page, 'plan-restart');
  assert.ok(row.includes('<h3>Restart plate · 1 plate</h3>'));
  assert.match(row, /data-grow-action="start" data-id="restart" aria-label="Plated from a vial today, Restart plate">Plated from a vial today<\/button>/);
  assert.ok(row.includes('a wedge from its edge starts Jar A round 2.'));
  assert.ok(row.includes('This logs the vial as used in your <a href="#bank-log/tracker">Bank log</a>.'));
  // Plated: one more P number than its vial, and the vial logged as used in the Bank log, in Use one's words.
  const [message, id] = applyGrowAction(state, { id: 'restart', action: 'start' });
  const plate = state.grows.find(grow => grow.id === id);
  const [vials] = state.bank;
  assert.equal(message, `Restart plate: plated today from ${R.parent.code} vault vials, so it’s P3. One vial logged as used: 16 left.`);
  assert.deepEqual([plate.method, plate.role, plate.count, plate.stage, plate.started, plate.source, plate.passage, plate.species], ['Agar plates', 'restart', 1, 'Colonizing', today, 'v1', 3, R.parent.name]);
  assert.deepEqual([vials.left, vials.log], [16, [{ date: today, text: 'Used one container · 16 left' }]]);
  bankAction({ dataset: { id: 'v1', bankAction: 'use' } }, state, () => true);
  assert.deepEqual(vials.log[1], { date: today, text: 'Used one container · 15 left' });
  page = growsPage(state);
  assert.doesNotMatch(page, /id="batch-plan-restart"/);
  let card = record(page, plate.id);
  const by = addDays(today, R.bank.reviveWeeks * 7);
  assert.ok(card.includes(`<p class="planner-kind">${R.parent.name} · 1 agar plate</p>`));
  assert.ok(card.includes(`<p class="lineage">${R.parent.code} · P3 · from ${R.parent.code} vault vials</p>`));
  assert.ok(card.includes(`<strong>Growing</strong> · plated today · grown clean for Jar A by ${displayDate(by)}</p>`));
  // From that date it is expected now, with Fix a problem for a vial that won't revive, and never late.
  plate.started = addDays(today, -R.bank.reviveWeeks * 7 - 30);
  card = record(growsPage(state), plate.id);
  assert.ok(card.includes(`grown clean for Jar A by ${displayDate(addDays(plate.started, R.bank.reviveWeeks * 7))} <span class="status-pill due">Expected now</span>. <a href="#fix/vault-norevive">Fix a problem: A vial that won’t revive</a>`));
  assert.doesNotMatch(card, /status-pill late/);
  plate.started = today;
  // Jar A round 2 takes the restart plate before the clean-up plates, and is P4.
  state.grows.push({ id: 'cu', name: 'Clean-up plates', species: R.parent.name, method: 'Agar plates', role: 'cleanup', stage: 'Ready', started: addMonths(today, -months), ready: addMonths(today, -months), passage: 2, harvests: [] });
  assert.equal(act(state, plate, 'ready'), 'Restart plate: ready today.');
  assert.ok(faceOf(record(growsPage(state), plate.id)).includes('<p class="planner-next">Next: <a href="#grows/plan-jarA">Jar A</a>.</p>'));
  const jarA = start(state, 'jarA');
  assert.equal(jarA.name, 'Jar A round 2');
  assert.ok(faceOf(record(growsPage(state), plate.id)).includes(`<p class="planner-next">Next: <a href="#grows/${jarA.id}">Jar A</a>.</p>`));
  assert.equal(act(state, jarA, 'inoculated'), 'Jar A round 2: inoculated today from Restart plate, so it’s P4.');
  // Ready while the old Jar A is still on the board, the message says to retire it; once it's used up, it doesn't.
  assert.equal(act(state, jarA, 'ready'), 'Jar A round 2: ready today. Tap Used up on Jar A when you retire it.');
  act(state, jarA, 'undo');
  act(state, state.grows.find(grow => grow.id === 'a1'), 'finish');
  assert.equal(act(state, jarA, 'ready'), 'Jar A round 2: ready today.');
});

test('a move whose message sends you to Edit batch puts focus on that fold’s button, inside the card’s fold', () => {
  const state = withDefaults();
  const o1 = start(state, S.buckets[0]);
  const [message, id, focus] = applyGrowAction(state, { id: o1.id, action: 'packed' });
  assert.match(message, /set Made from under Edit batch/);
  assert.deepEqual([id, focus], [o1.id, '.planner-edit > summary']);
  assert.match(record(growsPage(state), o1.id), /<details class="planner-more" id="more-[^"]+">[\s\S]*<details class="planner-edit" id="edit-[^"]+"><summary>Edit batch/);
  // The same for plates with nothing to clone from, and grain with no Jar B.
  assert.equal(applyGrowAction(state, { id: 'clone', action: 'start' })[2], '.planner-edit > summary');
  const grain = start(state, `grain-${S.buckets[1]}`);
  assert.equal(applyGrowAction(state, { id: grain.id, action: 'inoculated' })[2], '.planner-edit > summary');
  // A move that found its source focuses the card's heading, as app.js does with no third item.
  state.grows.find(grow => grow.role === 'clone').stage = 'Ready';
  assert.equal(applyGrowAction(state, { id: 'cleanup', action: 'start' }).length, 2);
});

test('the links the board adds land on their rows: a vial that won’t revive, and proving the vault', async () => {
  const { renderPage } = await import('../pages.js');
  assert.ok(renderPage('fix', withDefaults()).includes('id="fix-vault-norevive"'));
  assert.ok(renderPage('plan', withDefaults()).includes('id="plan-prove"'));
});

test('app.js opens the folds around a link’s target, keeps the cards’ open folds open on a redraw, and redraws a batch form when its Method changes', async () => {
  const app = (await import('node:fs')).readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  // After a move or a save, after following a link to the page, and after a link on the same page.
  assert.equal(app.match(/openAround\(target\);/g)?.length, 3);
  // A redraw that stays on My grows reopens each card's fold that was open, by its id, before it focuses anything; Edit
  // batch and the other folds aren't planner-more folds, so they close.
  const render = app.slice(app.indexOf('function render('), app.indexOf('function refreshAnyTool('));
  assert.match(render, /const keepOpen = route === 'grows' && shownRoute === 'grows' \? \[\.\.\.view\.querySelectorAll\('details\.planner-more\[open\]'\)\]\.map\(fold => fold\.id\) : \[\];\s*shownRoute = route;/);
  assert.ok(render.indexOf('view.innerHTML = ') < render.indexOf('for (const id of keepOpen)'));
  assert.ok(render.indexOf('for (const id of keepOpen)') < render.indexOf('openAround(target);'));
  assert.match(render, /for \(const id of keepOpen\) \{\s*const fold = document\.getElementById\(id\);\s*if \(fold\) fold\.open = true;\s*\}/);
  assert.equal(app.match(/^\s*shownRoute = /gm)?.length, 1, 'set by render alone');
  assert.match(app, /event\.target\.name === 'method' \? event\.target\.closest\('form\[data-form="grow"\]'\)/);
  assert.match(app, /growForm\(state, grow, Object\.fromEntries\(new FormData\(growFormElement\)\)\)/);
});
