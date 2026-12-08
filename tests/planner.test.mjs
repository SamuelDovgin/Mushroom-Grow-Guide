import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R, schedule } from '../route.js';
import { addDays, bucketMix, dryGrainFor, quartJarsFor } from '../calc.js';
import { grams, withDefaults } from '../journal.js';
import { bucketPlanPage } from '../bucket-plan.js';
import { bucketBatch, flushesOf, milestones, newFlushGapDays, nextFlush, plannedBatches, rangeOf, recipeFor, stageLabel, statusOf, targetsFor, targetsSnapshot } from '../planner-model.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

// Every expected number comes from route.js, or from calc.js working on it, never typed.
const S = R.bucketPlan;
const batch = (method, extra) => ({ id: 'b', name: 'B', method, stage: 'Colonizing', started: '2027-01-01', packed: '', pins: '', harvests: [], ...extra });
const oyster = (extra = {}) => batch('Oyster bucket', { name: 'O1', species: R.parent.name, ...extra });
const lion = (extra = {}) => batch('Lion’s mane bucket', { name: 'L1', species: R.second.name, ...extra });
const kit = (extra = {}) => batch('Ready-to-fruit kit', { name: 'Kit', stage: 'Pinning', ...extra });
const pick = (date, weight, extra = {}) => ({ id: date + weight, date, weight, ...extra });
const weeks = (date, [low, high]) => [addDays(date, low * 7), addDays(date, high * 7)];

test('a display range reads as its two ends', () => {
  assert.deepEqual(rangeOf('1–3'), [1, 3]);
  assert.deepEqual(rangeOf('2–3'), [2, 3]);
  assert.deepEqual(rangeOf('4'), [4, 4]);
  assert.deepEqual(targetsFor(oyster()).colonizeWeeks, rangeOf(S.colonizeWeeks));
  assert.deepEqual(targetsFor(oyster()).grainWeeks, rangeOf(R.grain.weeks));
});

test('each recipe, as planned and scaled to the pellets you weighed, matches the handbook’s scale-down table', () => {
  const page = bucketPlanPage(withDefaults());
  const from = page.indexOf('If the mix won’t fit, scale down');
  const rows = [...page.slice(from, page.indexOf('</table>', from)).matchAll(/<tr><th scope="row">([^<]+)<\/th>((?:<td>[^<]*<\/td>)+)<\/tr>/g)]
    .map(([, pellets, cells]) => [pellets, ...[...cells.matchAll(/<td>([^<]*)<\/td>/g)].map(cell => cell[1])]);
  assert.ok(rows.some(([pellets]) => pellets === grams(800)), 'the table has the 800 g row');
  for (const [pellets, water, oysterSpawn, lionSpawn] of rows) {
    const dry = Number(pellets.replace(/[^\d.]/g, ''));
    const weighed = dry === S.pelletsG ? {} : { dry };
    const [o, l] = [recipeFor(oyster(weighed)), recipeFor(lion(weighed))];
    assert.deepEqual([grams(o.pelletsG), grams(o.waterG), grams(o.spawnG), grams(l.spawnG)], [pellets, water, oysterSpawn, lionSpawn], pellets);
    assert.equal(o.scaled, dry !== S.pelletsG);
    assert.equal(o.plannedG, S.pelletsG);
  }
  const planned = recipeFor(oyster());
  assert.deepEqual([planned.pelletsG, planned.waterG, planned.hydratedG], [S.pelletsG, S.waterG, S.pelletsG + S.waterG]);
});

test('each species’ spawn, rye and quart jars follow its spawn rate, and only a bucket has a recipe', () => {
  for (const [grow, species] of [[oyster(), S.oyster], [lion(), S.lion]]) {
    const recipe = recipeFor(grow);
    const { spawnG } = bucketMix({ spawnPercent: species.spawnPercent });
    assert.deepEqual([recipe.spawnPercent, recipe.spawnG, recipe.ryeG, recipe.jars], [species.spawnPercent, spawnG, dryGrainFor(spawnG), quartJarsFor(dryGrainFor(spawnG))]);
    assert.equal(recipe.packedG, recipe.hydratedG + spawnG);
  }
  assert.ok(recipeFor(lion()).ryeG > recipeFor(oyster()).ryeG);
  for (const other of [kit(), batch('Grain bag'), batch('Small test bag')]) assert.equal(recipeFor(other), null);
});

