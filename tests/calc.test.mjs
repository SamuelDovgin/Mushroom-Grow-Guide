import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, addMonths, daysBetween, planDates, loopDates, runSheet, nextTasks, currentStage,
  bucketMix, staggerPlan, harvestTotals, costPerPound, biologicalEfficiency, passageSeries, bankStatus,
  substrateMix, spawnExpansion, scaleRecipe, grainHydration, grainWeightGain, ryeGain, dryGrainFor, recommendedGrainFor, quartJarsFor
} from '../calc.js';
import { R, schedule, loops } from '../route.js';

test('grain hydration reproduces the weighed rye reference and accounts for starting moisture', () => {
  const gain = grainWeightGain(2100, 3631);
  const reference = grainHydration({ start: 2100, gain, moisture: 12, jars: 1 });
  assert.equal(gain.toFixed(4), '72.9048');
  assert.equal(reference.added.toFixed(1), '1531.0');
  assert.equal(reference.target.toFixed(1), '3631.0');
  assert.equal(reference.moisture.toFixed(1), '49.1');
  assert.equal(reference.measured, null);

  const sample = grainHydration({ start: 250, gain, moisture: 12, jars: 2, drained: 410, gypsum: true });
  assert.equal(sample.target.toFixed(1), '432.3');
  assert.equal(sample.dryPerJar, 125);
  assert.equal(sample.targetPerJar * 2, sample.target);
  assert.equal(sample.gypsum, 2.5);
  assert.equal(sample.measured.gain, 64);
  assert.equal(sample.measured.balance.toFixed(1), '22.3');
  assert.equal(sample.measured.topUpPerJar.toFixed(1), '11.1');
  assert.equal(sample.measured.drainedPerJar, 205);
  assert.equal(sample.measured.moisture.toFixed(1), '46.3');
});

test('grain hydration never suggests a negative top-up or treats lost mass as hydration', () => {
  const inputs = { start: 100, gain: 60, moisture: 12, jars: 2 };
  const excess = grainHydration({ ...inputs, drained: 170 });
  assert.equal(excess.measured.balance, -10);
  assert.equal(excess.measured.topUpPerJar, 0);
  assert.equal(grainHydration({ ...inputs, drained: 160 }).measured.balance, 0);
  assert.equal(grainHydration({ ...inputs, drained: 159.99 }).measured.balance, 0);
  assert.equal(grainHydration({ ...inputs, drained: 99 }).measured, null);
  assert.equal(grainHydration({ ...inputs, gain: 0 }).moisture, 12);
  assert.equal(grainWeightGain(100, 100), 0);
  assert.equal(grainWeightGain(500, 755.5), 51.1);
});

test('date helpers', () => {
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(daysBetween('2026-12-01', '2027-01-01'), 31);
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2026-12-20', 36), '2029-12-20');
});

test('run sheet dates follow route.js offsets from the arrival date', () => {
  const dates = planDates({ arrival: '2026-12-03' });
  assert.equal(dates.arrive.date, '2026-12-03');
  assert.equal(dates.pot.date, '2026-12-04');
  assert.equal(dates.controls.date, addDays('2026-12-04', R.pot.controlDays));
  assert.equal(dates.pins.date, '2026-12-10');
  assert.equal(dates.clone.date, '2026-12-12');
  assert.ok(dates.clone.date > dates.controls.date, 'plates are proven clean before clone day');
  assert.equal(dates.cleanup.date, addDays(dates.clone.date, 7));
  assert.equal(dates.bank.date, addDays(dates.cleanup.date, 8));
  assert.equal(dates.pack1.date, addDays(dates.grain1.date, 21));
  assert.ok(Object.values(dates).every(day => !day.done));
});

test('recording a real date moves only the tasks that depend on it', () => {
  const before = planDates({ arrival: '2026-12-03' });
  const after = planDates({ arrival: '2026-12-03', done: { clone: '2026-12-15' } });
  assert.equal(after.clone.date, '2026-12-15');
  assert.ok(after.clone.done);
  assert.equal(after.cleanup.date, '2026-12-22');
  assert.equal(after.bank.date, '2026-12-30');
  assert.equal(after.pick1.date, addDays(after.pack1.date, 19));
  assert.equal(after.pot.date, before.pot.date, 'earlier tasks stay put');
  assert.equal(after.pins.date, before.pins.date, "the kit's pins do not depend on clone day");
});

