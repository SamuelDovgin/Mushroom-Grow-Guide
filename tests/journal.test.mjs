import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { addDays, addMonths, bucketMix, costPerPound } from '../calc.js';
import { withDefaults, displayDate, grams, growForm, renderCare, saveJournal, usd, windowText } from '../journal.js';
import { growsPage } from '../planner.js';
import { plannedBatches, rangeOf, recipeFor } from '../planner-model.js';
import { applyGrowAction, applyPrepTick } from '../planner-moves.js';
import { backupJson, backupStamp, parseBackup } from '../backup.js';
import { bucketPlanPage } from '../bucket-plan.js';
import { bankLogPage, saveBank } from '../bank-log.js';
import { trialsPage } from '../trials.js';
import { costCalculator } from '../tools.js';
import { act, add, drawer, plain, put, S, tile, today, view } from './board.mjs';

// The Edit form's fields as it posts them for a batch, with any changed.
const editValues = (grow, changes = {}) => ({
  name: grow.name, species: grow.species, method: grow.method, stage: grow.stage, started: grow.started, packed: grow.packed ?? '', pins: grow.pins ?? '',
  expected: '', culture: '', jarA: '', jarB: '', passage: '', loss: '', cost: '', dry: '', notes: '', ...changes
});
const save = (state, grow, changes) => saveJournal(state, { form: 'grow', id: grow.id, values: editValues(grow, changes) });
const weigh = (state, grow, values) => saveJournal(state, { form: 'weigh', id: grow.id, values });
// The route's rows still waiting on the board, by key; the second culture's carry its code.
const plannedKeys = state => plannedBatches(state, today).map(plan => plan.key);
const lionRow = step => `${step}-${R.second.code}`;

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