test('a packed bucket expects colonizing and its flushes in the handbook’s weeks from packing', () => {
  const packed = '2027-02-12';
  const list = milestones(oyster({ packed }), packed);
  assert.deepEqual(list.map(item => item.key), ['colonized', 'flush1', 'flush2', 'flush3']);
  assert.deepEqual([list[0].from, list[0].to], weeks(packed, rangeOf(S.colonizeWeeks)));
  S.flushWeeks.forEach((span, i) => assert.deepEqual([list[i + 1].from, list[i + 1].to], weeks(packed, span)));
  assert.deepEqual(list.slice(1).map(item => item.targetG), [S.oyster.firstG, S.oyster.secondG, null]);
  // A flush past the low end of the species' range is a bonus.
  assert.deepEqual(list.slice(1).map(item => item.optional), [1, 2, 3].map(n => n > rangeOf(S.oyster.flushes)[0]));
  // Lion's mane's flush range stops short of three, so it has no third flush.
  const lionList = milestones(lion({ packed }), packed);
  assert.deepEqual(lionList.map(item => item.key), ['colonized', 'flush1', 'flush2']);
  assert.deepEqual(lionList.slice(1).map(item => item.targetG), [S.lion.firstG, S.lion.secondG]);
  // Before packing, the grain comes first, counted from injecting, and the rest wait for a packed date.
  const grain = milestones(oyster({ stage: 'Grain bag' }), '2027-01-05');
  assert.equal(grain[0].key, 'grain');
  assert.deepEqual([grain[0].from, grain[0].to], weeks('2027-01-01', rangeOf(R.grain.weeks)));
  assert.ok(grain.slice(1).every(item => item.from === '' && item.to === '' && item.after === 'packing'));
  assert.deepEqual(milestones(batch('Grain bag', { stage: 'Grain bag' }), '2027-01-05').map(item => item.key), ['grain']);
  assert.deepEqual(milestones(batch('Outdoor bed or log'), '2027-01-05'), []);
});

test('a kit expects pins and a first harvest in the booklet’s days from its start', () => {
  const started = '2026-12-09';
  const [pins, harvest] = milestones(kit({ started }), started);
  assert.deepEqual([pins.key, pins.from, pins.to], ['pins', addDays(started, R.kit.pinDays[0]), addDays(started, R.kit.pinDays[1])]);
  assert.deepEqual([harvest.key, harvest.from, harvest.to, harvest.targetG], ['harvest', addDays(started, R.kit.harvestDays[0]), addDays(started, R.kit.harvestDays[1]), null]);
  // The first harvest opens on the kit's own "about 10 days" and the run sheet's first pick, after pins can show.
  const runSheetDay = id => { const task = schedule.find(entry => entry.id === id); return task.after ? runSheetDay(task.after) + task.days : task.days; };
  assert.equal(R.kit.harvestDays[0], runSheetDay('kitpick'));
  assert.equal(R.kit.harvestDays[0], Number(R.timing.kitHarvest.match(/\d+/)[0]));
  assert.ok(harvest.from > pins.from);
  const status = statusOf(kit({ started }), addDays(started, 3));
  assert.deepEqual([status.days, status.next.key], [3, 'pins']);
});

test('timing words: early, on time or late for a record, due or late for nothing recorded', () => {
  const packed = '2027-02-12';
  const [from, to] = weeks(packed, S.flushWeeks[0]);
  const firstFlush = (grow, today) => milestones(grow, today).find(item => item.key === 'flush1');
  const pickedOn = date => firstFlush(oyster({ packed, stage: 'Fruiting', harvests: [pick(date, 400)] }), to).timing;
  assert.deepEqual([addDays(from, -1), from, to, addDays(to, 1)].map(pickedOn), ['early', 'on time', 'on time', 'late']);
  const pendingOn = today => firstFlush(oyster({ packed }), today).timing;
  assert.deepEqual([addDays(from, -1), from, to, addDays(to, 1)].map(pendingOn), ['', 'due', 'due', 'late']);
  // An optional flush never runs late, and nothing does on a finished batch.
  const third = milestones(oyster({ packed }), addDays(packed, 200)).find(item => item.key === 'flush3');
  assert.equal(third.timing, '');
  assert.equal(firstFlush(oyster({ packed, stage: 'Finished' }), addDays(to, 1)).timing, '');
  // Picks count as the grams recorded, and stand against the target.
  const recorded = firstFlush(oyster({ packed, harvests: [pick(from, 100), pick(addDays(from, 2), 150)] }), to).recorded;
  assert.deepEqual(recorded, { date: from, grams: 250 });
});