test('every schedule task follows a task listed before it', () => {
  const seen = new Set();
  for (const task of schedule) {
    if (task.after) assert.ok(seen.has(task.after), `${task.id} follows ${task.after}`);
    seen.add(task.id);
  }
  for (const loop of loops) assert.ok(seen.has(loop.from), `loop ${loop.id} starts from ${loop.from}`);
});

test('repeating loops count from the last time they were done', () => {
  const plan = { arrival: '2026-12-03', loops: {} };
  const first = loopDates(plan);
  assert.equal(first.grain.next, addDays(planDates(plan).grain2.date, 28));
  plan.loops.grain = ['2027-02-01'];
  assert.equal(loopDates(plan).grain.next, '2027-03-01');
  assert.equal(loopDates(plan, '2027-01-10').backup.next, addDays('2027-01-10', R.backupDays));
  assert.equal(loopDates(plan, null).backup.next, '', 'nothing has changed since the last backup');
});

test('run sheet status against today', () => {
  const plan = { arrival: '2026-12-03', done: { arrive: '2026-12-03', box: '2026-12-03' } };
  const rows = runSheet(plan, '2026-12-07');
  const status = id => rows.find(row => row.id === id && row.kind === 'task').status;
  assert.equal(status('box'), 'done');
  assert.equal(status('pot'), 'late');
  assert.equal(status('controls'), 'today');
  assert.equal(status('pins'), 'soon');
  assert.equal(status('pack2'), 'later');
  assert.equal(nextTasks(plan, '2026-12-07', 3)[0].id, 'pot');
  assert.deepEqual(runSheet({}, '2026-12-07'), []);
});

test('the optional bonus crop is never overdue, can be skipped, and never leads the next tasks', () => {
  assert.deepEqual(schedule.filter(task => task.optional).map(task => task.id), ['kitbonus']);
  const plan = { arrival: '2026-12-03', done: {}, skipped: {} };
  const bonus = planDates(plan).kitbonus.date;
  const row = (today, id = 'kitbonus') => runSheet(plan, today).find(item => item.id === id && item.kind === 'task');
  const next = today => nextTasks(plan, today, 99).map(item => item.id);
  assert.equal(row(bonus).status, 'today', 'on its day it shows like any other task');
  assert.ok(next(bonus).includes('kitbonus'));
  const after = addDays(bonus, 1);
  assert.equal(row(after).status, 'optional');
  assert.ok(row(after).optional && !row(after).skipped);
  assert.ok(!next(after).includes('kitbonus'));
  assert.equal(row(after, 'kitpick').status, 'late', 'a required task past its date is still late');
  plan.skipped.kitbonus = bonus;
  assert.equal(row(after).status, 'skipped');
  assert.ok(row(after).skipped && !row(after).done);
  assert.ok(!next(after).includes('kitbonus'));
  assert.ok(!next(addDays(bonus, -5)).includes('kitbonus'), 'skipped before its date');
  assert.equal(row(after, 'kitpick').status, 'late');
  plan.done.kitbonus = after;
  assert.equal(row(after).status, 'done', 'done, whether or not it was once skipped');
  assert.ok(!row(after).skipped);
});

test('where you are on the route', () => {
  assert.equal(currentStage({}), 'kit');
  assert.equal(currentStage({ arrival: '2026-12-03', done: {} }, '2026-12-02'), 'kit');
  assert.equal(currentStage({ arrival: '2026-12-03', done: {} }), 'bench');
  assert.equal(currentStage({ arrival: '2026-12-03', done: { controls: 'x' } }), 'clone');
  assert.equal(currentStage({ arrival: '2026-12-03', done: { controls: 'x', clone: 'x' } }), 'bank');
  assert.equal(currentStage({ arrival: '2026-12-03', done: { controls: 'x', clone: 'x', bank: 'x' } }), 'grain');
  assert.equal(currentStage({ arrival: '2026-12-03', done: { controls: 'x', clone: 'x', bank: 'x', pack1: 'x' } }), 'bucket');
});

