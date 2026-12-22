import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R, agarUse, schedule } from '../route.js';
import { addDays, addMonths, bucketMix, dryGrainFor, quartJarsFor } from '../calc.js';
import { displayDate, expectText, grams, spanText, whenText, withDefaults } from '../journal.js';
import { bucketPlanPage } from '../bucket-plan.js';
import {
  bucketBatch, codeOf, flushesOf, kindRoles, labelText, laneKeys, laneOf, milestones, needsChoice, newFlushGapDays, nextFlush, passageFrom, plannedBatches, plannedWhen, proofDate,
  rangeOf, recipeFor, routeStrain, sameStrain, sourceCandidates, sourceChain, stageLabel, stages, stagesFor, statusOf, strainKey, targetsFor, targetsSnapshot, timelineOf, tubeLabel,
  tubesOf, unitsOf, vesselOf, vesselText
} from '../planner-model.js';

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
  assert.deepEqual(milestones(batch('Grain bag', { stage: 'Grain bag' }), '2027-01-05').map(item => item.key), ['shake', 'grain']);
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
  for (const stage of ['Prep', 'Colonizing', 'Ready', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost']) assert.equal(stageLabel(oyster({ stage })), stage);
  // Grain that is finished has been used up.
  assert.deepEqual(['Colonizing', 'Finished', 'Lost'].map(stage => stageLabel(batch('Grain bag', { stage }))), ['Colonizing', 'Used up', 'Lost']);
});

test('each batch sits in the lane for what it is, a bucket or bag moves to Fruiting with its first pins, and one finished or lost leaves the board', () => {
  const lanes = [
    [batch('Agar plates', { stage: 'Prep' }), 'dishes'], [batch('Agar plates'), 'dishes'], [batch('Agar plates', { stage: 'Ready' }), 'dishes'],
    [batch('Liquid culture jar', { stage: 'Prep' }), 'broth'], [batch('Liquid culture jar', { stage: 'Ready' }), 'broth'],
    [batch('Grain bag', { stage: 'Prep' }), 'grain'], [batch('Grain bag', { stage: 'Grain bag' }), 'grain'], [batch('Grain bag', { stage: 'Ready', vessel: 'bag' }), 'grain'],
    [oyster({ stage: 'Prep' }), 'blocks'], [oyster({ stage: 'Grain bag' }), 'blocks'], [lion({ stage: 'Colonizing', vessel: 'bag' }), 'blocks'], [batch('Small test bag'), 'blocks'],
    [batch('Outdoor bed or log'), 'blocks'], [batch('Outdoor bed or log', { stage: 'Fruiting' }), 'fruiting'],
    [kit(), 'fruiting'], [kit({ pins: '2027-01-08' }), 'fruiting'], [oyster({ stage: 'Pinning' }), 'fruiting'], [oyster({ stage: 'Fruiting' }), 'fruiting'], [lion({ stage: 'Resting' }), 'fruiting'],
    [oyster({ stage: 'Finished' }), ''], [batch('Grain bag', { stage: 'Lost' }), ''], [kit({ stage: 'Finished' }), '']
  ];
  assert.deepEqual(laneKeys, ['vault', 'dishes', 'broth', 'grain', 'blocks', 'fruiting'], 'in the order the culture moves through them');
  for (const [grow, lane] of lanes) assert.equal(laneOf(grow), lane, `${grow.method} at ${grow.stage}`);
});

test('a bucket in prep counts from heating its pellets and expects its flushes from packing; grain counts from inoculating', () => {
  const heated = '2027-01-10';
  const prep = oyster({ stage: 'Prep', started: heated, prepared: heated });
  const status = statusOf(prep, '2027-01-11');
  assert.deepEqual([status.anchor, status.days, status.next.key, status.next.from], ['prepared', 1, 'flush1', '']);
  assert.deepEqual(status.milestones.map(item => item.key), ['colonized', 'flush1', 'flush2', 'flush3']);
  // Grain in prep has nothing dated yet; once inoculated it is shaken and then fully white in the guide's days and weeks,
  // recorded by Ready.
  const grain = batch('Grain bag', { stage: 'Prep', started: heated, prepared: heated });
  assert.deepEqual(milestones(grain, heated).map(item => [item.key, item.after, item.from]), [['shake', 'inoculating', ''], ['grain', 'inoculating', '']]);
  const growing = { ...grain, stage: 'Colonizing', started: '2027-01-11' };
  const [, white] = milestones(growing, '2027-01-12');
  assert.deepEqual([white.from, white.to, white.recorded], [...weeks('2027-01-11', rangeOf(R.grain.weeks)), null]);
  assert.equal(milestones({ ...growing, stage: 'Ready', ready: '2027-01-30' }, '2027-02-01')[1].recorded.date, '2027-01-30');
  assert.equal(statusOf({ ...growing, stage: 'Ready', ready: '2027-01-30' }, '2027-02-01').next, null);
});

test('sources: a bucket draws from the grain made for it, grain from a ready Jar B of its strain', () => {
  const grain = (id, extra) => batch('Grain bag', { id, name: id, species: R.parent.name, started: '2027-01-01', ...extra });
  const jar = (id, role, extra) => batch('Liquid culture jar', { id, name: id, role, species: R.parent.name, stage: 'Ready', ...extra });
  const [o1, o2] = S.buckets;
  const grows = [
    grain('mine-growing', { bucket: o1 }), grain('mine-ready', { bucket: o1, stage: 'Ready', started: '2026-12-01' }), grain('mine-prep', { bucket: o1, stage: 'Prep' }),
    grain('other-bucket', { bucket: o2, stage: 'Ready' }), grain('spare', { stage: 'Ready' }), grain('spare-lion', { stage: 'Ready', species: R.second.name }),
    jar('jar-a', 'jarA'), jar('jar-b', 'jarB'), jar('jar-b-lion', 'jarB', { species: R.second.name }), jar('jar-b-growing', 'jarB', { stage: 'Colonizing' })
  ];
  const ids = target => sourceCandidates({ grows }, target).map(item => item.id);
  assert.deepEqual(ids({ kind: 'oyster', bucket: o1, species: R.parent.name }), ['mine-ready', 'mine-growing'], 'ready first, never in prep');
  assert.deepEqual(ids({ kind: 'oyster', bucket: S.buckets[3], species: R.parent.name }), ['spare'], 'else spare ready grain of its strain');
  assert.deepEqual(ids({ kind: 'grain', species: R.parent.name }), ['jar-b', 'jar-a']);
  assert.deepEqual(ids({ kind: 'grain', species: R.second.name }), ['jar-b-lion']);
  // Only a list of more than one strain needs a choice.
  assert.equal(needsChoice(sourceCandidates({ grows }, { kind: 'grain', species: R.parent.name })), false);
  assert.equal(needsChoice([grows[4], grows[5]]), true);
});