test('a colonizing bucket points at its first flush, unless colonizing runs late', () => {
  const packed = '2027-02-12';
  const [colonizedFrom, colonizedTo] = weeks(packed, rangeOf(S.colonizeWeeks));
  const status = statusOf(oyster({ packed }), addDays(packed, 9));
  assert.deepEqual([status.anchor, status.days, status.next.key], ['packed', 9, 'flush1']);
  assert.equal(statusOf(oyster({ packed }), colonizedFrom).next.key, 'flush1');
  const late = statusOf(oyster({ packed }), addDays(colonizedTo, 1)).next;
  assert.deepEqual([late.key, late.timing], ['colonized', 'late']);
  // First pins record it, and the later flushes follow; a closed optional flush is passed over.
  const pinned = oyster({ packed, pins: colonizedTo, stage: 'Pinning' });
  assert.equal(statusOf(pinned, addDays(colonizedTo, 1)).next.key, 'flush1');
  const twoFlushes = { ...pinned, stage: 'Resting', harvests: [pick(addDays(packed, 25), 400, { flush: 1 }), pick(addDays(packed, 40), 200, { flush: 2 })] };
  assert.equal(statusOf(twoFlushes, addDays(packed, 45)).next.key, 'flush3');
  assert.equal(statusOf(twoFlushes, addDays(packed, 7 * S.flushWeeks[2][1] + 1)).next, null);
  assert.equal(statusOf({ ...twoFlushes, stage: 'Finished' }, addDays(packed, 45)).next, null);
});

test('picks group into flushes by their own number, or by the gap between picks when they have none', () => {
  const day = '2027-03-06';
  const loose = [pick(addDays(day, newFlushGapDays + 5), 150), pick(day, 200), pick(addDays(day, 2), 100)];
  assert.deepEqual(flushesOf({ harvests: loose }).map(({ flush, date, grams: total }) => [flush, date, total]),
    [[1, day, 300], [2, addDays(day, newFlushGapDays + 5), 150]]);
  // A gap one day short of the rule stays in the flush; the full gap starts the next.
  assert.equal(flushesOf({ harvests: [pick(day, 1), pick(addDays(day, newFlushGapDays - 1), 1)] }).length, 1);
  assert.equal(flushesOf({ harvests: [pick(day, 1), pick(addDays(day, newFlushGapDays), 1)] }).length, 2);
  // A saved number wins, and a pick without one counts on from it.
  const numbered = [pick(day, 200, { flush: 1 }), pick(addDays(day, 2), 100, { flush: 2 }), pick(addDays(day, 3), 50)];
  assert.deepEqual(flushesOf({ harvests: numbered }).map(group => [group.flush, group.grams]), [[1, 200], [2, 150]]);
  assert.deepEqual(flushesOf({ harvests: [] }), []);
});

test('the harvest form offers the flush a pick that day would join', () => {
  const day = '2027-03-06';
  assert.equal(nextFlush({ harvests: [] }, day), 1);
  assert.equal(nextFlush({ harvests: [pick(day, 200)] }, addDays(day, 1)), 1);
  assert.equal(nextFlush({ harvests: [pick(day, 200)] }, addDays(day, newFlushGapDays)), 2);
  assert.equal(nextFlush({ harvests: [pick(day, 200, { flush: 2 })] }, addDays(day, 1)), 2);
  assert.equal(nextFlush({ harvests: [pick(day, 200, { flush: 2 })] }, addDays(day, newFlushGapDays)), 3);
});

