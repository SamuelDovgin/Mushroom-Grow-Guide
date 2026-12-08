import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { addDays, bucketMix } from '../calc.js';
import { withDefaults, displayDate, grams, localDate, renderCare, saveJournal, windowText } from '../journal.js';
import { growsPage, applyGrowAction } from '../planner.js';
import { applyPlanAction } from '../today.js';
import { backupJson, parseBackup } from '../records.js';
import { bucketPlanPage } from '../bucket-plan.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const record = (page, id) => page.match(new RegExp(`<article class="record[^"]*" id="batch-${id}">[\\s\\S]*?</article>`))?.[0] ?? '';
const S = R.bucketPlan;
const today = localDate();
const start = (state, key) => {
  const [, id] = applyGrowAction(state, { id: key, action: 'start' });
  return state.grows.find(grow => grow.id === id);
};
const act = (state, grow, action) => applyGrowAction(state, { id: grow.id, action })[0];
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

test('with nothing saved, My grows lists the kit and the four buckets, not started', () => {
  const page = growsPage(withDefaults());
  const plans = [...page.matchAll(/<article class="record planner-card is-planned" id="batch-plan-([^"]+)">/g)].map(match => match[1]);
  assert.deepEqual(plans, ['kit', ...S.buckets]);
  assert.doesNotMatch(page, /<article class="record planner-card" id="batch-/);
  assert.match(page, /<dt>Active batches<\/dt><dd>0<\/dd>/);
  // Each start button names its batch, and a plan's recipe shows targets only.
  for (const id of S.buckets) assert.ok(page.includes(`aria-label="Grain injected today, ${id}"`), id);
  const plan = record(page, `plan-${S.buckets[0]}`);
  assert.ok(plan.includes(grams(bucketMix({ spawnPercent: S.oyster.spawnPercent }).spawnG)));
  assert.doesNotMatch(plan, /data-form="weigh"|<th scope="col">Recorded/);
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

test('a bucket moves on one tap at a time, and the day’s last move can be undone', () => {
  const state = withDefaults();
  const o1 = start(state, S.buckets[0]);
  assert.deepEqual([o1.name, o1.method, o1.stage, o1.started, o1.packed, o1.targets.kind], [S.buckets[0], 'Oyster bucket', 'Grain bag', today, '', 'oyster']);
  assert.match(record(growsPage(state), o1.id), /aria-label="Bucket packed today, O1"/);

  act(state, o1, 'packed');
  assert.deepEqual([o1.stage, o1.packed], ['Colonizing', today]);
  assert.match(record(growsPage(state), o1.id), />Undo: packed today</);
  assert.equal(act(state, o1, 'undo'), `Undid “packed today” on ${o1.name}. It’s back to grain jars.`);
  assert.deepEqual([o1.stage, o1.packed, 'undo' in o1], ['Grain bag', '', false]);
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
  const page = growsPage(state);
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

test('a stage reads as you’d say it on every screen, and the Edit form still saves its stored name', () => {
  const state = withDefaults();
  const o1 = start(state, S.buckets[0]);
  const card = record(growsPage(state), o1.id);
  assert.ok(card.includes('<p class="planner-status"><strong>Grain jars</strong> · injected today'));
  assert.ok(renderCare(state).includes('<p>Grain jars · '));
  assert.ok(bucketPlanPage(state).includes('<td data-label="Now"><div>Grain jars</div></td>'));
  // The Stage select shows "Grain jars" for the stored 'Grain bag' and posts 'Grain bag' back.
  const posted = card.match(/<select name="stage">[\s\S]*?<option value="([^"]+)" selected>Grain jars<\/option>/)?.[1];
  assert.equal(posted, 'Grain bag');
  assert.ok(card.includes('<option>Colonizing</option>'));
  assert.equal(saveJournal(state, { form: 'grow', id: o1.id, values: editValues(o1, { stage: posted, notes: 'Jars shaken' }) }), 'Batch updated.');
  assert.equal(o1.stage, 'Grain bag');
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

test('the harvest log starts open once there are pins, and the weigh-out folds away below once the bucket has pins', () => {
  const state = withDefaults();
  const kit = start(state, 'kit');
  const o1 = start(state, S.buckets[0]);
  const harvests = grow => fold(growsPage(state), `harvests-${grow.id}`);
  const weighFold = grow => fold(growsPage(state), `weigh-${grow.id}`);
  // A kit waiting for pins, and a bucket of grain or colonizing, keep the log closed.
  assert.equal(harvests(kit).open, false);
  assert.equal(harvests(o1).open, false);
  act(state, kit, 'pins');
  assert.equal(harvests(kit).open, true);
  // Up to packing the weigh-out sheet sits beside what to expect, with nothing folded.
  for (const move of ['', 'packed']) {
    if (move) act(state, o1, move);
    assert.equal(weighFold(o1), undefined, o1.stage);
    assert.ok(record(growsPage(state), o1.id).includes('<div class="planner-sheets"><form class="planner-sheet" data-form="weigh"'), o1.stage);
    assert.equal(harvests(o1).open, false, o1.stage);
  }
  // From pins on it folds below the expect table, closed, saying what was weighed.
  act(state, o1, 'pins');
  assert.equal(harvests(o1).open, true);
  let card = record(growsPage(state), o1.id);
  assert.deepEqual(weighFold(o1), { open: false, id: `weigh-${o1.id}` });
  assert.ok(card.indexOf('planner-expect') < card.indexOf(`id="weigh-${o1.id}"`));
  assert.doesNotMatch(card.slice(0, card.indexOf(`id="weigh-${o1.id}"`)), /data-form="weigh"/);
  assert.ok(card.includes(`<summary>Weigh-out<span class="visually-hidden"> for ${o1.name}</span>: nothing weighed</summary><form class="planner-sheet" data-form="weigh"`));
  saveJournal(state, { form: 'weigh', id: o1.id, values: { dry: '1004', waterG: '1498', spawnG: '381', packedG: '2883' } });
  card = record(growsPage(state), o1.id);
  assert.ok(card.includes(`: ${grams(1004)} pellets, ${grams(1498)} water, ${grams(381)} spawn, ${grams(2883)} packed</summary>`));
  // A pinning bucket with no pins date (set in the Edit form) keeps the log closed; a finished one keeps the fold.
  saveJournal(state, { form: 'grow', id: o1.id, values: editValues(o1, { pins: '' }) });
  assert.equal(harvests(o1).open, false);
  act(state, o1, 'finish');
  assert.deepEqual(weighFold(o1), { open: false, id: `weigh-${o1.id}` });
  assert.equal(harvests(o1).open, false);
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
  assert.deepEqual([second.name, second.stage, second.method], [`${o1Id} round 2`, 'Grain bag', 'Oyster bucket']);
  assert.ok(!plans().some(([key]) => key === o1Id));
  const row = bucketPlanPage(state).match(new RegExp(`<tr><th scope="row"><code>${o1Id}</code></th>[\\s\\S]*?</tr>`))?.[0] ?? '';
  assert.ok(row.includes('<td data-label="Now"><div>Grain jars</div></td>'), row);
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