test('passage counts transfers from the mushroom you cloned, and the lineage follows each source in turn', () => {
  const kitBatch = kit({ id: 'kit', name: 'Kit', culture: `${R.parent.code} · P0 · kit`, passage: 7 });
  assert.equal(passageFrom(kitBatch, 'plates'), 1, 'the kit is P0 whatever was typed');
  assert.equal(passageFrom(batch('Liquid culture jar', { passage: 3 }), 'grain'), 4);
  assert.equal(passageFrom(batch('Grain bag', { passage: 5 }), 'oyster'), 5, 'a bucket takes its grain’s number');
  assert.equal(passageFrom({ id: 'v', code: 'PO1', generation: 2, strain: R.parent.name, type: 'water' }, 'plates'), 3);
  assert.equal(passageFrom(batch('Grain bag', { passage: null }), 'oyster'), null);
  const grows = [
    kitBatch, batch('Agar plates', { id: 'p', name: 'Plates', source: 'kit' }), batch('Liquid culture jar', { id: 'a', name: 'Jar A', source: 'p' }),
    batch('Grain bag', { id: 'g', name: 'Grain', source: 'a' }), batch('Grain bag', { id: 'loop1', source: 'loop2' }), batch('Grain bag', { id: 'loop2', source: 'loop1' }),
    batch('Grain bag', { id: 'gone', source: 'deleted' })
  ];
  const state = { grows, bank: [] };
  assert.deepEqual(sourceChain(state, grows[3]).map(item => item.name), ['Jar A', 'Plates', 'Kit']);
  assert.equal(codeOf(state, grows[3]), R.parent.code);
  assert.deepEqual(sourceChain(state, grows[4]).map(item => item.id), ['loop2'], 'a loop stops');
  assert.deepEqual(sourceChain(state, grows[6]), [], 'a source no longer saved ends it');
  // A bank entry's code wins.
  const banked = { grows: [batch('Agar plates', { id: 'r', source: 'v1', species: R.parent.name })], bank: [{ id: 'v1', code: 'PO9', strain: R.parent.name, generation: 2, type: 'water' }] };
  assert.equal(codeOf(banked, banked.grows[0]), 'PO9');
});

