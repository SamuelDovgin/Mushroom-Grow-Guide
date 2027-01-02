import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R, potWater } from '../route.js';
import { withDefaults, localDate } from '../journal.js';
import { backupJson, parseBackup } from '../backup.js';
import { addDefaults, addToBoard, applyGrowAction } from '../planner-moves.js';
import { countdown, grainPrepActive, grainPrepCheck, grainPrepDue, grainPrepHydration, grainPrepNext, localMoment, newGrainPrep, advanceGrainPrep } from '../grain-prep.js';
import { stageLabel, journeyOf, milestones } from '../planner-model.js';
import { addSheet } from '../planner-add.js';
import { batchSheet } from '../planner-drawer.js';
import { eventsOf, growsPage } from '../planner.js';
import { suggestPlateLabels, nextLabel } from '../planner-labels.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;
const minute = 60000, hour = 60 * minute;
const now = Math.floor(Date.now() / minute) * minute;
const ago = hours => localMoment(now - hours * hour);
const today = localDate();

test('the Add grain sheet starts on a measured soak with the exact bucket presets', () => {
  const state = withDefaults();
  for (const [bucket, dry, water, count] of [['O1', 250, 1000, 1], ['L1', 300, 1200, 2]]) {
    const v = addDefaults(state, 'grain', { bucket });
    assert.deepEqual([v.step, v.dryG, v.soakWaterMl, v.count, v.soakHours], ['soaking', dry, water, count, 24]);
    const html = addSheet(state, 'grain', { bucket }).body;
    assert.match(html, /name="step" value="soaking" checked/);
    assert.match(html, new RegExp(`name="dryG"[^>]*value="${dry}"`));
    assert.match(html, new RegExp(`name="soakWaterMl"[^>]*value="${water}"`));
    assert.ok(html.includes('Working spawn only'));
  }
});

test('a new soak is timed using elapsed hours, not calendar days, and is not an inoculation', () => {
  const state = withDefaults();
  const v = { ...addDefaults(state, 'grain'), soakAt: ago(2), control: false };
  const result = addToBoard(state, v);
  assert.equal(result.error, undefined);
  const grow = state.grows[0], prep = grow.grainPrep, due = grainPrepDue(prep);
  assert.equal(grow.stage, 'Prep');
  assert.equal(stageLabel(grow), 'Soaking');
  assert.equal(journeyOf(grow).at, 1);
  assert.equal(due - Date.parse(prep.soakedAt), 24 * hour);
  assert.equal(countdown(due, now), '22h left');
  assert.equal(grainPrepNext(grow, due - 1).tone, '');
  assert.equal(grainPrepNext(grow, due).tone, 'due');
  assert.equal(grainPrepHydration(prep).target.toFixed(1), '432.3');
  assert.ok(milestones(grow, today).every(item => !item.from));
  assert.match(growsPage(state), /data-grain-due=/);
  assert.equal(eventsOf(state, today).find(item => item.href === '#grows/' + grow.id).title, 'Drain and weigh the rye');
  const html = batchSheet(state, grow, today).body;
  assert.match(html, /Record drained grain/);
  assert.doesNotMatch(html, /data-action="inoculated"/);
  assert.match(applyGrowAction(state, { id: grow.id, action: 'inoculated' })[0], /confirm cooling first/);
  const [restored] = parseBackup(backupJson(state));
  assert.deepEqual(restored.grows[0].grainPrep, prep);
  assert.equal(grainPrepDue(restored.grows[0].grainPrep), due);
});