test('a batch keeps the targets it was started with when the handbook changes', () => {
  const started = oyster({ targets: JSON.parse(JSON.stringify(targetsSnapshot('oyster', '2027-01-01'))) });
  const before = recipeFor(started), firstG = [...S.oyster.firstG], { spawnPercent } = S.oyster;
  try {
    S.oyster.spawnPercent = spawnPercent + 5;
    S.oyster.firstG[0] += 100;
    assert.deepEqual(recipeFor(started), before);
    assert.deepEqual(targetsFor(started).firstG, firstG);
    assert.equal(targetsFor(started).saved, '2027-01-01');
    // A batch with no snapshot follows the handbook, and a snapshot saved for another kind is ignored.
    assert.equal(recipeFor(oyster()).spawnPercent, spawnPercent + 5);
    assert.equal(targetsFor(lion({ targets: started.targets })).spawnPercent, S.lion.spawnPercent);
  } finally {
    S.oyster.spawnPercent = spawnPercent;
    S.oyster.firstG[0] = firstG[0];
  }
});

test('once a flush is over, the harvest form offers the next one', () => {
  const day = '2027-03-06';
  const picked = { harvests: [pick(day, 200, { flush: 1 }), pick(addDays(day, 2), 80, { flush: 1 })] };
  assert.equal(nextFlush({ ...picked, stage: 'Fruiting' }, addDays(day, 3)), 1);
  assert.equal(nextFlush({ ...picked, stage: 'Resting' }, addDays(day, 3)), 2);
  assert.equal(nextFlush({ ...picked, stage: 'Pinning' }, addDays(day, 3)), 2);
  assert.equal(nextFlush({ harvests: [], stage: 'Resting' }, day), 1);
  assert.equal(nextFlush({ harvests: [], stage: 'Pinning' }, day), 1);
});

test('a stage reads as the reader knows it, and the stored name stays', () => {
  assert.equal(stageLabel(oyster({ stage: 'Grain bag' })), 'Grain jars');
  assert.equal(stageLabel(kit()), 'Waiting for pins');
  assert.equal(stageLabel(kit({ pins: '2027-01-08' })), 'Pinning');
  assert.equal(stageLabel(kit({ harvests: [pick('2027-01-12', 100)] })), 'Pinning');
  for (const stage of ['Colonizing', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost']) assert.equal(stageLabel(oyster({ stage })), stage);
});

test('a bucket comes back for its next round once its batch is finished or lost', () => {
  const [o1, , , l2] = S.buckets;
  const first = oyster({ name: o1, stage: 'Finished', started: '2027-01-01' });
  const plan = plannedBatches({ grows: [first] }).find(entry => entry.key === o1);
  assert.deepEqual([plan.name, plan.round], [`${o1} round 2`, 2]);
  const second = oyster({ name: `${o1} round 2`, stage: 'Colonizing', started: '2027-03-01' });
  assert.ok(!plannedBatches({ grows: [second, first] }).some(entry => entry.key === o1), 'not while a round runs');
  // The batch that stands for the bucket: the running round, otherwise the newest.
  assert.equal(bucketBatch([first, second], o1), second);
  const lostSecond = { ...second, stage: 'Lost' };
  assert.equal(bucketBatch([first, lostSecond], o1), lostSecond);
  assert.equal(plannedBatches({ grows: [first, lostSecond] }).find(entry => entry.key === o1).name, `${o1} round 3`);
  assert.equal(plannedBatches({ grows: [lion({ name: l2, stage: 'Lost' })] }).find(entry => entry.key === l2)?.round, 2);
  // The kit doesn't come back.
  assert.ok(!plannedBatches({ grows: [kit({ stage: 'Finished' })] }).some(entry => entry.key === 'kit'));
});

test('the kit and each bucket wait as plans until a batch takes them', () => {
  assert.deepEqual(plannedBatches(withDefaults()).map(plan => plan.key), ['kit', ...S.buckets]);
  const [id] = S.buckets;
  const grows = [kit({ name: 'Any name' }), oyster({ name: `${id.toLowerCase()} retry` }), oyster({ name: `${id}0` }), batch('Grain bag', { name: S.buckets[1] })];
  assert.deepEqual(plannedBatches({ grows }).map(plan => plan.key), S.buckets.slice(1));
  const planned = plannedBatches(withDefaults());
  assert.deepEqual(planned.map(plan => plan.method), ['Ready-to-fruit kit', ...S.buckets.map(bucket => bucket.startsWith('L') ? 'Lion’s mane bucket' : 'Oyster bucket')]);
});