/* ---------- Records from before the planner ---------- */
test('records saved before the planner still render, with nothing lost', () => {
  // The same two records scripts/check.mjs renders.
  const grows = [
    { id: 'g1', name: 'Bucket 1', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Fruiting', started: '2026-11-05', packed: '2026-11-26', pins: '2026-11-28', expected: '', culture: 'PO1 · P2 · W01', passage: 5, loss: '', cost: 25, dry: 4536, notes: '', vendor: '', harvests: [{ id: 'h1', date: '2026-11-30', weight: 450 }] },
    { id: 'g2', name: 'Bucket 2', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Lost', started: '2026-11-20', packed: '', pins: '', expected: '', culture: '', passage: 3, loss: 'Green mold', cost: null, dry: null, notes: '', vendor: '', harvests: [] }
  ];
  const state = withDefaults({ version: 1, grows: structuredClone(grows) });
  const page = growsPage(state), open = drawer(state, state.grows[0]).body, lost = drawer(state, state.grows[1]).body;
  for (const html of [page, open, lost]) for (const bad of ['undefined', 'NaN', '[object Object]', 'Invalid Date']) assert.ok(!html.includes(bad), bad);
  assert.ok(plain(open).includes(`flush 1 · ${grams(450)}`), 'its pick');
  assert.ok(open.includes('<p>From PO1 · P2 · W01.</p>'), 'the lineage typed by hand');
  assert.ok(plain(open).includes(`biological efficiency on ${grams(4536)} of dry pellets`));
  assert.ok(view(page, 'history').includes('id="batch-g2"') && !view(page, 'board').includes('id="batch-g2"'));
  assert.ok(plain(lost).includes('Lost to: green mold'));
  assert.deepEqual(state.grows, grows, 'rendering changes nothing');
});

test('a bucket saved at its grain jars before they had batches of their own still reads “Grain jars”, and takes its spawn as before', () => {
  const o1 = { id: 'o1', name: S.buckets[0], species: R.parent.name, method: 'Oyster bucket', stage: 'Grain bag', started: today, packed: '', pins: '', expected: '', culture: '', jarA: '', jarB: '', passage: 5, loss: '', cost: null, dry: null, notes: '', vendor: '', harvests: [] };
  const state = withDefaults({ version: 1, grows: [o1] });
  const page = growsPage(state), form = growForm(state, o1);
  assert.match(plain(tile(page, 'o1')), /^Grain jars .*injected/);
  assert.ok(renderCare(state).includes('<p>Grain jars · '));
  assert.ok(bucketPlanPage(state).includes('<td data-label="Now"><div>Grain jars</div></td>'));
  // The Stage select shows "Grain jars" for the stored 'Grain bag' and posts 'Grain bag' back; the Method select too.
  const posted = form.match(/<select name="stage">[\s\S]*?<option value="([^"]+)" selected>Grain jars<\/option>/)?.[1];
  assert.equal(posted, 'Grain bag');
  assert.ok(form.includes('<option value="Grain bag">Grain jars</option>'), 'the method reads Grain jars');
  assert.equal(save(state, o1, { stage: posted, notes: 'Jars shaken', passage: '5' }), 'Batch updated.');
  assert.equal(o1.stage, 'Grain bag');
  // Mixing it asks for no grain: it was its own, and it keeps its P number.
  assert.equal(act(state, o1, 'packed'), `${o1.name}: spawn mixed in today. It’s colonizing now.`);
  assert.deepEqual([o1.stage, o1.packed, o1.passage, 'source' in o1], ['Colonizing', today, 5, false]);
  assert.equal(act(state, o1, 'undo'), `Undid spawn mixed in on ${o1.name}. It’s back to grain jars.`);
  assert.deepEqual([o1.stage, o1.packed], ['Grain bag', '']);
});

test('grain saved before the board reads as grain jars, is used up once ready, and its cost stays out of cost per pound', () => {
  const old = { id: 'old-grain', name: 'Grain bag 1', species: R.parent.name, method: 'Grain bag', stage: 'Grain bag', started: addDays(today, -10), packed: '', pins: '', expected: '', culture: 'PO1 · P4 · Jar B', jarA: '', jarB: '', passage: 5, loss: '', cost: 6, dry: 2100, notes: '', vendor: '', harvests: [] };
  const bucket = { id: 'b1', name: 'Bucket 1', species: R.parent.name, method: 'Oyster bucket', stage: 'Fruiting', started: addDays(today, -60), packed: addDays(today, -40), pins: addDays(today, -15), expected: '', culture: '', passage: 5, loss: '', cost: 25, dry: 1000, notes: '', vendor: '', harvests: [{ id: 'h1', date: addDays(today, -5), weight: 450 }] };
  const state = withDefaults({ version: 1, grows: [old, bucket] });
  const page = growsPage(state);
  assert.match(plain(tile(page, old.id)), /^Grain jars .*Day 10 inoculated/);
  assert.ok(drawer(state, old).body.includes('<p>From PO1 · P4 · Jar B.</p>'));
  assert.ok(page.includes(`<dt>Cost per pound</dt><dd>${usd(costPerPound(25, 450))}</dd>`));
  assert.ok(costCalculator(state).includes('<dt>Batches with a cost</dt><dd>1 of 1</dd>'));
  assert.equal(act(state, old, 'ready'), 'Grain bag 1: fully white today. It’s ready to mix in.');
  assert.equal(act(state, old, 'finish'), 'Grain bag 1: used up today. It’s in History.');
  assert.match(plain(tile(growsPage(state), old.id)), /^Used up /);
});

/* ---------- The record's own forms ---------- */
test('the weigh-out saves what you weighed, and the recipe after the pellets follows them', () => {
  const state = withDefaults(), l1 = put(state, 'block', { strain: R.second.name });
  const values = { dry: '800', waterG: '1200', spawnG: '', packedG: '' };
  assert.equal(weigh(state, l1, values), 'Weights saved.');
  assert.deepEqual([l1.dry, l1.waterG, l1.spawnG, l1.packedG], [800, 1200, null, null]);
  const body = drawer(state, l1).body, scaled = bucketMix({ pelletsG: 800, waterRatio: S.waterG / S.pelletsG, spawnPercent: S.lion.spawnPercent });
  for (const words of [`Dry pellets plan ${grams(S.pelletsG)}`, `Water plan ${grams(scaled.waterG)}`, `Spawn plan ${grams(scaled.spawnG)}`, `Packed plan ${grams(scaled.totalG)}`, `${grams(scaled.spawnG)} of fully white grain`]) assert.ok(plain(body).includes(words), words);
  assert.match(body, /name="dry"[^>]* value="800"/);
  assert.match(body, /name="spawnG"[^>]* value=""/);
  assert.match(weigh(state, l1, { ...values, dry: '-1' }), /can’t be negative/);
  assert.equal(l1.dry, 800);
  weigh(state, l1, { dry: '', waterG: '', spawnG: '', packedG: '' });
  assert.deepEqual([l1.dry, l1.waterG], [null, null]);
  // Grain has the one box, for its dry rye.
  const grain = put(state, 'grain', { strain: R.second.name });
  assert.equal(weigh(state, grain, { dry: '220' }), 'Weights saved.');
  assert.match(drawer(state, grain).body, /name="dry"[^>]* value="220"/);
});

test('an edit that changes the stage, packed date or pins date drops the undo, and any other edit keeps it', () => {
  for (const change of [{ stage: 'Pinning' }, { packed: addDays(today, -1) }, { pins: today }]) {
    const state = withDefaults(), o1 = put(state, 'block');
    act(state, o1, 'packed');
    save(state, o1, { started: addDays(today, -20), notes: 'Lid taped', dry: '1000' });
    assert.equal(o1.undo?.action, 'packed', 'an edit to other fields keeps it');
    assert.match(drawer(state, o1).body, /data-grow-undo=/);
    assert.equal(save(state, o1, change), 'Batch updated.');
    assert.equal('undo' in o1, false, Object.keys(change)[0]);
    assert.doesNotMatch(drawer(state, o1).body, /data-grow-undo=/);
  }
});

test('the Edit form offers what a batch was made from, saves the planner’s fields, and drops an undo whose fields it changes', () => {
  const state = withDefaults();
  state.bank.push({ id: 'v1', log: [], lastCheck: '', strain: R.parent.name, code: R.parent.code, type: 'water', count: 20, left: 20, generation: 2, banked: today, location: '', notes: '' });
  const grain = put(state, 'grain', { step: 'prep' }), o1 = put(state, 'block');
  const form = growForm(state, o1);
  assert.match(form, /<select name="source"><option value="" selected>Nothing recorded<\/option>/);
  assert.ok(form.includes(`<option value="${grain.id}">${grain.name} · Prep</option>`));
  assert.ok(form.includes(`<option value="v1">${R.parent.code} vault vials · P2 · banked ${displayDate(today)}</option>`));
  // Which bucket grain is for is on the grain's form, not the bucket's.
  assert.doesNotMatch(form, /name="bucket"/);
  assert.ok(growForm(state, grain).includes(`<label>Grain for bucket <select name="bucket"><option value="">None</option><option selected>${S.buckets[0]}</option>`));
  // A batch made from this one isn't offered, so a chain can't loop.
  grain.source = o1.id;
  assert.doesNotMatch(growForm(state, o1), new RegExp(`<option value="${grain.id}"`));
  assert.match(save(state, o1, { source: grain.id }), /can’t be its source/);
  delete grain.source;
  assert.equal(save(state, grain, { source: 'v1', bucket: 'O2', count: '2', ready: '', prepared: today }), 'Batch updated.');
  assert.deepEqual([grain.source, grain.bucket, grain.count, 'ready' in grain, grain.prepared], ['v1', 'O2', 2, false, today]);
  assert.ok(plain(drawer(state, grain).body).includes(`${R.parent.code} vault vials P2 ${grain.name}`), 'the line it came down');
  // Blank removes a field; a form that doesn't send one leaves it alone.
  save(state, grain, { source: '', bucket: '' });
  assert.deepEqual(['source' in grain, 'bucket' in grain, grain.count], [false, false, 2]);
  for (const count of ['0', '1.5']) assert.equal(save(state, grain, { count }), 'Enter how many as a whole number, 1 or more.');
  // An undo goes stale when an edit changes a field its step changed: here the start date inoculating moved.
  grain.prepared = grain.started = addDays(today, -2);
  act(state, grain, 'inoculated');
  assert.deepEqual(grain.undo.before, { stage: 'Prep', started: addDays(today, -2) });
  save(state, grain, { notes: 'Lid taped', prepared: grain.prepared });
  assert.equal(grain.undo?.action, 'inoculated');
  save(state, grain, { started: addDays(today, -1) });
  assert.equal('undo' in grain, false);
});

test('the Edit form changes jars to bags, a control and the day it was shaken, and refuses a shake before inoculating', () => {
  const state = withDefaults(), grain = put(state, 'grain', { step: 'inoculated' }, { date: addDays(today, -9), control: false });
  const names = html => [...html.matchAll(/name="(\w+)"/g)].map(match => match[1]);
  for (const field of ['vessel', 'control', 'shaken', 'count']) assert.ok(names(growForm(state, grain)).includes(field), field);
  assert.equal(save(state, grain, { vessel: 'bag', control: 'yes', shaken: addDays(today, -10) }), 'Grain can’t be shaken before it was inoculated.');
  assert.deepEqual(['vessel' in grain, 'control' in grain], [false, false], 'nothing saved');
  save(state, grain, { vessel: 'bag', control: 'yes', shaken: addDays(today, -1) });
  assert.deepEqual([grain.vessel, grain.control, grain.shaken], ['bag', true, addDays(today, -1)]);
  assert.match(growForm(state, grain), /<select name="vessel">[\s\S]*?<option value="bag" selected>Bags<\/option>/);
  save(state, grain, { vessel: '', control: '', shaken: '' });
  assert.deepEqual(['vessel', 'control', 'shaken'].filter(field => field in grain), []);
  // Only a bag is saved, since a jar or bucket is what a batch is in when it says nothing.
  save(state, grain, { vessel: 'crate' });
  assert.equal('vessel' in grain, false);
});

test('Edit sets a jar’s or plates’ role on the route, and a blank or unknown role removes it', () => {
  const state = withDefaults(), jar = put(state, 'broth', { role: 'jarA' });
  assert.match(growForm(state, jar), /<label>Role on the route <select name="role"><option value="">None<\/option><option value="jarA" selected>Jar A<\/option><option value="jarB">Jar B<\/option><\/select><\/label>/);
  assert.match(growForm(state, undefined, { method: 'Agar plates' }), /<select name="role"><option value="" selected>None<\/option><option value="clone">Clone plates<\/option><option value="cleanup">Clean-up plates<\/option><option value="restart">Restart plate<\/option><\/select>/);
  assert.doesNotMatch(growForm(state), /name="role"/, 'a bucket has no role');
  assert.equal(save(state, jar, { role: 'jarB', prepared: jar.prepared }), 'Batch updated.');
  assert.equal(jar.role, 'jarB');
  assert.ok(plannedKeys(state).includes('jarA') && !plannedKeys(state).includes('jarB'), 'with no Jar A open, its row is back');
  // A role of another kind's, blank or unknown, is removed.
  for (const role of ['', 'jarC', 'cleanup']) {
    save(state, jar, { role: 'jarB', prepared: jar.prepared });
    save(state, jar, { role, prepared: jar.prepared });
    assert.equal('role' in jar, false, `role “${role}”`);
  }
  // Moved to a method whose form shows no role, a jar loses the one it had.
  save(state, jar, { role: 'jarB', prepared: jar.prepared });
  save(state, jar, { method: 'Oyster bucket', stage: 'Colonizing', prepared: jar.prepared });
  assert.deepEqual([jar.method, 'role' in jar], ['Oyster bucket', false]);
  // A jar added by hand with a role takes that place on the route.
  const values = { ...editValues({ name: 'Jar A round 2', species: R.parent.name, method: 'Liquid culture jar', stage: 'Prep', started: today }), role: 'jarA', prepared: today };
  assert.equal(saveJournal(state, { form: 'grow', values }), 'Batch added.');
  assert.ok(!plannedKeys(state).includes('jarA'));
});

test('the Edit and Add forms show each kind its own fields and stages, and a field a form doesn’t show keeps what was saved', () => {
  const state = withDefaults();
  const labels = form => [...form.matchAll(/<label>([^<]*?)\s*<(?:input|select|textarea)/g)].map(match => match[1]);
  const stagesIn = form => [...(form.match(/<select name="stage">[\s\S]*?<\/select>/)?.[0] ?? '').matchAll(/>([^<]+)<\/option>/g)].map(match => match[1]);
  const everyone = ['Batch name', 'Strain', 'Method', 'Stage', 'Made from', 'Total batch cost ($)', 'If lost, the cause', 'Notes'];
  const has = (form, list) => list.every(label => labels(form).some(found => found.startsWith(label)));
  const kit = put(state, 'kit'), grain = put(state, 'grain'), o1 = put(state, 'block'), jar = put(state, 'broth');
  const kitForm = growForm(state, kit), grainForm = growForm(state, grain), bucketForm = growForm(state, o1), jarForm = growForm(state, jar);
  for (const form of [kitForm, grainForm, bucketForm, jarForm]) assert.ok(has(form, [...everyone, 'Started', 'P number']), labels(form).join(' | '));
  // Each kind's own fields.
  assert.ok(has(bucketForm, ['In', 'Pellets heated', 'Bucket packed', 'First pins', 'Dry pellets (g)', 'Planned next harvest']));
  assert.ok(has(kitForm, ['First pins', 'Planned next harvest']));
  assert.ok(has(grainForm, ['In', 'Prep began', 'Shaken', 'Fully white', 'Grain for bucket', 'How many, without the control', 'Control, never inoculated', 'Dry rye (g)']));
  assert.ok(has(jarForm, ['Role on the route', 'Broth made', 'Marked ready']));
  // And not another kind's.
  assert.ok(!labels(kitForm).some(label => /^In$|packed|Pellets|Dry|bucket|Role|ready|Prep|Shaken/.test(label)), labels(kitForm).join(' | '));
  assert.ok(!labels(grainForm).some(label => /packed|pins|harvest|Role/.test(label)), labels(grainForm).join(' | '));
  assert.ok(!labels(jarForm).some(label => /^In$|packed|pins|harvest|Dry|How many|bucket|Shaken/.test(label)), labels(jarForm).join(' | '));
  assert.ok(!labels(bucketForm).some(label => /Role|ready|How many|Shaken|Culture it came from|Jar A it came/.test(label)), labels(bucketForm).join(' | '));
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

test('a strain you type with any apostrophe, case or spacing is that culture’s and is saved in the route’s spelling, and any other is saved as typed', () => {
  const lionKeys = state => plannedKeys(state).filter(key => key.endsWith(`-${R.second.code}`));
  const added = (species, role) => editValues({ name: `${role} by hand`, species, method: 'Liquid culture jar', stage: 'Colonizing', started: today }, { role, count: '1' });
  // A broth jar added by hand, typed with a straight apostrophe, begins lion's mane: its kit's row goes and its other rows follow.
  const state = withDefaults();
  assert.deepEqual(lionKeys(state), [lionRow('kit')]);
  assert.equal(saveJournal(state, { values: added('  lion\'s  MANE ', 'jarA') }), 'Batch added.');
  const [jar] = state.grows;
  assert.equal(jar.species, R.second.name);
  assert.deepEqual(lionKeys(state), ['jarB', 'clone', 'cleanup', 'vault'].map(lionRow));
  // Any other strain is saved as typed, trimmed, and is neither culture's, so both Jar B rows still wait.
  saveJournal(state, { values: added('  Blue oyster ', 'jarB') });
  assert.equal(state.grows[0].species, 'Blue oyster');
  assert.ok(plannedKeys(state).includes('jarB') && plannedKeys(state).includes(lionRow('jarB')));
  // Edited, the pearl oyster typed any way is saved as the route spells it.
  assert.equal(save(state, jar, { species: 'PEARL-OYSTER', role: 'jarA', count: '1' }), 'Batch updated.');
  assert.equal(jar.species, R.parent.name);
  // With its kit started, a Bank log entry typed "lions mane" is lion's mane's vault: its row goes, and the pearl oyster's
  // still waits.
  const banked = withDefaults();
  put(banked, 'kit', { strain: R.second.name });
  assert.ok(plannedKeys(banked).includes(lionRow('vault')));
  const entry = strain => ({ strain, code: '', type: 'water', generation: '2', count: String(R.bank.vials), banked: today, location: '', notes: '' });
  const [message, id] = saveBank(banked, { values: entry('lions mane') });
  assert.equal(message, 'Added to your culture bank.');
  assert.equal(banked.bank.find(item => item.id === id).strain, R.second.name);
  assert.ok(!plannedKeys(banked).includes(lionRow('vault')) && plannedKeys(banked).includes('vault'));
  // An older entry typed with a straight apostrophe counts as the same strain in the Bank log, and an unknown one is saved as typed.
  banked.bank.push({ ...banked.bank[0], id: 'older', strain: 'Lion\'s mane', log: [] });
  assert.ok(bankLogPage(banked).includes('<div><dt>Strains</dt><dd>1</dd></div>'));
  saveBank(banked, { values: entry('  Blue oyster ') });
  assert.equal(banked.bank[0].strain, 'Blue oyster');
  assert.ok(plannedKeys(banked).includes('vault'));
});

/* ---------- Backup ---------- */
test('the planner’s fields survive an edit and a backup file', () => {
  const state = withDefaults(), o2 = put(state, 'block', { bucket: S.buckets[1] });
  weigh(state, o2, { dry: '1000', waterG: '1500', spawnG: '375', packedG: '2870' });
  saveJournal(state, { form: 'harvest', id: o2.id, values: { date: today, weight: '12', flush: '3', note: 'Side pin' } });
  act(state, o2, 'packed');
  const before = structuredClone(o2);
  assert.equal(save(state, o2, { dry: '1000', notes: 'Edited' }), 'Batch updated.');
  for (const field of ['waterG', 'spawnG', 'packedG', 'targets', 'undo', 'harvests']) assert.deepEqual(o2[field], before[field], field);
  assert.equal(o2.notes, 'Edited');
  const [restored] = parseBackup(backupJson(state));
  Object.assign(state, backupStamp(state));
  assert.deepEqual(restored, state);
  assert.deepEqual(restored.grows[0].harvests.map(({ flush, note }) => [flush, note]), [[3, 'Side pin']]);
  assert.equal(restored.version, 1);
});

test('everything the board saves survives a backup file, and the restored board reads the same', () => {
  const state = withDefaults();
  put(state, 'kit');
  const clone = put(state, 'dishes', {}, { count: '3' });
  applyGrowAction(state, { id: clone.id, action: 'ready' });
  const cleanup = put(state, 'dishes');
  add(state, 'vault');
  const jarA = put(state, 'broth', { role: 'jarA' });
  act(state, jarA, 'inoculated');
  const grain = put(state, 'grain', { vessel: 'bag', bucket: S.buckets[0], step: 'prep' });
  applyPrepTick(state, { id: grain.id, step: 'soak', checked: true });
  act(state, grain, 'inoculated');
  act(state, grain, 'shaken');
  act(state, grain, 'ready');
  const o1 = put(state, 'block', { bucket: S.buckets[0] });
  act(state, o1, 'packed');
  const plate = put(state, 'dishes', { role: 'restart' });
  assert.deepEqual([state.bank[0].source, jarA.role, jarA.source, jarA.prepared, grain.bucket, grain.vessel, grain.control, grain.shaken, grain.prep, grain.ready, o1.undo.also[0].id, plate.undo.tube, state.bank[0].used.length],
    [cleanup.id, 'jarA', cleanup.id, today, S.buckets[0], 'bag', true, today, ['soak'], today, grain.id, { id: state.bank[0].id, n: 1 }, 1]);
  const [restored] = parseBackup(backupJson(state));
  Object.assign(state, backupStamp(state));
  assert.deepEqual(restored, state);
  assert.equal(growsPage(restored), growsPage(state));
  for (const grow of state.grows) assert.equal(drawer(restored, restored.grows.find(item => item.id === grow.id)).body, drawer(state, grow).body, grow.name);
});

/* ---------- Today's care list ---------- */
// A batch's jobs in Today's care list: [its tick's id, its words, whether it is ticked].
const jobs = (state, grow) => [...(renderCare(state).split(`<a href="#grows/${grow.id}">`)[1]?.split('</article>')[0] ?? '').matchAll(/data-task="([^"]+)" (checked)?> ([^<]*)<\/label>/g)]
  .map(([, id, checked, words]) => [id, words, Boolean(checked)]);

test('the care list points to the planner when it is empty, and leaves off what has no daily job and nothing expected', () => {
  assert.ok(renderCare(withDefaults()).includes('Add your kit, dishes, jars or bucket to the <a href="#grows">grow planner</a> to see their daily care here.'));
  const state = withDefaults(), grain = put(state, 'grain', { step: 'prep' });
  put(state, 'block', { bucket: S.buckets[1] });
  assert.ok(renderCare(state).includes('Nothing in the <a href="#grows">grow planner</a> has a daily job or anything expected today.'));
  act(state, grain, 'inoculated');
  const care = renderCare(state);
  assert.ok(care.includes(`<a href="#grows/${grain.id}">${grain.name}</a>`));
  assert.ok(care.includes(`Check the jars at ${R.grain.colonizeF} °F`));
  assert.doesNotMatch(care, /O2<\/a>/);
});

test('what runs late says so in the care list, with the kit’s own care', () => {
  const grow = { id: 'k', name: 'Kit', species: R.parent.name, method: 'Ready-to-fruit kit', stage: 'Pinning', started: addDays(today, -(R.kit.pinDays[1] + 1)), pins: '', harvests: [] };
  const care = renderCare(withDefaults({ version: 1, grows: [grow] }));
  assert.ok(care.includes(`Mist under the flaps twice a day, ${R.kit.sprays} sprays each time`));
  assert.match(care, /pins expected by/);
});

test('grain is asked for its shake until it has had it, and bags are called bags', () => {
  const state = withDefaults(), jars = put(state, 'grain', { step: 'inoculated' });
  assert.deepEqual(jobs(state, jars).map(([id]) => id), [`${jars.id}-Colonizing-0`, `${jars.id}-Colonizing-1`]);
  assert.match(jobs(state, jars)[1][1], /shake/i);
  act(state, jars, 'shaken');
  assert.deepEqual(jobs(state, jars).map(([id]) => id), [`${jars.id}-Colonizing-0`], 'the look keeps its place, so a tick stays on it');
  const bags = put(state, 'grain', { step: 'inoculated', vessel: 'bag', bucket: S.buckets[1] });
  assert.ok(jobs(state, bags).every(([, words]) => !/\bjars?\b/.test(words)), JSON.stringify(jobs(state, bags)));
  // A grow bag has no holes to look at: you cut it once it is white.
  const bag = put(state, 'block', { vessel: 'bag', step: 'packed' });
  assert.match(jobs(state, bag).map(([, words]) => words).join(' '), /cut three or four X’s/);
  bag.stage = 'Pinning';
  assert.doesNotMatch(jobs(state, bag).map(([, words]) => words).join(' '), /bucket|holes/);
});

test('growing broth and plates get their daily look, in the guide’s words, and a ready jar is listed only once its replacement is due', () => {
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

test('a lion’s mane jar or restart plate names its own jar and vault in the care list, and the pearl oyster’s read as they always have', () => {
  const code = R.second.code, [low] = rangeOf(R.working.jarAMonths), [lowB] = rangeOf(R.working.jarBMonths);
  const jar = (id, name, species, role, started) => ({ id, name, species, method: 'Liquid culture jar', role, count: 1, stage: 'Ready', started, prepared: addDays(started, -3), ready: addDays(started, 9), passage: 3, harvests: [] });
  const windowOf = (started, months) => windowText(...rangeOf(months).map(n => addMonths(started, n)));
  const [startedA, startedB] = [addMonths(today, -low), addMonths(today, -lowB)];
  // Each one's replacement or revival is due today. Jar B was saved before strains matched loosely, with a straight apostrophe.
  const state = withDefaults({ version: 1, grows: [
    jar('la', `${code} Jar A`, R.second.name, 'jarA', startedA), jar('lb', `${code} Jar B`, 'lion\'s mane', 'jarB', startedB),
    { id: 'lr', name: `${code} restart plate`, species: R.second.name, method: 'Agar plates', role: 'restart', count: 1, stage: 'Colonizing', started: addDays(today, -R.bank.reviveWeeks * 7), passage: 3, harvests: [] },
    jar('pa', 'Jar A', R.parent.name, 'jarA', startedA)
  ] });
  const care = renderCare(state);
  for (const line of [`Ready · restart from the ${code} vault expected ${windowOf(startedA, R.working.jarAMonths)}`, `Ready · new ${code} Jar B expected ${windowOf(startedB, R.working.jarBMonths)}`,
    `Growing · grown clean for ${code} Jar A by ${displayDate(today)}`, `Ready · restart from the vault expected ${windowOf(startedA, R.working.jarAMonths)}`]) assert.ok(care.includes(`<p>${line}</p>`), line);
});

test('the lion’s mane kit’s care follows its pins and picks, asks for the clone from its first pins until clone plates of its strain exist, and keeps each tick on its job', () => {
  const follow = 'Fruit it as its instructions say', cool = `Keep it cool and humid: ${R.second.fruitF} °F and ${R.second.humidity} humidity`;
  const weighIt = 'Weigh every pick', clone = 'Clone a young, firm head before its spines lengthen';
  const kitOf = (id, species, code) => ({ id, name: `${species} kit`, species, method: 'Ready-to-fruit kit', stage: 'Pinning', started: addDays(today, -10), pins: '', culture: `${code} · P0 · kit`, passage: 0, harvests: [] });
  const plates = (id, species, stage) => ({ id, name: id, species, method: 'Agar plates', role: 'clone', count: R.clone.plates, stage, started: addDays(today, -2), passage: 1, harvests: [] });
  const state = withDefaults({ version: 1, grows: [kitOf('lk', R.second.name, R.second.code)] });
  const [kit] = state.grows;
  // Waiting for pins: its instructions, kept cool and humid.
  assert.deepEqual(jobs(state, kit), [['lk-Pinning-0', follow, false], ['lk-Pinning-1', cool, false]]);
  // Pins seen later the same day: the instructions go, a tick made earlier stays on its job, and the clone comes.
  state.tasks[today] = { 'lk-Pinning-1': true };
  kit.pins = today;
  assert.deepEqual(jobs(state, kit), [['lk-Pinning-1', cool, true], ['lk-Pinning-clone', clone, false]]);
  // Fruiting, pins recorded or not: kept cool and humid and every pick weighed, with the clone. Resting: as before, with the clone.
  for (const pins of [today, '']) {
    Object.assign(kit, { stage: 'Fruiting', pins });
    assert.deepEqual(jobs(state, kit), [['lk-Fruiting-0', cool, false], ['lk-Fruiting-1', weighIt, false], ['lk-Fruiting-clone', clone, false]], pins || 'no pins');
  }
  kit.stage = 'Resting';
  assert.deepEqual(jobs(state, kit), [['lk-Resting-0', follow, false], ['lk-Resting-clone', clone, false]]);
  // Pearl oyster's clone plates, or plates saved with no strain, leave it asking.
  kit.stage = 'Fruiting';
  state.tasks[today] = { 'lk-Fruiting-1': true };
  state.grows.push(plates('pc', R.parent.name, 'Colonizing'), plates('old', undefined, 'Finished'));
  assert.deepEqual(jobs(state, kit), [['lk-Fruiting-0', cool, false], ['lk-Fruiting-1', weighIt, true], ['lk-Fruiting-clone', clone, false]]);
  // Clone plates of its strain, typed with a straight apostrophe, open or closed, end it, and the jobs keep their ticks.
  for (const stage of ['Colonizing', 'Finished']) {
    state.grows.push(plates('lc', 'lion\'s mane', stage));
    assert.deepEqual(jobs(state, kit), [['lk-Fruiting-0', cool, false], ['lk-Fruiting-1', weighIt, true]], stage);
    state.grows.pop();
  }
  // The pearl oyster kit's jobs and ids are as they were, pins or not, and it never asks for the clone.
  const oyster = withDefaults({ version: 1, grows: [kitOf('pk', R.parent.name, R.parent.code)] });
  const [pk] = oyster.grows;
  const mist = `Mist under the flaps twice a day, ${R.kit.sprays} sprays each time`;
  const words = {
    Pinning: [mist, 'Keep the kit in its box, in indirect light and out of direct sun'],
    Fruiting: [mist, `Twist clusters off at the base when the caps are ${R.kit.capIn} inches across, then weigh them`],
    Resting: ['For a bonus crop, repeat the set-up on the other side of the bag: cut, scratch, soak, mist', 'Watch where you scratched for new pins']
  };
  for (const pins of ['', today]) {
    for (const [stage, list] of Object.entries(words)) {
      Object.assign(pk, { stage, pins });
      assert.deepEqual(jobs(oyster, pk), list.map((text, index) => [`pk-${stage}-${index}`, text, false]), `${stage} ${pins || 'no pins'}`);
    }
  }
});

/* ---------- Where else batches show ---------- */
test('a trial offers only batches that fruit, and keeps a batch already chosen', () => {
  const grow = (id, method) => ({ id, name: id, species: R.parent.name, method, stage: 'Colonizing', started: today, harvests: [] });
  const state = withDefaults({ version: 1, grows: [grow('bucket', 'Oyster bucket'), grow('grain', 'Grain bag'), grow('jar', 'Liquid culture jar'), grow('plates', 'Agar plates'), grow('kit', 'Ready-to-fruit kit')] });
  state.trials.push({ id: 't1', template: 'lcage', started: today, a: 'grain', b: '', result: '', finished: '' });
  const page = trialsPage(state);
  const options = arm => [...(page.match(new RegExp(`<select data-trial-arm="t1:${arm}"[\\s\\S]*?</select>`))?.[0] ?? '').matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(options('a'), ['bucket', 'grain', 'kit']);
  assert.deepEqual(options('b'), ['bucket', 'kit']);
});

test('the handbook’s bucket table follows the round running now', () => {
  const state = withDefaults(), [o1Id] = S.buckets;
  const row = () => plain(bucketPlanPage(state).match(new RegExp(`<tr><th scope="row"><code>${o1Id}</code></th>[\\s\\S]*?</tr>`))?.[0] ?? '');
  const first = put(state, 'block');
  act(state, first, 'finish');
  assert.match(row(), /Finished/);
  put(state, 'block', { bucket: o1Id });
  assert.match(row(), /Prep/);
});

test('the links the planner adds land: a vial that won’t revive, proving the vault, the bench cards and the Vault lane', async () => {
  const { renderPage } = await import('../pages.js');
  assert.ok(renderPage('fix', withDefaults()).includes('id="fix-vault-norevive"'));
  assert.ok(renderPage('plan', withDefaults()).includes('id="plan-prove"'));
  const cards = renderPage('cards', withDefaults());
  for (const card of ['pack', 'grain', 'pot', 'bank']) assert.ok(cards.includes(`id="card-${card}"`) || cards.includes(`id="cards-${card}"`), card);
  assert.ok(bankLogPage(withDefaults()).includes('<a href="#grows/lane-vault">Vault lane of the grow planner</a>'));
  assert.ok(growsPage(withDefaults()).includes('id="batch-lane-vault"'));
});