test('grain prep records weight, pressure hold, actual cooling and inoculation in order', () => {
  const state = withDefaults();
  const result = addToBoard(state, { ...addDefaults(state, 'grain'), soakAt: ago(30), control: false });
  assert.ok(result.id, result.error);
  const grow = state.grows[0], step = (action, prepValues) => applyGrowAction(state, { id: grow.id, action, prepValues, from: 'none' });
  assert.equal(step('grain-cook', { at: ago(4) })[2], 'at');
  assert.equal(step('grain-drain', { at: ago(5), drainedG: '432.3', preparation: 'soak' })[2], undefined);
  assert.equal(stageLabel(grow), 'Drained & weighed');
  assert.equal(grainPrepHydration(grow.grainPrep).measured.moisture.toFixed(1), '49.1');
  assert.equal(step('grain-cook', { at: ago(4), device: 'electric', cookMinutes: '180', potWaterMl: '600' })[2], undefined);
  assert.equal(stageLabel(grow), 'Pressure cooking');
  assert.equal(grainPrepDue(grow.grainPrep) - Date.parse(grow.grainPrep.cookStartedAt), 180 * minute);
  assert.match(step('grain-cooling', { at: ago(2) })[0], /before the recorded hold/);
  assert.equal(grow.grainPrep.phase, 'cooking');
  assert.equal(step('grain-cooling', { at: ago(1) })[2], undefined);
  assert.equal(stageLabel(grow), 'Cooling');
  assert.equal(step('grain-cooled', { at: ago(0.5) })[2], 'coolConfirmed');
  assert.equal(step('grain-cooled', { at: ago(0.5), coolConfirmed: true, observation: 'No pooled water' })[2], undefined);
  assert.equal(stageLabel(grow), 'Ready to inoculate');
  assert.match(batchSheet(state, grow, today).body, /data-action="inoculated"/);
  assert.equal(step('inoculated', { at: ago(0.7) })[2], 'at');
  assert.equal(step('inoculated', { at: ago(0.2) })[2], undefined);
  assert.equal(grow.stage, 'Colonizing');
  assert.equal(grainPrepActive(grow), false);
  assert.equal(grow.started, localMoment(now - 0.2 * hour).slice(0, 10));
  assert.equal(journeyOf(grow).at, 6);
  assert.match(batchSheet(state, grow, today).body, /Grain preparation log/);
  assert.match(batchSheet(state, grow, today).body, /No pooled water/);
  applyGrowAction(state, { id: grow.id, action: 'undo' });
  assert.equal(stageLabel(grow), 'Ready to inoculate');
  assert.equal(grow.grainPrep.inoculatedAt, undefined);
});

test('a drained batch says whether it is hydrated enough to cook, and what to do when it is not', () => {
  const G = R.grainJar, own = G.soakResult, range = `${G.moistureMin}–${G.moistureMax}%`;
  // A jar or jars soaked for 25.7 hours and weighed an hour ago, as saved by the Add form and the drain form.
  const drained = (drainedG, count = 1) => {
    const state = withDefaults();
    const added = addToBoard(state, { ...addDefaults(state, 'grain', { bucket: 'O1' }), dryG: own.dryG, soakWaterMl: own.waterMl, count, soakAt: ago(26.7), control: false });
    assert.ok(added.id, added.error);
    const grow = state.grows[0];
    assert.equal(applyGrowAction(state, { id: grow.id, action: 'grain-drain', prepValues: { at: ago(1), drainedG: String(drainedG), preparation: 'soak' } })[2], undefined);
    return { state, grow, html: batchSheet(state, grow, today).body };
  };

  // The batch that raised the question: below the target, and ready all the same.
  const jar = drained(own.drainedG);
  assert.equal(grainPrepCheck(jar.grow.grainPrep), 'enough');
  assert.ok(jar.html.includes('<strong>Hydrated enough to cook</strong>'));
  assert.ok(jar.html.includes(`47.4% moisture is inside the ${range} used for spawn grain. It needs no more water.`));
  assert.ok(jar.html.includes('Optional: 14.3 mL of water would bring it up to the target.'));
  assert.ok(jar.html.includes('href="#calculators/grain-range"'));
  assert.ok(jar.html.indexOf('Hydrated enough to cook') < jar.html.indexOf('data-action="grain-cook"'), 'it comes before the form it clears');
  const box = jar.html.match(/<label class="gp-field"><span>Inner-pot water[\s\S]*?<\/label>/)[0];
  assert.ok(box.includes(`<small>Instant Pot 8-quart: ${R.pot.big.waterMl}<br>Instant Pot 6-quart: ${R.pot.waterMl}</small>`), 'the box that asks for the water says how much');
  const top = ({ state }) => growsPage(state).match(/<section class="gp-today"[\s\S]*?<\/section>/)[0];
  assert.ok(top(jar).includes(`The plan uses the canner. If it goes in the Instant Pot, put water under the rack: ${potWater}.`), 'and so does the row at the top of the planner');
  assert.equal(grainPrepNext(jar.grow).todo, 'Record the pressure-cooking run');
  // Once the cook is recorded it is part of the record, and no longer tells you to go on to it.
  assert.equal(applyGrowAction(jar.state, { id: jar.grow.id, action: 'grain-cook', prepValues: { at: ago(0.5), device: 'canner', cookMinutes: String(G.cannerMinutes), potWaterMl: '3000' } })[2], undefined);
  const cooking = batchSheet(jar.state, jar.grow, today).body;
  assert.ok(cooking.includes(`47.4% moisture is inside the ${range} used for spawn grain.`));
  assert.doesNotMatch(cooking, /gp-grain-check/);

  // Too dry and too wet say what to do, and the next line doesn't send them to the cooker.
  const dry = drained(380, 2);
  assert.equal(grainPrepCheck(dry.grow.grainPrep), 'dry');
  assert.match(dry.html, /callout gp-grain-check warn.*Too dry to cook yet/);
  assert.ok(dry.html.includes('Before the lids go on, add 52.3 mL of water in all, 26.1 mL to each.'));
  assert.match(grainPrepNext(dry.grow).todo, /^Add water, then/);
  // The pot's water beside "Add water" could be read as water for the rye, so neither of these rows gives it.
  assert.ok(!top(dry).includes(potWater));
  const wet = drained(500);
  assert.equal(grainPrepCheck(wet.grow.grainPrep), 'wet');
  assert.match(wet.html, /callout gp-grain-check warn.*Too wet to cook yet/);
  assert.doesNotMatch(wet.html, /Optional:/);
  assert.equal(grainPrepNext(wet.grow).todo, 'Drain the rye longer and weigh it again');
  assert.ok(!top(wet).includes(potWater));

  // Right on the lower edge counts; grain weighing less than it started at, or not weighed yet, gets no verdict.
  assert.equal(grainPrepCheck(drained(400).grow.grainPrep), 'enough');
  const light = drained(240);
  assert.equal(grainPrepCheck(light.grow.grainPrep), '');
  assert.doesNotMatch(light.html, /gp-grain-check/);
  assert.equal(grainPrepCheck({ ...jar.grow.grainPrep, drainedG: undefined }), '');
});