test('a waiting bucket carries the open grain made for it', () => {
  const [o1] = S.buckets;
  const grain = batch('Grain bag', { id: 'g', bucket: o1, stage: 'Colonizing' });
  assert.equal(plannedBatches({ grows: [grain] }).find(plan => plan.key === o1).grain, grain);
  assert.equal(plannedBatches({ grows: [{ ...grain, stage: 'Finished' }] }).find(plan => plan.key === o1).grain, undefined);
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

// The handbook's buckets by culture, and the second culture's kit row, which waits between them.
const oysterIds = S.buckets.filter(id => !id.startsWith('L')), lionIds = S.buckets.filter(id => id.startsWith('L'));
const lionKitRow = `kit-${R.second.code}`;

test('the kit and each bucket wait as plans until a batch takes them, in the order of each one’s first job', () => {
  // The broth for Jar A and Jar B is made at the pot run, the day before clone day. The second culture's kit waits
  // after the pearl oyster buckets, alone until it is started, and then its lion's mane buckets.
  const cultures = ['jarA', 'jarB', 'clone', 'cleanup', 'vault'];
  assert.deepEqual(plannedBatches(withDefaults()).map(plan => plan.key), ['kit', ...cultures, ...oysterIds, lionKitRow, ...lionIds]);
  const task = id => schedule.find(entry => entry.id === id);
  assert.deepEqual([task('pot').after, task('clone').after, task('cleanup').after, task('bank').after], ['box', 'pins', 'clone', 'cleanup']);
  const [id] = S.buckets;
  const grows = [kit({ name: 'Any name' }), oyster({ name: `${id.toLowerCase()} retry` }), oyster({ name: `${id}0` }), batch('Grain bag', { name: S.buckets[1] })];
  assert.deepEqual(plannedBatches({ grows }).map(plan => plan.key), [...cultures, ...oysterIds.slice(1), lionKitRow, ...lionIds]);
  const planned = plannedBatches(withDefaults());
  assert.deepEqual(planned.map(plan => plan.method), ['Ready-to-fruit kit', 'Liquid culture jar', 'Liquid culture jar', 'Agar plates', 'Agar plates', undefined,
    ...oysterIds.map(() => 'Oyster bucket'), 'Ready-to-fruit kit', ...lionIds.map(() => 'Lion’s mane bucket')]);
  const lionKit = planned.find(plan => plan.key === lionKitRow);
  assert.deepEqual([lionKit.kind, lionKit.name, lionKit.species, lionKit.round], ['kit', `${R.second.name} kit`, R.second.name, 1]);
});

test('the plates wait until a batch of them exists, the vault while the bank is empty, and each jar whenever none is open', () => {
  const plates = role => batch('Agar plates', { id: role, role, stage: 'Finished' });
  const jar = (role, stage, id = role) => batch('Liquid culture jar', { id, role, stage });
  const keys = state => plannedBatches(state).map(plan => plan.key).filter(key => !S.buckets.includes(key) && key !== 'kit' && key !== lionKitRow);
  // Plates come once: used up, they don't come back.
  assert.deepEqual(keys({ grows: [plates('clone')] }), ['jarA', 'jarB', 'cleanup', 'vault']);
  assert.deepEqual(keys({ grows: [plates('clone'), plates('cleanup')], bank: [{ id: 'v' }] }), ['jarA', 'jarB']);
  // A jar comes back as its next round once the last one is used up or lost.
  assert.deepEqual(keys({ grows: [jar('jarA', 'Ready'), jar('jarB', 'Prep')], bank: [{ id: 'v' }] }).filter(key => key.startsWith('jar')), []);
  const again = plannedBatches({ grows: [jar('jarB', 'Finished', 'b1'), jar('jarB', 'Lost', 'b2')] }).find(plan => plan.key === 'jarB');
  assert.deepEqual([again.name, again.round, again.count], ['Jar B round 3', 3, 1]);
  assert.deepEqual(plannedBatches({ grows: [] }).filter(plan => plan.kind === 'plates').map(plan => [plan.name, plan.count]), [['Clone plates', R.clone.plates], ['Clean-up plates', R.bank.cleanupPlates]]);
});

test('a jar’s row comes back for its next round once every open jar of its role is due for replacing', () => {
  const today = '2027-06-01';
  const jar = (id, role, started, stage = 'Ready') => batch('Liquid culture jar', { id, name: id, role, stage, started, species: R.parent.name });
  const dueA = addMonths(today, -rangeOf(R.working.jarAMonths)[0]), dueB = addMonths(today, -rangeOf(R.working.jarBMonths)[0]);
  const keys = (grows, day = today) => plannedBatches({ grows, bank: [{ id: 'v', type: 'slant' }] }, day).map(plan => plan.key).filter(key => key.startsWith('jar'));
  assert.deepEqual(keys([jar('a', 'jarA', addDays(dueA, 1)), jar('b', 'jarB', addDays(dueB, 1))]), [], 'neither is due yet');
  assert.deepEqual(keys([jar('a', 'jarA', dueA), jar('b', 'jarB', addDays(dueB, 1))]), ['jarA']);
  assert.deepEqual(keys([jar('a', 'jarA', addDays(dueA, 1)), jar('b', 'jarB', dueB)]), ['jarB']);
  const freshB = jar('b', 'jarB', today);
  assert.deepEqual(keys([jar('a', 'jarA', dueA), freshB], ''), [], 'with no today given, nothing is due');
  // Its round counts every jar of its role, the open one too.
  const plan = plannedBatches({ grows: [jar('a', 'jarA', dueA), freshB], bank: [{ id: 'v', type: 'slant' }] }, today).find(entry => entry.key === 'jarA');
  assert.deepEqual([plan.name, plan.round], ['Jar A round 2', 2]);
  // Once the next round's broth is made it is open and not due, so the row goes; a growing old jar is due all the same.
  assert.deepEqual(keys([jar('a', 'jarA', dueA), jar('a2', 'jarA', today, 'Prep'), freshB]), []);
  assert.deepEqual(keys([jar('a', 'jarA', dueA, 'Colonizing'), freshB]), ['jarA']);
});

test('a restart plate waits beside a later round of Jar A while the vault has a vial of its strain left and no restart plate is open', () => {
  const today = '2027-06-01';
  const old = batch('Liquid culture jar', { id: 'a', name: 'Jar A', role: 'jarA', stage: 'Ready', started: addMonths(today, -rangeOf(R.working.jarAMonths)[0]), species: R.parent.name });
  const vials = (left, extra) => ({ id: 'w', type: 'water', strain: R.parent.name, code: R.parent.code, generation: 2, count: R.bank.vials, left, banked: '2026-12-20', ...extra });
  const keys = state => plannedBatches(state, today).map(plan => plan.key).filter(key => key === 'jarA' || key === 'restart');
  assert.deepEqual(keys({ grows: [old], bank: [vials(5)] }), ['jarA', 'restart']);
  const plan = plannedBatches({ grows: [old], bank: [vials(5)] }, today).find(entry => entry.key === 'restart');
  assert.deepEqual([plan.kind, plan.role, plan.method, plan.count, plan.name, plan.feeds], ['plates', 'restart', 'Agar plates', agarUse.find(row => row.step === 'restart').plates, 'Restart plate', 'Jar A round 2']);
  // Not with no vial left, with vials of another strain or only slants, for a first Jar A, or with a restart plate open.
  for (const bank of [[vials(0)], [vials(5, { strain: R.second.name })], [vials(5, { type: 'slant' })]]) assert.deepEqual(keys({ grows: [old], bank }), ['jarA']);
  assert.deepEqual(keys({ grows: [], bank: [vials(5)] }), ['jarA'], 'the first Jar A comes from the clean-up plate');
  const plate = batch('Agar plates', { id: 'r', name: 'Restart plate', role: 'restart', stage: 'Colonizing', started: today });
  assert.deepEqual(keys({ grows: [old, plate], bank: [vials(5)] }), ['jarA']);
  // One that is used up or lost makes way for the next, named for its round.
  assert.equal(plannedBatches({ grows: [old, { ...plate, stage: 'Lost' }], bank: [vials(5)] }, today).find(entry => entry.key === 'restart').name, 'Restart plate round 2');
  // It is plated from the vault's water vials of its strain with one left, lowest P number first.
  const bank = [vials(5, { id: 'w4', generation: 4, banked: '2029-12-20' }), vials(3, { id: 'w2' }), vials(0, { id: 'empty', generation: 1 }), vials(4, { id: 's', type: 'slant', generation: 1 }), vials(4, { id: 'lm', strain: R.second.name, generation: 1 })];
  assert.deepEqual(sourceCandidates({ grows: [], bank }, { kind: 'plates', role: 'restart', species: R.parent.name }).map(entry => entry.id), ['w2', 'w4']);
  assert.equal(passageFrom(bank[1], 'plates'), 3, 'one more than its vial');
});

test('the kit, jar, plate and vault rows are the parent strain’s: a second culture’s batches never hide them, bring them back or add to their rounds', () => {
  const today = '2027-06-01';
  const lm = R.second.name;
  const jar = (id, role, started, species = R.parent.name) => batch('Liquid culture jar', { id, name: id, role, stage: 'Ready', started, species });
  const dueA = addMonths(today, -rangeOf(R.working.jarAMonths)[0]);
  const vials = (extra = {}) => ({ id: 'w', type: 'water', strain: R.parent.name, code: R.parent.code, generation: 2, count: R.bank.vials, left: 5, banked: '2026-12-20', ...extra });
  const plans = (grows, bank = [vials()]) => plannedBatches({ grows, bank }, today);
  // The parent's rows: the second culture's carry its code.
  const keys = (grows, bank) => plans(grows, bank).map(plan => plan.key).filter(key => !S.buckets.includes(key) && !key.endsWith(`-${R.second.code}`));
  // A Pearl oyster Jar A two months old, beside a lion's mane Jar A that isn't due: Jar A round 2 and the restart plate.
  const ours = [jar('a', 'jarA', dueA), jar('b', 'jarB', today)];
  const lionJar = jar('lm-a', 'jarA', today, lm);
  assert.deepEqual(keys([...ours, lionJar]), ['kit', 'jarA', 'clone', 'cleanup', 'restart']);
  assert.equal(plans([...ours, lionJar, jar('lm-a2', 'jarA', dueA, lm)]).find(plan => plan.key === 'jarA').name, 'Jar A round 2', 'its jars alone count toward the round');
  // A lion's mane jar that is due brings back no Pearl oyster row.
  assert.deepEqual(keys([jar('a', 'jarA', today), jar('b', 'jarB', today), jar('lm-a', 'jarA', dueA, lm)]), ['kit', 'clone', 'cleanup']);
  // A lion's mane kit, plates, open restart plate and bank entry leave every Pearl oyster row in place.
  const theirs = [
    batch('Ready-to-fruit kit', { id: 'lk', species: lm }), batch('Agar plates', { id: 'lc', role: 'clone', species: lm }),
    batch('Agar plates', { id: 'lcu', role: 'cleanup', species: lm }), batch('Agar plates', { id: 'lr', role: 'restart', species: lm })
  ];
  assert.deepEqual(keys([...ours, ...theirs], [vials(), vials({ id: 'lw', strain: lm, code: R.second.code })]), ['kit', 'jarA', 'clone', 'cleanup', 'restart']);
  assert.deepEqual(keys(theirs, [vials({ id: 'lw', strain: lm })]), ['kit', 'jarA', 'jarB', 'clone', 'cleanup', 'vault']);
  // The same batches of the parent strain, or with no strain recorded (which the Edit form fills with the parent's), do.
  for (const species of [R.parent.name, undefined]) {
    const mine = theirs.map(grow => ({ ...grow, species }));
    assert.deepEqual(keys([...ours, ...mine]), ['jarA'], String(species));
    assert.deepEqual(keys(mine, [vials({ strain: species })]), ['jarA', 'jarB'], String(species));
  }
});

test('the second culture’s rows wait for its kit, then come after the pearl oyster buckets named with its code, and the parent’s rows stay as they were', () => {
  const lm = R.second.name, code = R.second.code;
  const own = state => plannedBatches(state).filter(plan => plan.key.endsWith(`-${code}`));
  const parents = state => plannedBatches(state).filter(plan => !plan.key.endsWith(`-${code}`) && !lionIds.includes(plan.key));
  // Its grain jars and buckets don't begin it, so its kit's row waits alone.
  const grainAndBucket = [batch('Grain bag', { id: 'g', species: lm, bucket: lionIds[0], stage: 'Prep' }), lion({ id: 'l', name: lionIds[1] })];
  assert.deepEqual(own({ grows: grainAndBucket }).map(plan => plan.key), [lionKitRow]);
  // Its kit begins it: the kit's row goes, and its jars, plates and vault follow, with the parent's counts and methods.
  const lionKit = kit({ id: 'lk', species: lm });
  const rows = own({ grows: [lionKit] });
  assert.deepEqual(rows.map(plan => [plan.key, plan.name, plan.kind, plan.role, plan.species, plan.method, plan.count, plan.round]), [
    [`jarA-${code}`, `${code} Jar A`, 'lc', 'jarA', lm, 'Liquid culture jar', 1, 1], [`jarB-${code}`, `${code} Jar B`, 'lc', 'jarB', lm, 'Liquid culture jar', 1, 1],
    [`clone-${code}`, `${code} clone plates`, 'plates', 'clone', lm, 'Agar plates', R.clone.plates, 1],
    [`cleanup-${code}`, `${code} clean-up plates`, 'plates', 'cleanup', lm, 'Agar plates', R.bank.cleanupPlates, 1],
    [`vault-${code}`, `The ${code} vault`, 'vault', undefined, lm, undefined, undefined, 1]
  ]);
  assert.deepEqual(plannedBatches({ grows: [lionKit] }).map(plan => plan.key), ['kit', 'jarA', 'jarB', 'clone', 'cleanup', 'vault', ...oysterIds, ...rows.map(plan => plan.key), ...lionIds]);
  assert.deepEqual(parents({ grows: [lionKit, ...grainAndBucket] }), parents({ grows: [] }));
  // Begun from a syringe, with plates or a jar made by hand, or with a bank entry, it has no kit row at all.
  assert.deepEqual(own({ grows: [batch('Agar plates', { id: 'p', role: 'clone', species: lm, stage: 'Ready' })] }).map(plan => plan.key), [`jarA-${code}`, `jarB-${code}`, `cleanup-${code}`, `vault-${code}`]);
  assert.deepEqual(own({ grows: [batch('Liquid culture jar', { id: 'j', role: 'jarA', species: lm })] }).map(plan => plan.key), [`jarB-${code}`, `clone-${code}`, `cleanup-${code}`, `vault-${code}`]);
  assert.deepEqual(own({ grows: [], bank: [{ id: 'w', type: 'water', strain: lm, code, generation: 2, count: R.bank.vials, left: 5 }] }).map(plan => plan.key), [`jarA-${code}`, `jarB-${code}`, `clone-${code}`, `cleanup-${code}`]);
});

test('the second culture’s rows count only its own batches and bank entries, and its restart plate only its own vials', () => {
  const today = '2027-06-01';
  const lm = R.second.name, code = R.second.code;
  const jar = (id, role, started, species = lm) => batch('Liquid culture jar', { id, name: id, role, stage: 'Ready', started, species });
  const dueA = addMonths(today, -rangeOf(R.working.jarAMonths)[0]);
  const vials = (extra = {}) => ({ id: 'lw', type: 'water', strain: lm, code, generation: 2, count: R.bank.vials, left: 5, banked: '2026-12-20', ...extra });
  const parentVials = vials({ id: 'pw', strain: R.parent.name, code: R.parent.code });
  const plans = (grows, bank = [vials()]) => plannedBatches({ grows, bank }, today);
  const keys = (grows, bank) => plans(grows, bank).map(plan => plan.key).filter(key => key.endsWith(`-${code}`));
  // Its Jar A two months old, with vials of its own: its Jar A round 2, and beside it its restart plate.
  const ours = [kit({ id: 'lk', species: lm }), jar('a', 'jarA', dueA), jar('b', 'jarB', today)];
  assert.deepEqual(keys(ours), [`jarA-${code}`, `clone-${code}`, `cleanup-${code}`, `restart-${code}`]);
  const restart = plans(ours).find(plan => plan.key === `restart-${code}`);
  assert.deepEqual([restart.name, restart.feeds, restart.species, restart.kind, restart.role, restart.count],
    [`${code} restart plate`, `${code} Jar A round 2`, lm, 'plates', 'restart', agarUse.find(row => row.step === 'restart').plates]);
  // Pearl oyster jars, plates, kit and vials never hide its rows, bring them back or add to their rounds.
  const theirs = [
    kit({ id: 'pk', species: R.parent.name }), jar('pa', 'jarA', dueA, R.parent.name), { ...jar('pa2', 'jarA', dueA), species: undefined }, jar('pb', 'jarB', today, R.parent.name),
    batch('Agar plates', { id: 'pc', role: 'clone' }), batch('Agar plates', { id: 'pcu', role: 'cleanup', species: R.parent.name }), batch('Agar plates', { id: 'pr', role: 'restart', species: R.parent.name })
  ];
  assert.deepEqual(keys([...ours, ...theirs], [vials(), parentVials]), keys(ours));
  assert.equal(plans([...ours, ...theirs]).find(plan => plan.key === `jarA-${code}`).name, `${code} Jar A round 2`, 'its jars alone count toward the round');
  assert.deepEqual(keys([kit({ id: 'lk', species: lm }), jar('a', 'jarA', today), jar('b', 'jarB', today), jar('pa', 'jarA', dueA, R.parent.name)]), [`clone-${code}`, `cleanup-${code}`], 'a due Pearl oyster jar brings back none of its rows');
  // With only Pearl oyster vials it has no restart plate, and its own vault waits; its vials hide its vault and not the parent's.
  assert.deepEqual(keys(ours, [parentVials]), [`jarA-${code}`, `clone-${code}`, `cleanup-${code}`, `vault-${code}`]);
  assert.deepEqual(['vault', `vault-${code}`].map(key => plans(ours).some(plan => plan.key === key)), [true, false]);
  // Its restart plate draws only on its own vials, and one open makes way for no other.
  assert.deepEqual(sourceCandidates({ grows: [], bank: [vials(), parentVials] }, { kind: 'plates', role: 'restart', species: lm }).map(entry => entry.id), ['lw']);
  assert.deepEqual(keys([...ours, batch('Agar plates', { id: 'lr', role: 'restart', species: lm })]), [`jarA-${code}`, `clone-${code}`, `cleanup-${code}`]);
});

test('a lion’s mane kit has none of the oyster kit booklet’s windows, saved or live, and the pearl oyster kit keeps them', () => {
  const day = '2027-01-01';
  assert.deepEqual(targetsSnapshot('kit', day, R.second.name), { kind: 'kit', saved: day });
  assert.deepEqual(targetsSnapshot('kit', day, R.parent.name), { kind: 'kit', pinDays: R.kit.pinDays, harvestDays: R.kit.harvestDays, saved: day });
  assert.deepEqual(targetsSnapshot('kit', day), targetsSnapshot('kit', day, R.parent.name), 'a kit with no strain is the parent’s');
  const lionKit = kit({ species: R.second.name, started: day, targets: targetsSnapshot('kit', day, R.second.name) });
  assert.deepEqual([targetsFor(lionKit), targetsFor({ ...lionKit, targets: undefined })], [{ kind: 'kit', saved: day }, { kind: 'kit' }]);
  assert.deepEqual(milestones(lionKit, addDays(day, R.kit.harvestDays[1] + 30)), []);
  assert.equal(statusOf(lionKit, addDays(day, R.kit.harvestDays[1] + 30)).next, null, 'never expected, so never late');
  assert.deepEqual(milestones(kit({ species: R.parent.name, started: day }), day).map(item => item.key), ['pins', 'harvest']);
});

test('sources: each culture’s plates, jars and vault draw only on its own strain, a batch with none counting as the parent’s', () => {
  const lm = R.second.name;
  const plates = (id, role, species) => batch('Agar plates', { id, name: id, role, species, stage: 'Ready' });
  const jarA = (id, species) => batch('Liquid culture jar', { id, name: id, role: 'jarA', species, stage: 'Ready' });
  const grows = [
    kit({ id: 'pk', species: R.parent.name }), kit({ id: 'lk', species: lm }), plates('pc', 'clone', undefined), plates('lc', 'clone', lm),
    plates('pcu', 'cleanup', R.parent.name), plates('lcu', 'cleanup', lm), jarA('pa', undefined), jarA('la', lm)
  ];
  const ids = (target, list = grows) => sourceCandidates({ grows: list }, target).map(item => item.id);
  for (const [species, [kitId, clone, cleanup, jar]] of [[R.parent.name, ['pk', 'pc', 'pcu', 'pa']], [undefined, ['pk', 'pc', 'pcu', 'pa']], [lm, ['lk', 'lc', 'lcu', 'la']]]) {
    assert.deepEqual(ids({ kind: 'plates', role: 'clone', species }), [kitId], String(species));
    assert.deepEqual(ids({ kind: 'plates', role: 'cleanup', species }), [clone], String(species));
    assert.deepEqual(ids({ kind: 'lc', role: 'jarA', species }), [cleanup, clone], String(species));
    assert.deepEqual(ids({ kind: 'lc', role: 'jarB', species }), [jar], String(species));
    assert.deepEqual(ids({ kind: 'vault', species }), [cleanup], String(species));
  }
  // With nothing of its strain on the board, a move has nothing to draw on.
  const lionOnly = grows.filter(grow => grow.species === lm);
  for (const target of [{ kind: 'plates', role: 'clone' }, { kind: 'plates', role: 'cleanup' }, { kind: 'lc', role: 'jarA' }, { kind: 'lc', role: 'jarB' }, { kind: 'vault' }]) {
    assert.deepEqual(ids({ ...target, species: R.parent.name }, lionOnly), [], `${target.kind} ${target.role ?? ''}`);
  }
});

test('strain names match by their letters and digits in any case, script or punctuation, and a name with neither matches only its own text', () => {
  const lm = R.second.name;
  for (const typed of ['Lion’s mane', 'Lion\'s mane', 'lions mane', 'LION\'S  MANE', 'Lion\'s-mane', ' lion‘s mane ', 'Lion\u{2BC}s mane']) {
    assert.ok(sameStrain(typed, lm), typed);
    assert.equal(routeStrain(typed), lm, typed);
  }
  for (const typed of ['Pearl oyster', 'pearl-oyster', 'PEARL_OYSTER', ' pearl  oyster. ']) assert.equal(routeStrain(typed), R.parent.name, typed);
  assert.ok(!sameStrain(R.parent.name, lm));
  // In any script: an accented letter is a letter, composed or not, and other alphabets keep theirs.
  assert.ok(sameStrain('Pleurote en huître', 'PLEUROTE-EN-HUI\u{302}TRE') && !sameStrain('Pleurote en huître', 'pleurote en huitre'));
  assert.ok(sameStrain('ヤマブシタケ', 'ヤマブシ・タケ') && !sameStrain('ヤマブシタケ', 'マイタケ'));
  // A name with no letter or digit is its trimmed lowercase text, so it is never the batch with no strain.
  assert.equal(strainKey(' ?? '), '??');
  assert.ok(sameStrain('??', ' ?? ') && !sameStrain('??', '?') && !sameStrain('??', '') && !sameStrain('??', undefined));
  assert.ok(needsChoice([{ species: '??' }, { species: undefined }]));
  // An empty name, or one of spaces, is no strain.
  assert.equal(strainKey(undefined), '');
  assert.ok(sameStrain('', undefined) && sameStrain('  ', null) && !sameStrain('', R.parent.name));
  // Saved from a form, any other strain is kept as typed, trimmed.
  assert.deepEqual(['  Blue oyster ', 'Lion’s mane 2', '??', '  '].map(routeStrain), ['Blue oyster', 'Lion’s mane 2', '??', '']);
});

test('a restart plate expects to grow clean for Jar A by the weeks a vault plug may take, due from that day and never early or late', () => {
  const plated = '2027-06-01';
  const plate = batch('Agar plates', { role: 'restart', started: plated });
  const by = addDays(plated, R.bank.reviveWeeks * 7);
  const [revive] = milestones(plate, plated);
  assert.deepEqual([revive.key, revive.label, revive.from, revive.to, revive.byEye, revive.by, revive.timing], ['revive', 'Grown clean for Jar A', by, by, true, true, '']);
  assert.deepEqual([addDays(by, -1), by, addDays(by, 90)].map(day => statusOf(plate, day).next.timing), ['', 'due', 'due']);
  assert.equal(milestones({ ...plate, stage: 'Ready', ready: addDays(plated, 4) }, addDays(plated, 5))[0].timing, '', 'never early');
  // It reads "by" its date, or "within" its weeks before it is plated.
  assert.equal(whenText(revive), `by ${displayDate(by)}`);
  assert.equal(expectText({ ...revive, timing: '' }), `grown clean for Jar A by ${displayDate(by)}`);
  assert.equal(spanText(milestones({ ...plate, started: '' }, plated)[0]), `within ${R.bank.reviveWeeks} weeks of plating`);
  assert.equal(targetsSnapshot('plates', plated).reviveWeeks, R.bank.reviveWeeks);
});

test('the vault is proven the run sheet’s days after banking', () => {
  const task = id => schedule.find(entry => entry.id === id);
  assert.equal(task('prove').after, 'bank');
  assert.equal(proofDate({ banked: '2027-01-10' }), addDays('2027-01-10', task('prove').days));
  assert.equal(proofDate({}), '');
});

test('the Edit form offers each kind its own stages and roles, and keeps the stage a batch is at', () => {
  const culture = ['Prep', 'Colonizing', 'Ready', 'Finished', 'Lost'];
  for (const kind of ['grain', 'lc', 'plates']) assert.deepEqual(stagesFor(kind), culture, kind);
  for (const kind of ['oyster', 'lion']) assert.deepEqual(stagesFor(kind), ['Prep', 'Colonizing', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost'], kind);
  assert.deepEqual(stagesFor('kit'), ['Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost']);
  assert.deepEqual(stagesFor('other'), stages.filter(stage => stage !== 'Grain bag'));
  // The stage a batch is at stays in its list, in the stored order, and 'Grain bag' is offered only to a batch at it.
  assert.deepEqual(stagesFor('oyster', 'Grain bag'), ['Prep', 'Grain bag', 'Colonizing', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost']);
  assert.deepEqual(stagesFor('kit', 'Colonizing'), ['Colonizing', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost']);
  assert.ok(!stagesFor('grain').includes('Grain bag'));
  assert.deepEqual(kindRoles, { lc: ['jarA', 'jarB'], plates: ['clone', 'cleanup', 'restart'] });
});

test('a broth jar checks its broth clear a few days after it is made, is ready in the broth’s days, and is replaced in its role’s months', () => {
  const made = '2027-01-10';
  const prep = batch('Liquid culture jar', { role: 'jarB', stage: 'Prep', started: made, prepared: made });
  const [control, ready, replace] = milestones(prep, '2027-01-11');
  assert.deepEqual([control.key, control.from, control.byEye, control.timing], ['control', addDays(made, R.broth.clearCheckDays), true, '']);
  assert.deepEqual([ready.from, replace.from], ['', '']);
  // Judged by eye: due from its day on, never late; inoculating records it with the day it was inoculated.
  assert.equal(statusOf(prep, addDays(made, 30)).next.timing, 'due');
  const inoculated = { ...prep, stage: 'Colonizing', started: '2027-01-14' };
  const list = milestones(inoculated, '2027-01-15');
  assert.deepEqual([list[0].recorded, list[0].timing], [{ date: '2027-01-14' }, '']);
  // Inoculated before its day, the check was skipped: early, and only then.
  const skipped = milestones({ ...prep, stage: 'Colonizing', started: addDays(made, R.broth.clearCheckDays - 1) }, '2027-01-15')[0];
  assert.deepEqual([skipped.recorded.date, skipped.timing, skipped.early], [addDays(made, R.broth.clearCheckDays - 1), 'early', 'check skipped']);
  assert.equal(milestones({ ...prep, stage: 'Colonizing', started: addDays(made, R.broth.clearCheckDays) }, '2027-01-15')[0].timing, '');
  assert.deepEqual([list[1].from, list[1].to], rangeOf(R.broth.growDays).map(days => addDays('2027-01-14', days)));
  assert.equal(list[2].label, 'New Jar B');
  assert.deepEqual([list[2].from, list[2].to], rangeOf(R.working.jarBMonths).map(months => addMonths('2027-01-14', months)));
  assert.equal(statusOf(inoculated, addDays('2027-01-14', rangeOf(R.broth.growDays)[1] + 1)).next.timing, 'late', 'a jar that hasn’t grown is late');
  // Jar A restarts from the vault in its own months; a jar with no role has no replacement window.
  const jarA = milestones({ ...inoculated, role: 'jarA' }, '2027-01-15')[2];
  assert.deepEqual([jarA.label, jarA.to], ['Restart from the vault', addMonths('2027-01-14', rangeOf(R.working.jarAMonths)[1])]);
  assert.deepEqual(milestones({ ...inoculated, role: undefined }, '2027-01-15').map(item => item.key), ['control', 'ready']);
  // Marking it ready records it, and what is next is its replacement.
  const readyJar = { ...inoculated, stage: 'Ready', ready: '2027-01-24' };
  assert.equal(statusOf(readyJar, '2027-01-25').next.key, 'replace');
});

test('a lion’s mane jar or restart plate names its own jar and vault in what it expects, and the pearl oyster’s read as they always have', () => {
  const code = R.second.code, started = '2027-01-14';
  const last = (species, method, role) => milestones(batch(method, { role, species, started }), started).at(-1);
  const labels = species => [['Liquid culture jar', 'jarA'], ['Liquid culture jar', 'jarB'], ['Agar plates', 'restart']].map(([method, role]) => last(species, method, role).label);
  for (const species of [R.second.name, 'lion\'s mane', 'LIONS-MANE']) assert.deepEqual(labels(species), [`Restart from the ${code} vault`, `New ${code} Jar B`, `Grown clean for ${code} Jar A`], species);
  for (const species of [R.parent.name, undefined, 'Blue oyster']) assert.deepEqual(labels(species), ['Restart from the vault', 'New Jar B', 'Grown clean for Jar A'], String(species));
  // In a line only the first letter is lowered, so the code reads as it is.
  assert.ok(expectText({ ...last(R.second.name, 'Liquid culture jar', 'jarB'), timing: '' }).startsWith(`new ${code} Jar B expected `));
  assert.equal(expectText({ ...last(R.second.name, 'Agar plates', 'restart'), timing: '' }), `grown clean for ${code} Jar A by ${displayDate(addDays(started, R.bank.reviveWeeks * 7))}`);
});

test('clone plates expect the clean-up transfer and clean-up plates banking, each about the run sheet’s days later and never late', () => {
  const gap = id => schedule.find(task => task.id === id).days;
  const clone = batch('Agar plates', { role: 'clone', started: '2027-01-10' });
  const [transfer] = milestones(clone, '2027-01-11');
  assert.deepEqual([transfer.key, transfer.label, transfer.from, transfer.to, transfer.byEye], ['cleanup', 'Ready for the clean-up transfer', addDays('2027-01-10', gap('cleanup')), addDays('2027-01-10', gap('cleanup')), true]);
  assert.equal(statusOf(clone, addDays('2027-01-10', 60)).next.timing, 'due');
  assert.equal(statusOf({ ...clone, stage: 'Ready', ready: '2027-01-16' }, '2027-01-20').next, null);
  const [bank] = milestones(batch('Agar plates', { role: 'cleanup', started: '2027-01-17' }), '2027-01-18');
  assert.deepEqual([bank.key, bank.label, bank.from], ['bank', 'Ready to bank', addDays('2027-01-17', gap('bank'))]);
  // A dish with no role on the route is grown out in the days a clean-up plate takes.
  const [grown] = milestones(batch('Agar plates', { started: '2027-01-17' }), '2027-01-18');
  assert.deepEqual([grown.key, grown.label, grown.from, grown.byEye], ['grown', 'Grown out', addDays('2027-01-17', gap('bank')), true]);
});

test('sources: plates draw from the kit, then the clone plates; Jar A from plates other than the clone plates, Jar B from Jar A; the vault from the clean-up plates', () => {
  const plates = (id, role, extra) => batch('Agar plates', { id, name: id, role, species: R.parent.name, ...extra });
  const grows = [
    kit({ id: 'old-kit', started: '2026-12-01', stage: 'Finished' }), kit({ id: 'kit', started: '2026-12-09' }),
    plates('clone', 'clone', { stage: 'Ready', started: '2027-01-01' }), plates('cleanup', 'cleanup', { started: '2026-12-20' }), plates('restart', undefined, { started: '2026-12-25', stage: 'Lost' }),
    batch('Liquid culture jar', { id: 'jar-a', role: 'jarA', stage: 'Ready' })
  ];
  const ids = target => sourceCandidates({ grows }, target).map(item => item.id);
  assert.deepEqual(ids({ kind: 'plates', role: 'clone' }), ['kit'], 'the running kit');
  assert.deepEqual(ids({ kind: 'plates', role: 'cleanup' }), ['clone']);
  assert.deepEqual(ids({ kind: 'lc', role: 'jarA' }), ['cleanup', 'clone'], 'clone plates last, even when ready');
  assert.deepEqual(ids({ kind: 'lc', role: 'jarB' }), ['jar-a']);
  assert.deepEqual(ids({ kind: 'vault' }), ['cleanup']);
  // With the kit finished, the newest kit still counts for cloning; with no clean-up plates, the vault takes any open plates.
  const finished = grows.map(grow => grow.id === 'kit' ? { ...grow, stage: 'Finished' } : grow);
  assert.deepEqual(sourceCandidates({ grows: finished }, { kind: 'plates', role: 'clone' }).map(item => item.id), ['kit']);
  assert.deepEqual(sourceCandidates({ grows: grows.filter(grow => grow.id !== 'cleanup') }, { kind: 'vault' }).map(item => item.id), ['clone']);
  // A later Jar A: a restart plate first, then the clean-up plates, then any other, the clone plates last, ready first
  // within each.
  const later = [...grows, plates('plain', undefined, { stage: 'Ready', started: '2026-12-26' }), plates('plain-new', undefined, { started: '2027-01-03' }), plates('restart-plate', 'restart', { started: '2027-01-02' })];
  assert.deepEqual(sourceCandidates({ grows: later }, { kind: 'lc', role: 'jarA' }).map(item => item.id), ['restart-plate', 'cleanup', 'plain', 'plain-new', 'clone']);
});

test('sources: nothing still in prep is ever a source, and Jar B takes a ready Jar A first', () => {
  const jar = (id, role, stage, extra) => batch('Liquid culture jar', { id, name: id, role, stage, species: R.parent.name, ...extra });
  const ids = (grows, target) => sourceCandidates({ grows }, target).map(item => item.id);
  // Jar A in prep is broth with nothing in it yet.
  assert.deepEqual(ids([jar('a', 'jarA', 'Prep')], { kind: 'lc', role: 'jarB' }), []);
  assert.deepEqual(ids([jar('a', 'jarA', 'Prep'), jar('growing', 'jarA', 'Colonizing', { started: '2027-02-01' }), jar('ready', 'jarA', 'Ready', { started: '2027-01-01' })], { kind: 'lc', role: 'jarB' }), ['ready', 'growing']);
  // Nor are a jar, plates or grain in prep, for grain, Jar A or a bucket.
  assert.deepEqual(ids([jar('b', 'jarB', 'Prep')], { kind: 'grain', species: R.parent.name }), []);
  assert.deepEqual(ids([batch('Agar plates', { id: 'p', role: 'cleanup', stage: 'Prep' })], { kind: 'lc', role: 'jarA' }), []);
  assert.deepEqual(ids([batch('Grain bag', { id: 'g', bucket: S.buckets[0], stage: 'Prep' })], { kind: 'oyster', bucket: S.buckets[0], species: R.parent.name }), []);
});

/* ---------- Containers, labels and dates the board shows ---------- */
test('grain is shaken once, about a third white: due in the guide’s days from inoculating, never late, and passed over once shaken, fully white or past', () => {
  const started = '2027-01-11', [first, last] = R.grain.shakeDays.map(days => addDays(started, days));
  const grain = extra => batch('Grain bag', { started, ...extra });
  const [shake] = milestones(grain(), started);
  assert.deepEqual([shake.key, shake.from, shake.to, shake.optional, shake.recorded], ['shake', first, last, true, null]);
  const next = (extra, day) => { const { next: item } = statusOf(grain(extra), day); return [item?.key, item?.timing]; };
  assert.deepEqual(next({}, addDays(started, 3)), ['shake', ''], 'the shake comes first');
  assert.deepEqual(next({}, first), ['shake', 'due']);
  assert.deepEqual(next({}, last), ['shake', 'due']);
  // Its window over with nothing recorded, the grain's own date is what counts: a missed shake isn't late.
  assert.equal(next({}, addDays(last, 1))[0], 'grain');
  assert.deepEqual(next({ shaken: addDays(started, 6) }, addDays(started, 8)), ['grain', '']);
  assert.deepEqual(milestones(grain({ shaken: addDays(started, 6) }), started)[0].recorded, { date: addDays(started, 6) });
  // It falls inside the weeks the grain takes, so the reminder never comes after the grain should be white.
  assert.ok(first < addDays(started, 7 * rangeOf(R.grain.weeks)[0]) && last <= addDays(started, 7 * rangeOf(R.grain.weeks)[0]));
  assert.deepEqual(targetsSnapshot('grain', started).shakeDays, R.grain.shakeDays);
  assert.notEqual(targetsSnapshot('grain', started).shakeDays, R.grain.shakeDays, 'a copy');
});

test('a batch’s containers each have the tag on their label, the ones out keep their place, and an old batch shows one', () => {
  const tags = grow => unitsOf(grow).map(unit => unit.tag + (unit.state ? ` ${unit.state}` : ''));
  assert.deepEqual(tags(batch('Agar plates', { count: 3 })), ['PL1', 'PL2', 'PL3']);
  assert.deepEqual(tags(batch('Agar plates', { count: 3, out: [{ n: 2, date: '2027-01-05', why: 'lost', cause: 'Green mold' }, { n: 1, date: '2027-01-06', why: 'used' }] })), ['PL1 used', 'PL2 lost', 'PL3']);
  assert.deepEqual(tags(batch('Grain bag', { count: 2, control: true })), ['GR1', 'GR2', 'Control']);
  assert.deepEqual(unitsOf(batch('Grain bag', { count: 1, control: true })).map(unit => unit.n), [1, 0], 'the control is number 0');
  assert.deepEqual(tags(batch('Liquid culture jar', { role: 'jarA' })), ['Jar A']);
  assert.deepEqual(tags(batch('Liquid culture jar')), ['Broth jar']);
  assert.deepEqual(tags(oyster({ name: 'O1 round 2' })), ['O1'], 'a bucket goes by its ID');
  assert.deepEqual(tags(oyster({ name: 'Bag 1', vessel: 'bag' })), ['Bag 1']);
  assert.deepEqual(tags(kit()), ['Kit']);
  // Saved before the planner kept a count, or with one that makes no sense, it shows one.
  for (const count of [undefined, null, 0, -2, 'many']) assert.equal(unitsOf(batch('Agar plates', { count })).length, 1, String(count));
  assert.equal(unitsOf(batch('Agar plates', { count: 5000 })).length, 99);
});

test('a container’s label has its culture, P number, tag and date as the bench cards write it, and a jar, bucket or bag leads with its own name', () => {
  const state = { grows: [], bank: [] }, label = (grow, i = 0) => labelText(state, grow, unitsOf(grow)[i]);
  const code = R.parent.code, on = '2026-12-20', of = { species: R.parent.name, started: on };
  assert.equal(label(batch('Agar plates', { ...of, count: 2, passage: 1 }), 1), `${code} · P1 · PL2 · ${on}`);
  assert.equal(label(batch('Grain bag', { ...of, count: 1, passage: 5, control: true })), `${code} · P5 · GR1 · ${on}`);
  assert.equal(label(batch('Grain bag', { ...of, count: 1, passage: 5, control: true }), 1), `${code} · P5 · Control · ${on}`);
  assert.equal(label(batch('Liquid culture jar', { ...of, role: 'jarB', passage: 4 })), `Jar B · ${code} · P4 · ${on}`);
  assert.equal(label(oyster({ ...of, passage: 5, packed: '2027-01-02' })), `O1 · ${code} · P5 · 2027-01-02`, 'the day it was mixed');
  assert.equal(label(batch('Agar plates', { ...of, species: 'Blue oyster', passage: null })), `PL1 · ${on}`, 'no code or number known, none written');
  assert.equal(tubeLabel({ code, generation: 2, banked: on }, { tag: 'W07' }), `${code} · P2 · W07 · ${on}`);
  // The route's own example label is written the same way.
  const [strain, passage, tag, date] = R.bank.label.split(' · ');
  assert.equal(tubeLabel({ code: strain, generation: Number(passage.slice(1)), banked: date }, { tag }), R.bank.label);
});

test('a vault’s tubes are numbered W01 on, the ones logged by number are out first, and what is left stays the Bank log’s count', () => {
  const tubes = (entry, letter) => tubesOf(entry, letter), out = list => list.filter(tube => tube.state).map(tube => tube.tag + (tube.state === 'lost' ? '!' : ''));
  const full = tubes({ count: R.bank.vials, left: R.bank.vials });
  assert.deepEqual([full.length, full[0].tag, full.at(-1).tag, out(full)], [R.bank.vials, 'W01', `W${R.bank.vials}`, []]);
  assert.deepEqual(tubes({ count: 3, left: 3 }, 'S').map(tube => tube.tag), ['S01', 'S02', 'S03']);
  // Used before the planner kept numbers: the lowest ones, since the route opens them in order.
  assert.deepEqual(out(tubes({ count: 20, left: 17 })), ['W01', 'W02', 'W03']);
  assert.deepEqual(out(tubes({ count: 20, left: 17, used: [{ n: 7, date: '2027-01-02', why: 'lost' }] })), ['W01', 'W02', 'W07!']);
  // The count was put back up in the Bank log: only as many are out as it says.
  assert.deepEqual(out(tubes({ count: 20, left: 19, used: [{ n: 7, date: '', why: 'used' }, { n: 8, date: '', why: 'used' }] })), ['W07']);
  for (const left of [0, -1, undefined, 'none']) assert.equal(out(tubes({ count: 4, left })).length, 4, String(left));
  assert.equal(out(tubes({ count: 4, left: 9 })).length, 0);
  assert.deepEqual(tubes({}), []);
  assert.deepEqual(tubes(undefined), []);
});

test('grain and wood are in jars and buckets unless the batch says bags, and nothing else can be', () => {
  assert.deepEqual([batch('Grain bag'), batch('Grain bag', { vessel: 'bag' }), oyster(), lion({ vessel: 'bag' }), batch('Agar plates', { vessel: 'bag' }), kit({ vessel: 'bag' }), batch('Small test bag'), batch('Outdoor bed or log')].map(vesselOf),
    ['jar', 'bag', 'bucket', 'bag', 'plate', 'kit', 'bag', '']);
  assert.deepEqual([batch('Grain bag'), batch('Grain bag', { vessel: 'bag' }), oyster(), oyster({ vessel: 'bag' }), lion({ vessel: 'bag' }), batch('Small test bag')].map(vesselText),
    ['Grain jars', 'Grain bags', 'Oyster bucket', 'Oyster bag', 'Lion’s mane bag', 'Small test bag']);
});

test('pins that came late move the first pick’s best guess and the flushes after it, and keep it from being late until then', () => {
  const packed = '2027-02-01', [, closes] = weeks(packed, S.flushWeeks[0]);
  const at = (extra, day, key) => milestones(oyster({ packed, ...extra }), day).find(item => item.key === key);
  assert.equal(at({}, packed, 'flush1').guess, '', 'no guess until something is recorded');
  const pins = addDays(closes, 2), guess = addDays(pins, schedule.find(task => task.id === 'pick1').days);
  const late = at({ stage: 'Pinning', pins }, addDays(closes, 3), 'flush1');
  assert.deepEqual([late.guess, late.timing], [guess, 'due'], 'past the handbook’s window, but not past the guess');
  assert.equal(at({ stage: 'Pinning', pins }, addDays(guess, 1), 'flush1').timing, 'late');
  // The second flush follows the first's guess by the handbook's gap, and then its real first pick.
  const gapDays = 7 * (S.flushWeeks[1][0] - S.flushWeeks[0][0]);
  assert.equal(at({ stage: 'Pinning', pins }, pins, 'flush2').guess, addDays(guess, gapDays));
  const picked = addDays(pins, 5);
  assert.equal(at({ stage: 'Fruiting', pins, harvests: [pick(picked, 300, { flush: 1 })] }, picked, 'flush2').guess, addDays(picked, gapDays));
});

test('a row on the board says when its turn comes, from the batch it waits on, and nothing when the board can’t say', () => {
  const today = '2027-01-20', of = { species: R.parent.name };
  const clone = batch('Agar plates', { id: 'c', role: 'clone', started: '2027-01-18', ...of });
  const when = (state, key, plan) => { const found = plannedWhen(state, plan ?? plannedBatches(state, today).find(item => item.key === key), today); return found && [found.date, found.by.id, found.ready]; };
  const gap = id => schedule.find(task => task.id === id).days;
  assert.deepEqual(when({ grows: [clone] }, 'cleanup'), [addDays('2027-01-18', gap('cleanup')), 'c', false]);
  assert.deepEqual(when({ grows: [{ ...clone, stage: 'Ready', ready: '2027-01-19' }] }, 'cleanup'), ['2027-01-19', 'c', true], 'ready from the day it was marked');
  assert.equal(when({ grows: [] }, 'cleanup'), null);
  assert.equal(when({ grows: [{ ...clone, species: R.second.name }] }, 'cleanup'), null, 'another culture’s plates say nothing');
  const cleanup = batch('Agar plates', { id: 'u', role: 'cleanup', started: today, ...of });
  for (const key of ['vault', 'jarA']) assert.deepEqual(when({ grows: [cleanup] }, key), [addDays(today, gap('bank')), 'u', false], key);
  const jarA = batch('Liquid culture jar', { id: 'a', role: 'jarA', started: today, ...of });
  assert.deepEqual(when({ grows: [jarA] }, 'jarB'), [addDays(today, rangeOf(R.broth.growDays)[0]), 'a', false]);
  // Grain waits on Jar B, and a bucket on the grain made for it.
  const jarB = { ...jarA, id: 'b', role: 'jarB', stage: 'Ready', ready: today };
  assert.deepEqual(when({ grows: [jarB] }, '', { kind: 'grain', species: R.parent.name }), [today, 'b', true]);
  const grain = batch('Grain bag', { id: 'g', bucket: S.buckets[0], started: today, ...of });
  assert.deepEqual(when({ grows: [grain] }, S.buckets[0]), [addDays(today, 7 * rangeOf(R.grain.weeks)[0]), 'g', false]);
  assert.deepEqual(when({ grows: [kit({ id: 'k', started: today, ...of })] }, 'clone'), [addDays(today, R.kit.pinDays[0]), 'k', false], 'the first clone waits on the kit’s pins');
});

test('a batch’s timeline runs from the day it began to the end of its next window, or today once that is later, with every place on it', () => {
  const started = '2027-01-01', grain = batch('Grain bag', { started });
  const draw = (grow, day, whole) => timelineOf(grow, statusOf(grow, day), day, whole);
  const line = draw(grain, '2027-01-04');
  assert.deepEqual([line.start, line.end, line.items.map(item => item.key)], [started, addDays(started, R.grain.shakeDays[1]), ['shake']], 'a tile’s bar has only what comes next');
  assert.ok(line.now > 0 && line.now < line.items[0].left && line.items[0].left < line.items[0].right && line.items[0].right <= 100);
  const whole = draw(grain, '2027-01-04', true);
  assert.deepEqual([whole.items.map(item => item.key), whole.end], [['shake', 'grain'], addDays(started, 7 * rangeOf(R.grain.weeks)[1])]);
  // Run past its window, today is the end, and nothing leaves the bar.
  const over = draw(grain, addDays(started, 60));
  assert.equal(over.end, addDays(started, 60));
  for (const item of over.items) for (const place of [item.left, item.right, over.now]) assert.ok(place >= 0 && place <= 100, item.key);
  // A jar's fresh copy is months off, so it stays off the timeline until it is what comes next.
  const jar = extra => batch('Liquid culture jar', { role: 'jarB', started, ...extra });
  assert.ok(!draw(jar(), '2027-01-02', true).items.some(item => item.key === 'replace'));
  assert.ok(draw(jar({ stage: 'Ready', ready: '2027-01-10' }), '2027-01-11', true).items.some(item => item.key === 'replace'));
  // In prep it runs from the day the prep began, and with nothing dated there is none.
  assert.equal(draw(jar({ stage: 'Prep', prepared: '2026-12-30', started: '2026-12-30' }), '2026-12-31').start, '2026-12-30');
  assert.equal(draw(batch('Outdoor bed or log'), '2027-01-04'), null);
  assert.equal(draw(batch('Grain bag', { stage: 'Prep' }), '2027-01-04'), null);
});