test('the rye target is the weighed batch, and the dry rye for a spawn weight never falls short', () => {
  assert.equal(ryeGain, 72.9048);
  assert.equal(ryeGain, Number(grainWeightGain(R.grainJar.ryeStartG, R.grainJar.ryeDrainedG).toFixed(4)));
  const { pelletsG, waterG, oyster, lion } = R.bucketPlan;
  const [oysterSpawn, lionSpawn] = [oyster, lion].map(species => (pelletsG + waterG) * species.spawnPercent / 100);
  assert.equal(oysterSpawn, 375);
  assert.equal(lionSpawn, 500);
  assert.equal(dryGrainFor(oysterSpawn), 217);
  assert.equal(dryGrainFor(lionSpawn), 290);
  for (const spawn of [oysterSpawn, lionSpawn, 1, 99.5, 1750, 2600]) {
    const { target } = grainHydration({ start: dryGrainFor(spawn), gain: ryeGain, moisture: 12, jars: 1 });
    assert.ok(target >= spawn, `${dryGrainFor(spawn)} g hydrates to at least ${spawn} g`);
    assert.ok(target < spawn + 2, `${dryGrainFor(spawn)} g hydrates to less than 2 g over ${spawn} g`);
  }
  assert.equal(dryGrainFor(172.9048), 100, 'an exact answer is not pushed up a gram by float noise');
  assert.equal(dryGrainFor(160, 60), 100, 'another grain’s target gain');
  assert.ok(Object.is(dryGrainFor(0), 0), 'no spawn needs no rye');
});

test('quart jars: the fewest that keep each at or under the upper figure for dry rye', () => {
  assert.equal(R.grainJar.quartRyeMaxG, 250);
  for (const [dryG, jars] of [[217, 1], [290, 2], [1014, 5], [250, 1], [250.5, 2], [0, 0], [500, 2], [-5, 0]]) {
    assert.equal(quartJarsFor(dryG), jars, `${dryG} g of dry rye`);
  }
  assert.equal(quartJarsFor(290, R.grainJar.quartRyeMinG), 2, 'the lower figure');
  assert.equal(quartJarsFor(401, R.grainJar.quartRyeMinG), 3);
  assert.equal(quartJarsFor(250.0000000001), 1, 'float noise does not add a jar');
});

test('bucket calculator uses the handbook defaults, in grams', () => {
  const { pelletsG, waterG, oyster, lion } = R.bucketPlan;
  const mix = bucketMix();
  assert.equal(mix.pelletsG, pelletsG);
  assert.equal(mix.waterG, waterG);
  assert.equal(mix.hydratedG, pelletsG + waterG);
  assert.equal(mix.spawnPercent, oyster.spawnPercent);
  assert.equal(mix.spawnG, 375);
  assert.equal(mix.totalG, pelletsG + waterG + 375);
  assert.equal(mix.addedWaterPercent, 60);
  assert.equal(mix.ryeG, dryGrainFor(mix.spawnG));
  assert.equal(mix.jars, 1, 'a pearl oyster bucket’s rye fits one quart jar');
  assert.equal(mix.recommendedRyeG, 250);
  assert.equal(mix.recommendedJars, 1);
  assert.equal(recommendedGrainFor(mix.spawnG, 25), 300, 'if actual target gain is lower, recommend enough rye');
  assert.equal(recommendedGrainFor(100), 75, 'smaller custom recipes are not forced to 250 g');
  const lionMix = bucketMix({ spawnPercent: lion.spawnPercent });
  assert.equal(lionMix.spawnG, 500);
  assert.equal(lionMix.ryeG, dryGrainFor(500));
  assert.equal(lionMix.jars, 2, 'a lion’s mane bucket’s rye takes two');
  assert.equal(lionMix.recommendedRyeG, 300);
  assert.equal(bucketMix({ spawnPercent: 0 }).jars, 0);
  // The spawn is the handbook's share of the hydrated pellets before spawn, as bucket-plan.js works it out.
  for (const [pellets, ratio, percent] of [[pelletsG, waterG / pelletsG, oyster.spawnPercent], [800, 1.5, lion.spawnPercent], [600, 1.4, 18]]) {
    const scaled = bucketMix({ pelletsG: pellets, waterRatio: ratio, spawnPercent: percent });
    assert.equal(scaled.waterG, pellets * ratio);
    assert.equal(scaled.spawnG, substrateMix({ weight: scaled.hydratedG, basis: 'hydrated', spawnPercent: percent }).spawn);
    assert.equal(scaled.ryeG, dryGrainFor(scaled.spawnG));
    assert.equal(scaled.jars, quartJarsFor(scaled.ryeG));
  }
});