test('invalid or future measurements are not saved; earlier draining is recordable', () => {
  const v = { soakAt: ago(1), dryG: 225, soakWaterMl: 900, soakHours: 24 };
  assert.equal(newGrainPrep({ ...v, soakAt: localMoment(now + hour) }).field, 'soakAt');
  assert.equal(newGrainPrep({ ...v, dryG: 0 }).field, 'dryG');
  const { prep } = newGrainPrep(v);
  assert.equal(advanceGrainPrep(prep, 'grain-drain', { at: ago(2), drainedG: 300, preparation: 'soak' }).field, 'at');
  const drained = advanceGrainPrep(prep, 'grain-drain', { at: ago(0.5), drainedG: 300, preparation: 'soak' }).prep;
  assert.equal(drained.phase, 'drained');
  assert.ok(grainPrepHydration(drained).measured.balance > 0);
});

test('plate label suggestion follows the source passage, avoids a saved same-day label and keeps time intact', () => {
  const state = withDefaults({ grows: [{ id: 'clone', name: 'Clone plates', species: R.parent.name, role: 'clone', method: 'Agar plates', count: 2, stage: 'Ready', passage: 1, started: today, labels: { 1: 'Existing source' }, harvests: [] }] });
  const values = { ...addDefaults(state, 'dishes', { role: 'cleanup', source: 'clone:2' }), date: '2026-12-31', transferTime: '13:00', count: 2 };
  assert.deepEqual(suggestPlateLabels(state, values), ['PO1 P2 PL1 12/31/26 13:00', 'PO1 P2 PL2 12/31/26 13:00']);
  state.grows.push({ id: 'old', labels: { 1: 'PO1 P2 PL1 12/31/26 12:00' } });
  assert.deepEqual(suggestPlateLabels(state, values), ['PO1 P2 PL2 12/31/26 13:00', 'PO1 P2 PL3 12/31/26 13:00']);
  assert.equal(nextLabel('PO1 P2 PL1 12/31/26 13:00'), 'PO1 P2 PL2 12/31/26 13:00');
  const html = addSheet(state, 'dishes', {}, { ...values, 'own-1': 'Already written' }).body;
  assert.match(html, /placeholder="PO1 P2 PL2 12\/31\/26 13:00" value="Already written"/);
  assert.match(html, /data-plate-suggest/);
});