test('stagger planner spaces buckets and Jar B refreshes', () => {
  const plan = staggerPlan('2027-01-05', 4, 3);
  assert.equal(plan.rows.length, 3);
  assert.equal(plan.rows[1].inject, '2027-02-02');
  assert.equal(plan.rows[0].pack, '2027-01-26');
  assert.equal(plan.rows[0].pins, addDays('2027-01-26', R.bucket.pinsWeeks * 7));
  assert.equal(plan.jarB[0], '2027-01-05');
  assert.equal(plan.jarB[1], '2027-02-16');
});

test('harvest economics', () => {
  assert.equal(biologicalEfficiency(1000, 4536).toFixed(1), '22.0');
  assert.equal(biologicalEfficiency(100, 0), null);
  assert.equal(costPerPound(25, 453.59237), 25);
  assert.equal(costPerPound(25, 0), null);
  const grows = [
    { id: 'a', name: 'Bucket 1', started: '2027-01-01', passage: 1, dry: 4536, cost: 25, harvests: [{ weight: 600 }, { weight: 400 }] },
    { id: 'b', name: 'Bucket 2', started: '2027-02-01', passage: 3, dry: null, cost: null, harvests: [{ weight: 500 }] },
    { id: 'c', name: 'Bucket 3', started: '2027-03-01', passage: 3, dry: 4536, cost: 25, harvests: [] }
  ];
  const totals = harvestTotals(grows);
  assert.equal(totals.grams, 1500);
  assert.equal(totals.costed, 1);
  assert.equal(totals.perPound.toFixed(2), costPerPound(25, 1000).toFixed(2));
  const series = passageSeries(grows);
  assert.equal(series.length, 2);
  assert.equal(Math.round(series[0].perKg), 220);
  assert.equal(series[1].perKg, null);
});

test('bank reminders: checks, re-banks and empties', () => {
  const entry = { banked: '2026-12-20', lastCheck: '', left: 17 };
  assert.deepEqual(bankStatus(entry, 12, 36, '2027-06-01').slice(0, 2), ['', 'On track']);
  assert.equal(bankStatus(entry, 12, 36, '2026-12-01')[2], '2027-12-20');
  assert.equal(bankStatus(entry, 12, 36, '2027-12-21')[1], 'Viability check due');
  assert.equal(bankStatus({ ...entry, lastCheck: '2027-12-21' }, 12, 36, '2028-01-05')[1], 'On track');
  assert.equal(bankStatus(entry, 12, 36, '2029-11-01')[1], 'Re-bank soon');
  assert.equal(bankStatus(entry, 12, 36, '2030-01-01')[1], 'Re-bank overdue');
  assert.equal(bankStatus({ ...entry, left: 0 }, 12, 36, '2027-01-01')[1], 'Empty — re-bank');
});

test('reference calculators: blends, grain expansion and recipe scaling', () => {
  const dry = substrateMix({ weight: 500, basis: 'dry', moisturePercent: 60, hardwoodFraction: 0.75, spawnPercent: 10 });
  assert.equal(Math.round(dry.hydrated), 1250);
  assert.equal(Math.round(dry.water), 750);
  assert.equal(Math.round(dry.hardwood), 375);
  assert.equal(Math.round(dry.other), 125);
  assert.equal(Math.round(dry.spawn), 125);
  const wet = substrateMix({ weight: 2268, basis: 'hydrated', moisturePercent: 60 });
  assert.equal(Math.round(wet.dry), 907);
  assert.equal(wet.other, 0);
  assert.deepEqual(spawnExpansion(5, 3).jars, [1, 5, 25, 125]);
  assert.equal(spawnExpansion(5, 3).setAside, null);
  assert.deepEqual(spawnExpansion(5, 3, true), { jars: [1, 5, 5, 5], setAside: 12 });
  assert.deepEqual(scaleRecipe([['Oil', 12], ['Butter', 14]], 500), [['Oil', 24], ['Butter', 28]]);
});
