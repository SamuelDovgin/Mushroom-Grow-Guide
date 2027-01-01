import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { addDays, addMonths, currentStage, loopDates, runSheet } from '../calc.js';
import { saveJournal, withDefaults } from '../journal.js';
import { bankAction } from '../bank-log.js';
import { planOf, recipeFor, unitsOf } from '../planner-model.js';
import { addDefaults, addToBoard, applyGrowAction, applyPrepTick, applyTube, applyUnit, nextBagName, undoVault, undoWord } from '../planner-moves.js';
import { shortDate } from '../planner-words.js';
import { applyPlanAction, todayPage } from '../today.js';
import { act, add, put, S, today } from './board.mjs';

const code = R.second.code, lion = R.second.name, oyster = R.parent.name;
const jarsFor = recipeFor({ method: 'Oyster bucket' }).jars;
const day = n => addDays(today, n), short = date => shortDate(date, today);
const grown = (id, name, method, role, extra = {}) => ({ id, name, species: oyster, method, ...(role ? { role } : {}), count: 1, stage: 'Ready', started: day(-20), ready: day(-6), passage: null, harvests: [], ...extra });
const vials = (id, extra = {}) => ({ id, log: [], lastCheck: '', strain: oyster, code: R.parent.code, type: 'water', count: R.bank.vials, left: R.bank.vials, generation: 2, banked: day(-60), location: '', notes: '', ...extra });

/* ---------- Adding ---------- */
test('each form in the Add sheet starts on the route’s next step, so with the last one done you only tap Add', () => {
  const state = withDefaults();
  const start = what => addDefaults(state, what);
  assert.deepEqual([start('kit').strain, start('kit').date], [oyster, today]);
  // Nothing on the board to clone from yet: the clone plates all the same, from something that isn't on it.
  assert.deepEqual([start('dishes').role, start('dishes').count, start('dishes').source], ['clone', R.clone.plates, 'none']);
  const kit = put(state, 'kit');
  assert.equal(start('dishes').source, kit.id);
  const clone = put(state, 'dishes');
  assert.deepEqual([start('dishes').role, start('dishes').count, start('dishes').source], ['cleanup', R.bank.cleanupPlates, clone.id]);
  const cleanup = put(state, 'dishes');
  assert.deepEqual([start('vault').vials, start('vault').slants, start('vault').source], [R.bank.vials, R.bank.slants, cleanup.id]);
  assert.deepEqual([start('broth').role, start('broth').step, start('broth').source], ['jarB', 'prep', 'none']);
  assert.equal(addDefaults(state, 'broth', { role: 'jarA' }).source, cleanup.id);
  const jarA = put(state, 'broth', { role: 'jarA' });
  assert.deepEqual([start('broth').role, start('broth').source], ['jarB', 'none'], 'Jar A has nothing in it yet');
  act(state, jarA, 'inoculated');
  assert.equal(start('broth').source, jarA.id);
  assert.deepEqual([start('grain').bucket, start('grain').count, start('grain').control, start('grain').vessel, start('grain').step], [S.buckets[0], jarsFor, true, 'jar', 'soaking']);
  put(state, 'grain');
  assert.equal(start('grain').bucket, S.buckets[1], 'then grain for the next bucket');
  assert.deepEqual([start('block').name, start('block').vessel, start('block').step, start('block').used], [S.buckets[0], 'bucket', 'heated', true]);
  put(state, 'block');
  assert.equal(start('block').name, S.buckets[1]);
  // A grow bag gets the next number, whatever the handbook's buckets are doing.
  assert.equal(addDefaults(state, 'block', { vessel: 'bag' }).name, 'Bag 1');
  put(state, 'block', { vessel: 'bag' });
  state.grows.push({ ...grown('b7', 'bag 7', 'Oyster bucket'), stage: 'Finished' });
  assert.equal(nextBagName(state), 'Bag 8');
});

test('each kind is saved as the record keeps it, and says what it is and what comes next', () => {
  const state = withDefaults();
  const kit = add(state, 'kit');
  assert.equal(kit.message, `${oyster} kit started today. The run sheet counts from the same day.`);
  assert.deepEqual([kit.grow.method, kit.grow.stage, kit.grow.started, kit.grow.culture, kit.grow.passage, kit.grow.targets.kind], ['Ready-to-fruit kit', 'Pinning', today, `${R.parent.code} · P0 · kit`, 0, 'kit']);
  const clone = add(state, 'dishes');
  assert.equal(clone.message, `Clone plates: ${R.clone.plates} dishes cloned today from ${oyster} kit. They’re P1.`);
  assert.deepEqual([clone.grow.method, clone.grow.role, clone.grow.stage, clone.grow.count, clone.grow.source, clone.grow.passage, clone.grow.species], ['Agar plates', 'clone', 'Colonizing', R.clone.plates, kit.grow.id, 1, oyster]);
  const cleanup = add(state, 'dishes', {}, { count: '1' });
  assert.equal(cleanup.message, 'Clean-up plates: 1 dish transferred today from Clone plates. It’s P2.');
  const jarA = add(state, 'broth', { role: 'jarA' });
  assert.equal(jarA.message, `Jar A: broth made today. Give it ${R.broth.clearCheckDays} days to show it stays clear.`);
  assert.deepEqual([jarA.grow.method, jarA.grow.role, jarA.grow.stage, jarA.grow.started, jarA.grow.prepared, jarA.grow.count, 'source' in jarA.grow], ['Liquid culture jar', 'jarA', 'Prep', today, today, 1, false]);
  const jarB = add(state, 'broth', { role: 'jarB', step: 'inoculated', source: grownJar(state) });
  assert.equal(jarB.message, 'Jar B: inoculated today from Old Jar A.');
  assert.deepEqual([jarB.grow.stage, 'prepared' in jarB.grow, jarB.grow.source], ['Colonizing', false, 'old-a']);
  const grain = add(state, 'grain', { step: 'prep' });
  assert.equal(grain.message, `Grain jar${jarsFor === 1 ? '' : 's'} for ${S.buckets[0]}: prep started today.`);
  assert.deepEqual([grain.grow.method, grain.grow.stage, grain.grow.prepared, grain.grow.bucket, grain.grow.count, grain.grow.control, 'vessel' in grain.grow], ['Grain bag', 'Prep', today, S.buckets[0], jarsFor, true, false]);
  assert.deepEqual(unitsOf(grain.grow).map(unit => unit.tag), [...Array.from({ length: jarsFor }, (_, i) => `GR${i + 1}`), 'Control']);
  const [from, to] = R.grain.shakeDays.map(n => short(day(n)));
  const bags = add(state, 'grain', { vessel: 'bag', step: 'inoculated', source: 'old-a' }, { count: '2', control: false, bucket: '' });
  assert.equal(bags.message, `Grain bags: inoculated today from Old Jar A. Shake it once, about ${from} to ${to}.`);
  assert.deepEqual([bags.grow.vessel, bags.grow.count, 'control' in bags.grow, 'bucket' in bags.grow], ['bag', 2, false, false]);
  const bucket = add(state, 'block');
  assert.equal(bucket.message, `${S.buckets[0]}: pellets heated today. Mix in the spawn once they’re cool all through.`);
  assert.deepEqual([bucket.grow.method, bucket.grow.stage, bucket.grow.started, bucket.grow.prepared, bucket.grow.packed, bucket.grow.dry], ['Oyster bucket', 'Prep', today, today, '', null]);
  const bag = add(state, 'block', { vessel: 'bag', step: 'packed' }, { source: 'none', dry: '900', date: day(-3) });
  assert.equal(bag.message, `Bag 1: spawn mixed in ${short(day(-3))}. It’s colonizing now.`);
  assert.deepEqual([bag.grow.vessel, bag.grow.stage, bag.grow.packed, 'prepared' in bag.grow, bag.grow.dry], ['bag', 'Colonizing', day(-3), false, 900]);
  // Each is new at the top of the record, with the day's undo.
  assert.equal(state.grows[0], bag.grow);
  assert.deepEqual([bag.grow.undo, bucket.grow.undo], [{ action: 'add', date: today }, { action: 'add', date: today }]);
});
// A Jar A from before, grown, with no P number written down.
function grownJar(state) {
  state.grows.push(grown('old-a', 'Old Jar A', 'Liquid culture jar', 'jarA'));
  return 'old-a';
}

test('what can’t be right is refused with the field to fix, and nothing is saved', () => {
  const state = withDefaults();
  const refused = (what, over, field, words) => {
    const before = structuredClone(state);
    const { error, field: at } = add(state, what, {}, over);
    assert.equal(at, field, `${what} ${JSON.stringify(over)}`);
    assert.match(error, words);
    assert.deepEqual(state, before, 'nothing changed');
  };
  for (const date of [day(1), 'soon', '2026-13-40']) refused('dishes', { date }, 'date', /on or before today/);
  for (const count of ['0', '1.5', '100', '', 'two']) refused('dishes', { count }, 'count', /whole number from 1 to 99/);
  refused('kit', { strain: 'other', strainOther: '  ' }, 'strainOther', /strain’s name/);
  refused('vault', { vials: '0', slants: '' }, 'vials', /how many vials or slants/);
  refused('vault', { vials: '-2' }, 'vials', /whole number/);
  refused('block', { name: ' ' }, 'name', /Give the bucket a name/);
  refused('block', { dry: '-5' }, 'dry', /dry pellets in grams/);
  refused('nothing', {}, 'what', /Choose what to add/);
  // A name is one bucket's: the one already running keeps it, however it is typed.
  put(state, 'block');
  for (const name of ['O1', ' o1 ', 'O1 again']) refused('block', { name }, 'name', /^O1 is already on the board/);
  put(state, 'block', { vessel: 'bag' }, { name: 'Shelf bag' });
  refused('block', { name: 'shelf BAG' }, 'name', /^Shelf bag is already on the board/);
});

test('a bucket or jar that comes round again is named for its round, and a second set of dishes too', () => {
  const state = withDefaults();
  const first = put(state, 'block');
  act(state, first, 'finish');
  assert.equal(addDefaults(state, 'block', { bucket: S.buckets[0] }).name, `${S.buckets[0]} round 2`);
  const grain = put(state, 'grain', { bucket: S.buckets[0] });
  assert.equal(grain.name, `Grain jar${jarsFor === 1 ? '' : 's'} for ${S.buckets[0]} round 2`);
  assert.equal(put(state, 'block', { bucket: S.buckets[0] }).name, `${S.buckets[0]} round 2`);
  assert.deepEqual([put(state, 'broth', { role: 'jarB' }).name, put(state, 'broth', { role: 'jarB' }).name], ['Jar B', 'Jar B round 2']);
  assert.deepEqual([put(state, 'dishes', { role: '' }).name, put(state, 'dishes', { role: '' }).name], ['Petri dishes', 'Petri dishes round 2']);
});

test('a kit starts the run sheet’s clock, or starts on the day the clock says it came; the second culture’s leaves it alone', () => {
  const stopped = withDefaults();
  put(stopped, 'kit', {}, { date: day(-3) });
  assert.equal(stopped.plan.arrival, day(-3));
  const running = withDefaults();
  applyPlanAction(running, { arrival: day(-2) });
  const { message, grow } = add(running, 'kit');
  assert.deepEqual([grow.started, message, running.plan.arrival], [day(-2), `${oyster} kit started ${short(day(-2))}.`, day(-2)]);
  // A kit due later starts today and leaves the clock's date alone.
  const early = withDefaults();
  applyPlanAction(early, { arrival: day(3) });
  assert.deepEqual([put(early, 'kit').started, early.plan.arrival], [today, day(3)]);
  for (const arrival of ['', day(-2), day(3)]) {
    const state = withDefaults();
    if (arrival) applyPlanAction(state, { arrival });
    const plan = structuredClone(state.plan), kit = add(state, 'kit', { strain: lion });
    assert.deepEqual([kit.grow.name, kit.grow.species, kit.grow.started, kit.grow.culture, kit.grow.targets], [`${lion} kit`, lion, today, `${code} · P0 · kit`, { kind: 'kit', saved: today }]);
    assert.equal(kit.message, `${lion} kit started today.`);
    assert.deepEqual(state.plan, plan);
  }
});

test('banking day saves the vials and slants as two Bank log entries, cut from the clean-up plates', () => {
  const state = withDefaults();
  state.grows.push(grown('cu', 'Clean-up plates', 'Agar plates', 'cleanup', { passage: 2, stage: 'Colonizing', ready: undefined }));
  const { message, id } = add(state, 'vault', {}, { location: ' Fridge door ' });
  const [water, slant] = state.bank;
  assert.equal(message, `Banked today: ${R.bank.vials} vault vials and ${R.bank.slants} backup slants from Clean-up plates, at P2.`);
  assert.equal(id, `vault-${water.id}`);
  assert.deepEqual([water.type, water.count, water.left, water.generation, water.code, water.strain, water.banked, water.source, water.location, water.log],
    ['water', R.bank.vials, R.bank.vials, 2, R.parent.code, oyster, today, 'cu', 'Fridge door', [{ date: today, text: `Banked ${R.bank.vials} containers` }]]);
  assert.deepEqual([slant.type, slant.count, slant.left, slant.source], ['slant', R.bank.slants, R.bank.slants, 'cu']);
  // Cutting plugs from them shows they had grown, and undoing it puts everything back.
  assert.deepEqual([state.grows[0].stage, state.grows[0].ready], ['Ready', today]);
  assert.equal(undoVault(state, water.id)[0], `Took ${R.parent.code} vault vials off the board. Clean-up plates is back to growing.`);
  assert.deepEqual([state.bank, state.grows[0].stage, 'ready' in state.grows[0]], [[], 'Colonizing', false]);
  // Vials alone, with nothing on the board to cut them from, are P2, as the route has them.
  const alone = withDefaults();
  assert.equal(add(alone, 'vault', {}, { slants: '0', vials: '6' }).message, 'Banked today: 6 vault vials, at P2.');
  assert.deepEqual(alone.bank.map(entry => [entry.count, entry.generation, 'source' in entry]), [[6, 2, false]]);
  assert.deepEqual(undoVault(alone, 'gone'), ['', '']);
});

test('undoing an add takes it off again and puts back whatever it was made from, the same day only', () => {
  const state = withDefaults();
  const before = structuredClone({ grows: state.grows, plan: state.plan });
  const kit = put(state, 'kit');
  assert.deepEqual(applyGrowAction(state, { id: kit.id, action: 'undo' }), [`Took ${oyster} kit off the board.`, '']);
  assert.deepEqual({ grows: state.grows, plan: state.plan }, before, 'and the clock it started');
  // Dishes from a vial put the vial back.
  state.bank.push(vials('v1'));
  const plate = add(state, 'dishes', { role: 'restart', source: 'v1', tube: 4 });
  assert.equal(plate.message, `Restart plate: 1 dish plated today from ${R.parent.code} · P2 · W04. It’s P3.`);
  assert.deepEqual([plate.grow.source, plate.grow.passage, state.bank[0].left, state.bank[0].used], ['v1', 3, R.bank.vials - 1, [{ n: 4, date: today, why: 'plate' }]]);
  assert.equal(act(state, plate.grow, 'undo'), 'Took Restart plate off the board. W04 is back in the vault.');
  assert.deepEqual([state.bank[0].left, state.bank[0].used], [R.bank.vials, []]);
  // Grain already inoculated puts its jar back to growing; a bucket already mixed puts its grain back to ready.
  state.grows.push(grown('jb', 'Jar B', 'Liquid culture jar', 'jarB', { stage: 'Colonizing', ready: undefined, passage: 4 }));
  const grain = add(state, 'grain', { step: 'inoculated', source: 'jb' });
  assert.deepEqual([grain.grow.passage, state.grows.find(grow => grow.id === 'jb').stage], [5, 'Ready']);
  assert.match(act(state, grain.grow, 'undo'), /off the board\. Jar B is back to growing\.$/);
  state.grows.push(grown('gr', 'Grain jar for O1', 'Grain bag', '', { bucket: 'O1', passage: 5 }));
  const mixed = add(state, 'block', { step: 'packed', source: 'gr' });
  assert.equal(mixed.message, 'O1: spawn mixed in today from Grain jar for O1, now used up. It’s colonizing now.');
  assert.deepEqual([mixed.grow.passage, state.grows.find(grow => grow.id === 'gr').stage], [5, 'Finished']);
  assert.equal(act(state, mixed.grow, 'undo'), 'Took O1 off the board. Grain jar for O1 is back to ready.');
  // Tomorrow it stays.
  const late = put(state, 'dishes', { role: 'clone' });
  late.undo.date = day(-1);
  assert.deepEqual(applyGrowAction(state, { id: late.id, action: 'undo' }), ['', '']);
});

/* ---------- Moving on ---------- */
test('a bucket goes from cooling to its last flush a tap at a time, and the day’s last step can be undone', () => {
  const state = withDefaults(), o1 = put(state, 'block');
  const [message, id] = applyGrowAction(state, { id: o1.id, action: 'packed', from: 'none' });
  assert.equal(message, 'O1: spawn mixed in today. It’s colonizing now. It isn’t traced to anything yet: set Made from under Edit if you want it to be.');
  assert.deepEqual([id, o1.stage, o1.packed, 'source' in o1], [o1.id, 'Colonizing', today, false]);
  assert.equal(act(state, o1, 'undo'), 'Undid spawn mixed in on O1. It’s back to prep.');
  assert.deepEqual([o1.stage, o1.packed, 'undo' in o1], ['Prep', '', false]);
  act(state, o1, 'packed');
  assert.equal(act(state, o1, 'pins'), 'O1: pins today.');
  assert.deepEqual([o1.stage, o1.pins], ['Pinning', today]);
  assert.equal(saveJournal(state, { form: 'harvest', id: o1.id, values: { date: today, weight: '420', flush: '1', note: ' First cluster ' } }), 'Harvest saved.');
  assert.deepEqual([o1.stage, 'undo' in o1, o1.harvests[0].note], ['Fruiting', false, 'First cluster']);
  assert.equal(act(state, o1, 'rest'), 'O1: flush 1 is over. It’s resting now.');
  assert.equal(act(state, o1, 'soak'), 'O1: soaked today.');
  // New pins keep the first pins' date.
  o1.pins = day(-10);
  assert.equal(act(state, o1, 'pins'), 'O1: pinning again, seen today.');
  assert.deepEqual([o1.stage, o1.pins, o1.events], ['Pinning', day(-10), ['rest', 'soak', 'pins'].map(what => ({ date: today, what }))]);
  assert.equal(act(state, o1, 'undo'), 'Undid pins on O1. It’s back to resting.');
  assert.deepEqual([o1.stage, o1.pins, o1.events.length], ['Resting', day(-10), 2]);
  // A pick moves a resting batch back to fruiting.
  saveJournal(state, { form: 'harvest', id: o1.id, values: { date: today, weight: '90', flush: '2', note: '' } });
  assert.deepEqual([o1.stage, 'note' in o1.harvests[1]], ['Fruiting', false]);
  assert.equal(act(state, o1, 'finish'), 'O1: finished today. It’s in History.');
  assert.deepEqual([o1.stage, o1.closed], ['Finished', today]);
  assert.equal(act(state, o1, 'undo'), 'Undid finished on O1. It’s back to fruiting.');
  assert.deepEqual([o1.stage, 'closed' in o1], ['Fruiting', false]);
  // A step that doesn't fit where it is changes nothing, as on a page left open since.
  for (const move of [{ id: o1.id, action: 'packed' }, { id: o1.id, action: 'soak' }, { id: o1.id, action: 'nonsense' }, { id: 'gone', action: 'pins' }, { id: o1.id, action: 'undo' }]) assert.deepEqual(applyGrowAction(state, move), ['', ''], JSON.stringify(move));
});

test('a step can be entered for the day it happened, never before what came before it or after today', () => {
  const state = withDefaults();
  const o1 = put(state, 'block', {}, { date: day(-6) });
  assert.deepEqual(applyGrowAction(state, { id: o1.id, action: 'packed', date: day(-7) }), [`That’s before O1 got that far, on ${short(day(-6))}. Pick a later date.`, o1.id, 'date']);
  for (const date of [day(1), 'yesterday']) assert.deepEqual(applyGrowAction(state, { id: o1.id, action: 'packed', date }), ['Enter a date on or before today.', o1.id, 'date']);
  assert.equal(o1.stage, 'Prep', 'nothing moved');
  assert.match(act(state, o1, 'packed', { date: day(-5) }), new RegExp(`^O1: spawn mixed in ${short(day(-5))}\\.`));
  assert.equal(o1.packed, day(-5));
  assert.equal(act(state, o1, 'pins', { date: day(-6) }), `That’s before O1 got that far, on ${short(day(-5))}. Pick a later date.`);
  act(state, o1, 'pins', { date: day(-1) });
  assert.equal(o1.pins, day(-1));
});

test('grain is inoculated, shaken, white and mixed in, and mixing it in uses it up until undo puts both back', () => {
  const state = withDefaults();
  state.grows.push(grown('jb', 'Jar B', 'Liquid culture jar', 'jarB', { passage: 4 }), grown('ja', 'Jar A', 'Liquid culture jar', 'jarA', { passage: 3 }), grown('growing', 'Jar B round 2', 'Liquid culture jar', 'jarB', { passage: 4, stage: 'Colonizing', ready: undefined }));
  const grain = put(state, 'grain', { step: 'prep' }), name = grain.name;
  // From a ready Jar B before Jar A, with its strain and the next P number.
  assert.equal(act(state, grain, 'inoculated'), `${name}: inoculated today from Jar B, so it’s P5.`);
  assert.deepEqual([grain.stage, grain.started, grain.prepared, grain.source, grain.passage], ['Colonizing', today, today, 'jb', 5]);
  assert.equal(state.grows.find(grow => grow.id === 'jb').stage, 'Ready', 'the jar has more in it');
  assert.equal(act(state, grain, 'undo'), `Undid inoculated on ${name}. It’s back to prep.`);
  assert.deepEqual([grain.stage, 'source' in grain, grain.passage], ['Prep', false, null]);
  state.grows.find(grow => grow.id === 'jb').stage = 'Finished';
  act(state, grain, 'inoculated');
  assert.deepEqual([grain.source, grain.passage], ['ja', 4], 'with Jar B used up, Jar A stands in');
  assert.equal(act(state, grain, 'shaken'), `${name}: shaken today. The white recovers in a few days.`);
  assert.deepEqual([grain.shaken, grain.stage], [today, 'Colonizing']);
  assert.equal(act(state, grain, 'shaken'), '', 'once');
  assert.equal(act(state, grain, 'ready'), `${name}: fully white today. It’s ready to mix into O1.`);
  assert.deepEqual([grain.stage, grain.ready, undoWord(grain, 'ready')], ['Ready', today, 'fully white']);
  // Mixed into the bucket it was made for: its source, its P number, and used up.
  const o1 = put(state, 'block');
  assert.equal(act(state, o1, 'packed'), `O1: spawn mixed in today from ${name}, now used up. It’s colonizing now.`);
  assert.deepEqual([o1.source, o1.passage, grain.stage, grain.closed, 'undo' in grain], [grain.id, 4, 'Finished', today, false]);
  assert.equal(act(state, o1, 'undo'), `Undid spawn mixed in on O1. It’s back to prep. ${name} is back to ready.`);
  assert.deepEqual([o1.stage, o1.packed, 'source' in o1, o1.passage, grain.stage, 'closed' in grain, grain.undo?.action], ['Prep', '', false, null, 'Ready', false, 'ready']);
  // Changed since, the grain is left alone.
  act(state, o1, 'packed');
  grain.stage = 'Lost';
  act(state, o1, 'undo');
  assert.equal(grain.stage, 'Lost');
  // Some left over: it stays on the board. Mixed in before it was marked white, it had plainly got there.
  grain.stage = 'Colonizing';
  delete grain.ready;
  act(state, o1, 'packed', { used: false });
  assert.deepEqual([grain.stage, grain.ready], ['Ready', today]);
});

test('mixing in takes the grain made for that bucket, then spare grain of its strain, and a jar of liquid culture is never used up by it', () => {
  const load = (id, extra) => grown(id, `Grain ${id}`, 'Grain bag', '', { passage: 5, ...extra });
  const state = withDefaults({ version: 1, grows: [load('spare'), load('mine', { bucket: 'O1' }), load('theirs', { bucket: 'O2' }), load('lm', { species: lion }), grown('jb', 'Jar B', 'Liquid culture jar', 'jarB', { passage: 4 })] });
  const stage = id => state.grows.find(grow => grow.id === id).stage;
  const o1 = put(state, 'block');
  act(state, o1, 'packed');
  assert.deepEqual([o1.source, stage('mine')], ['mine', 'Finished']);
  act(state, o1, 'undo');
  state.grows.find(grow => grow.id === 'mine').stage = 'Lost';
  act(state, o1, 'packed');
  assert.deepEqual([o1.source, stage('spare')], ['spare', 'Ready'], 'spare grain is left for the next bucket unless you say it is gone');
  act(state, o1, 'undo');
  act(state, o1, 'packed', { from: 'spare', used: true });
  assert.equal(stage('spare'), 'Finished');
  act(state, o1, 'undo');
  // Broth straight into the wood: the jar still has some.
  assert.equal(act(state, o1, 'packed', { from: 'jb', used: true }), 'O1: spawn mixed in today from Jar B. It’s colonizing now.');
  assert.deepEqual([o1.source, stage('jb')], ['jb', 'Ready']);
  const bag = add(state, 'block', { vessel: 'bag', step: 'packed', source: 'jb' }, { used: true });
  assert.deepEqual([bag.grow.source, stage('jb')], ['jb', 'Ready']);
});

test('a step asks what it was made from only when the choices are of more than one strain, and takes the one you choose', () => {
  const load = (id, species) => grown(id, `Grain ${id}`, 'Grain bag', '', { species, bucket: 'O1', passage: 5 });
  const state = withDefaults({ version: 1, grows: [load('x', oyster), load('y', lion)] });
  const o1 = put(state, 'block');
  assert.deepEqual(applyGrowAction(state, { id: o1.id, action: 'packed' }), ['Choose what O1 was made from.', o1.id, 'from']);
  assert.equal(o1.stage, 'Prep', 'nothing moved');
  act(state, o1, 'packed', { from: 'y' });
  assert.deepEqual([o1.source, o1.species, state.grows.find(grow => grow.id === 'y').stage, state.grows.find(grow => grow.id === 'x').stage], ['y', lion, 'Finished', 'Ready']);
});

test('Jar A and Jar B: broth, inoculated, ready, and the message says when an older jar can go', () => {
  const state = withDefaults();
  state.grows.push(grown('cu', 'Clean-up plates', 'Agar plates', 'cleanup', { passage: 2 }));
  const jarA = put(state, 'broth', { role: 'jarA' }, { date: day(-4) }), jarB = put(state, 'broth');
  assert.deepEqual([jarA.name, jarA.prepared, jarB.name], ['Jar A', day(-4), 'Jar B']);
  // Broth with nothing in it isn't a source.
  assert.match(act(state, jarB, 'inoculated'), /^Jar B: inoculated today\. It isn’t traced to anything yet/);
  act(state, jarB, 'undo');
  assert.equal(act(state, jarA, 'inoculated', { date: day(-1) }), `Jar A: inoculated ${short(day(-1))} from Clean-up plates, so it’s P3.`);
  assert.deepEqual([jarA.stage, jarA.prepared, jarA.started, jarA.source, jarA.passage], ['Colonizing', day(-4), day(-1), 'cu', 3]);
  assert.equal(act(state, jarA, 'ready'), 'Jar A: ready today.');
  assert.equal(act(state, jarB, 'inoculated'), 'Jar B: inoculated today from Jar A, so it’s P4.');
  act(state, jarB, 'ready');
  jarA.started = jarB.started = addMonths(today, -3);
  const fresh = put(state, 'broth', { role: 'jarB', step: 'inoculated' });
  assert.equal(fresh.name, 'Jar B round 2');
  assert.equal(act(state, fresh, 'ready'), 'Jar B round 2: ready today. Mark Jar B used up when you retire it.');
  assert.equal(act(state, jarB, 'finish'), 'Jar B: used up today. It’s in History.');
  act(state, fresh, 'undo');
  assert.equal(act(state, fresh, 'ready'), 'Jar B round 2: ready today.');
});

test('broth follows the numbered vault source in both workflows and undo restores only newly used tubes', () => {
  const entry = vials('vault-lion', { strain: lion, code, count: 4, left: 4, labels: { 3: 'My lion vial' } });
  const state = withDefaults({ bank: [entry] });
  const jar = put(state, 'broth', { step: 'inoculated', source: `${entry.id}:3` });
  assert.deepEqual([jar.name, jar.species, jar.passage, jar.source, jar.sourceUnit, entry.left],
    [`${code} Jar B`, lion, 3, entry.id, 3, 3]);
  assert.match(entry.log.at(-1).text, /My lion vial/);

  const previous = put(state, 'broth', { step: 'inoculated', source: `${entry.id}:3` });
  assert.deepEqual([previous.sourceUnit, entry.left], [3, 3]);
  act(state, previous, 'undo');
  assert.equal(entry.left, 3);
  act(state, jar, 'undo');
  assert.equal(entry.left, 4);

  const prep = put(state, 'broth');
  act(state, prep, 'inoculated', { from: `${entry.id}:4` });
  assert.deepEqual([prep.source, prep.sourceUnit, prep.passage, entry.left], [entry.id, 4, 3, 3]);
  act(state, prep, 'undo');
  assert.deepEqual([prep.stage, prep.source, prep.sourceUnit, entry.left], ['Prep', undefined, undefined, 4]);
});

test('a working broth jar can record another working jar, a dish, grain, or a named outside source', () => {
  const state = withDefaults({ grows: [
    grown('working', 'Another working jar', 'Liquid culture jar', 'jarB', { passage: 4 }),
    grown('dishes', 'Clean dishes', 'Agar plates', '', { count: 2, passage: 2 }),
    grown('spawn', 'Grain jars', 'Grain bag', '', { passage: 5 })
  ] });
  for (const [source, id, unit, passage] of [['working', 'working', undefined, 5], ['dishes:2', 'dishes', 2, 3], ['spawn', 'spawn', undefined, 6]]) {
    const jar = put(state, 'broth', { step: 'inoculated', source });
    assert.deepEqual([jar.source, jar.sourceUnit, jar.passage], [id, unit, passage]);
  }
  const jar = put(state, 'broth');
  assert.match(act(state, jar, 'inoculated', { from: 'none', prepValues: { sourceNote: 'A purchased LC syringe' } }), /from A purchased LC syringe/);
  assert.equal(jar.culture, 'A purchased LC syringe');
  act(state, jar, 'undo');
  assert.equal(jar.culture, '');
});

test('a batch marked lost says what to, and Other for anything it doesn’t know', () => {
  const state = withDefaults(), grain = put(state, 'grain', { step: 'inoculated' });
  assert.equal(act(state, grain, 'lost', { cause: 'Green mold' }), `${grain.name}: lost today, to green mold. It’s in History.`);
  assert.deepEqual([grain.stage, grain.loss, grain.closed], ['Lost', 'Green mold', today]);
  act(state, grain, 'undo');
  assert.deepEqual([grain.stage, grain.loss, 'closed' in grain], ['Colonizing', '', false]);
  assert.equal(act(state, grain, 'lost', { cause: 'Bad luck' }), `${grain.name}: lost today. It’s in History.`);
  assert.equal(grain.loss, 'Other');
});

/* ---------- One dish, jar or tube at a time ---------- */
test('one dish at a time goes bad or is used up, keeps its place, and the last one closes the batch', () => {
  const state = withDefaults(), plates = put(state, 'dishes', { role: 'clone' }, { count: '3' });
  const mark = (n, value) => applyUnit(state, { id: plates.id, n, value })[0];
  assert.equal(mark(2, 'lost:Green mold'), 'Clone plates, PL2: went bad (green mold).');
  assert.deepEqual(plates.out, [{ n: 2, date: today, why: 'lost', cause: 'Green mold' }]);
  assert.equal(mark(1, 'used'), 'Clone plates, PL1: used up.');
  assert.deepEqual(unitsOf(plates).map(unit => unit.state), ['used', 'lost', '']);
  assert.equal(mark(1, ''), 'Clone plates, PL1: back in use.');
  assert.equal(act(state, plates, 'undo'), 'Undid the last one you marked on Clone plates. It’s back to growing.');
  assert.deepEqual(unitsOf(plates).map(unit => unit.state), ['used', 'lost', '']);
  assert.equal(mark(3, 'used'), 'Clone plates, PL3: used up. That was the last of Clone plates, so it’s in History now.');
  assert.deepEqual([plates.stage, plates.closed], ['Finished', today]);
  act(state, plates, 'undo');
  assert.deepEqual([plates.stage, 'closed' in plates, unitsOf(plates).map(unit => unit.state)], ['Colonizing', false, ['used', 'lost', '']]);
  // All of them bad: lost, to the last cause.
  mark(1, 'lost');
  mark(3, 'lost:Bacteria');
  assert.deepEqual([plates.stage, plates.loss], ['Lost', plates.out.at(-1).cause ?? 'Other']);
  for (const [n, value] of [[9, 'used'], [1, 'eaten']]) assert.deepEqual(applyUnit(state, { id: plates.id, n, value }), ['', '']);
  assert.deepEqual(applyUnit(state, { id: 'gone', n: 1, value: 'used' }), ['', '']);
  // One bucket has no tag to name, and a control that grows is a warning, not the end of the load.
  const o1 = put(state, 'block');
  assert.equal(applyUnit(state, { id: o1.id, n: 1, value: 'lost:Green mold' })[0], 'O1: went bad (green mold). It’s in History now.');
  const grain = put(state, 'grain', { step: 'inoculated' });
  assert.equal(applyUnit(state, { id: grain.id, n: 0, value: 'lost' })[0], `${grain.name}, Control: went bad. A control that grows means the whole load may have failed.`);
  assert.equal(grain.stage, 'Colonizing');
});

test('a vault’s tubes are used, thrown out or put back by number, and the Bank log counts the same tubes', () => {
  const state = withDefaults({ version: 1, bank: [vials('v1')] }), [entry] = state.bank, n = R.bank.vials;
  const tap = (tube, action) => applyTube(state, { id: 'v1', n: tube, action })[0];
  assert.equal(tap(5, 'used'), `W05 used: ${n - 1} left.`);
  assert.equal(tap(1, 'lost'), `W01 didn’t grow: ${n - 2} left. Try another, then lean on the slants.`);
  assert.equal(tap(5, 'used'), '', 'it is out already');
  // "Use one" on the Bank log takes the lowest one left.
  assert.deepEqual(bankAction({ dataset: { id: 'v1', bankAction: 'use' } }, state, () => true), [`Logged W02 as used. ${n - 3} left.`, 'v1']);
  assert.deepEqual([entry.left, entry.used.map(item => [item.n, item.why])], [n - 3, [[1, 'lost'], [5, 'used'], [2, 'used']]]);
  assert.equal(tap(5, 'back'), `W05 is back in the vault: ${n - 2} left.`);
  assert.equal(tap(5, 'back'), '');
  assert.deepEqual(entry.log.map(item => item.text), [`Used W05 · ${n - 1} left`, `Didn’t grow: W01 · ${n - 2} left`, `Used W02 · ${n - 3} left`, `Put W05 back · ${n - 2} left`]);
  // Tubes used before the planner kept numbers count from W01, and stay out as more are used.
  const old = withDefaults({ version: 1, bank: [vials('v2', { left: n - 3 })] });
  assert.equal(applyTube(old, { id: 'v2', n: 9, action: 'used' })[0], `W09 used: ${n - 4} left.`);
  assert.deepEqual(old.bank[0].used.map(item => item.n), [1, 2, 3, 9]);
  const empty = withDefaults({ version: 1, bank: [vials('v3', { left: 0 })] });
  assert.deepEqual(applyTube(empty, { id: 'v3', n: 1, action: 'used' }), ['', '']);
  for (const move of [{ id: 'gone', n: 1, action: 'used' }, { id: 'v1', n: 8, action: 'used', date: day(1) }]) assert.deepEqual(applyTube(state, move), ['', '']);
});

test('a prep step ticks and unticks, saved by its key', () => {
  const state = withDefaults(), o1 = put(state, 'block');
  for (const [step, checked] of [['weigh', true], ['pour', true], ['pour', false]]) assert.equal(applyPrepTick(state, { id: o1.id, step, checked }), true);
  assert.deepEqual(o1.prep, ['weigh']);
  for (const move of [{ id: 'gone', step: 'weigh' }, { id: o1.id, step: '' }, { id: o1.id }, { id: o1.id, step: 'Two words' }]) assert.equal(applyPrepTick(state, { ...move, checked: true }), false);
});

/* ---------- The run sheet ---------- */
const pick = (grow, n, grams = 200) => grow.harvests.push({ date: day(n), grams });
test('what the planner records is done on the run sheet, on its own day, and undoing it undoes it there too', () => {
  const state = withDefaults(), read = () => planOf(state, today);
  assert.deepEqual(read(), state.plan, 'nothing is read before the clock starts');
  const kit = put(state, 'kit', {}, { date: day(-90) });
  // Each task as the step that shows it is recorded: [task, the day, what its row links to].
  const steps = [
    ['pins', -83, () => act(state, kit, 'pins', { date: day(-83) }) && kit],
    ['clone', -81, () => put(state, 'dishes', {}, { date: day(-81) })],
    ['kitpick', -80, () => pick(kit, -80) && kit],
    ['pot', -78, () => put(state, 'broth', { role: 'jarA' }, { date: day(-78) })],
    ['cleanup', -74, () => put(state, 'dishes', {}, { date: day(-74) })],
    ['bank', -66, () => ({ id: add(state, 'vault', {}, { date: day(-66) }).id })],
    ['controls', -66, () => { const jar = state.grows.find(grow => grow.role === 'jarA'); return act(state, jar, 'inoculated', { date: day(-66) }) && jar; }],
    ['jarb', -56, () => put(state, 'broth', { role: 'jarB', step: 'inoculated' }, { date: day(-56) })],
    ['prove', -52, () => put(state, 'dishes', { role: 'restart' }, { date: day(-52) })],
    ['grain1', -46, () => put(state, 'grain', {}, { date: day(-46), step: 'inoculated' })],
    ['pack1', -25, () => put(state, 'block', {}, { date: day(-25), step: 'packed' })],
    ['grain2', -18, () => put(state, 'grain', {}, { date: day(-18), step: 'inoculated' })],
    ['pins1', -11, () => { const pail = state.grows.find(grow => grow.packed); return act(state, pail, 'pins', { date: day(-11) }) && pail; }],
    ['pick1', -6, () => { const pail = state.grows.find(grow => grow.packed); return pick(pail, -6) && pail; }]
  ];
  for (const [task, n, record] of steps) {
    assert.equal(read().done[task], undefined, `${task} waits`);
    const made = record();
    assert.deepEqual([read().done[task], read().board[task]], [day(n), `#grows/${made.id}`], task);
  }
  assert.equal(currentStage(read(), today), 'bucket');
  assert.deepEqual(state.plan, { arrival: day(-90), done: { arrive: day(-90) }, loops: {}, skipped: {} }, 'reading it saves nothing');
  // The box, the bonus crop, the check that proves the vault and the second bucket are what's left, and dates follow.
  const open = () => runSheet(read(), today).filter(row => row.kind === 'task' && !row.done).map(row => row.id);
  assert.deepEqual(open(), ['box', 'kitbonus', 'proved', 'pack2']);
  assert.equal(runSheet(read(), today).find(row => row.id === 'pack2').date, day(3));
  bankAction({ dataset: { id: state.bank[0].id, bankAction: 'check-fail' } }, state);
  assert.ok(open().includes('proved'), 'a failed check proves nothing');
  bankAction({ dataset: { id: state.bank[0].id, bankAction: 'check-pass' } }, state);
  assert.deepEqual(open(), ['box', 'kitbonus', 'pack2']);
  const page = todayPage(state), last = state.grows.find(grow => grow.packed);
  assert.ok(page.includes(`href="#grows/${last.id}" aria-label="Pack bucket 1, in the grow planner"`));
  assert.equal(page.includes('data-plan-date="pack1"'), false, 'a date read from the planner is changed there');
  assert.ok(page.includes('data-plan-done="pack2"'));
  // Undone on the board, or lost, it's to do again.
  const today2 = put(state, 'block', { name: 'O2' }, { step: 'packed', name: 'O2' });
  assert.equal(read().done.pack2, today);
  act(state, today2, 'undo');
  assert.equal(read().done.pack2, undefined);
  act(state, last, 'lost', { cause: 'Green mold' });
  assert.deepEqual(open(), ['box', 'kitbonus', 'pack1', 'pins1', 'pick1', 'pack2']);
});

test('the run sheet reads only the first culture, keeps a date you marked, and never a day still to come', () => {
  const state = withDefaults({ version: 1, plan: { arrival: day(-40), done: { arrive: day(-40), pins: day(-30) } } }), done = () => planOf(state, today).done;
  put(state, 'kit', { strain: lion }, { date: day(-39) }).pins = day(-33);
  put(state, 'dishes', { strain: lion, role: 'clone' }, { date: day(-31) });
  assert.deepEqual(done(), { arrive: day(-40), pins: day(-30) });
  const kit = put(state, 'kit', {}, { date: day(-40) });
  kit.pins = day(-32);
  assert.equal(done().pins, day(-30), 'yours stays');
  // A vault on the board was cloned and cleaned up, and a packed bucket had its grain, whether or not they were added.
  add(state, 'vault', {}, { date: day(-9) });
  put(state, 'block', {}, { date: day(-2), step: 'packed' });
  assert.deepEqual(['clone', 'cleanup', 'bank', 'grain1', 'pack1'].map(id => done()[id]), [day(-9), day(-9), day(-9), day(-2), day(-2)]);
  assert.deepEqual(['jarb', 'prove', 'grain2'].map(id => done()[id]), [undefined, undefined, undefined], 'but it may not have had a Jar B, a check or a second load');
  state.grows.unshift(grown('soon', 'Restart plate', 'Agar plates', 'restart', { started: day(4), stage: 'Colonizing' }));
  assert.equal(done().prove, undefined);
});

test('a repeating job counts from the last time the planner shows it, two loads on one day as one', () => {
  const state = withDefaults({ version: 1, plan: { arrival: day(-200) } }), next = id => loopDates(planOf(state, today))[id];
  const load = n => state.grows.push(grown(`g${n}-${state.grows.length}`, 'Grain jars', 'Grain bag', '', { started: day(n) }));
  const jar = (role, n) => state.grows.push(grown(`${role}${n}`, role, 'Liquid culture jar', role, { started: day(n) }));
  for (const n of [-120, -120, -90]) load(n);
  assert.deepEqual([planOf(state, today).done.grain1, planOf(state, today).done.grain2, next('grain').count, next('grain').next], [day(-120), day(-90), 0, day(-62)]);
  for (const n of [-60, -31]) load(n);
  assert.deepEqual([next('grain').count, next('grain').next], [2, day(-3)]);
  state.plan.loops.grain = [day(-60), day(-1)];
  assert.deepEqual([next('grain').count, next('grain').next], [3, day(27)], 'with the ones you marked, a shared day once');
  state.bank.push(vials('w1', { banked: day(-150) }), vials('s1', { type: 'slant', banked: day(-150) }));
  for (const n of [-140, -60]) jar('jarB', n);
  for (const n of [-150, -50]) jar('jarA', n);
  assert.deepEqual(['jarb', 'restart'].map(id => [next(id).count, next(id).next]), [[1, day(-18)], [1, day(41)]]);
  assert.deepEqual(['slants', 'rebank'].map(id => [next(id).count, next(id).next]), [[0, day(215)], [0, day(945)]]);
});

/* ---------- Two cultures ---------- */
test('the second culture runs the route under its own code, each step taking its own source and never the pearl oyster’s', () => {
  const state = withDefaults();
  // The pearl oyster's own, all further along, which would come first if strain were ignored.
  state.grows.push(grown('pk', `${oyster} kit`, 'Ready-to-fruit kit', '', { stage: 'Pinning', passage: 0 }), grown('pc', 'Clone plates', 'Agar plates', 'clone', { passage: 1 }), grown('pu', 'Clean-up plates', 'Agar plates', 'cleanup', { passage: 2 }),
    grown('pa', 'Jar A', 'Liquid culture jar', 'jarA', { passage: 3 }), grown('pb', 'Jar B', 'Liquid culture jar', 'jarB', { passage: 4 }));
  state.bank.push(vials('pv', { generation: 1 }));
  const mine = { strain: lion };
  const kit = put(state, 'kit', mine);
  const clone = put(state, 'dishes', mine);
  assert.deepEqual([clone.name, clone.role, clone.source, clone.passage, clone.species], [`${code} clone plates`, 'clone', kit.id, 1, lion]);
  const cleanup = put(state, 'dishes', mine);
  assert.deepEqual([cleanup.name, cleanup.source, cleanup.passage], [`${code} clean-up plates`, clone.id, 2]);
  const banked = add(state, 'vault', mine);
  assert.equal(banked.message, `Banked today: ${R.bank.vials} vault vials and ${R.bank.slants} backup slants from ${code} clean-up plates, at P2.`);
  assert.deepEqual(state.bank.slice(0, 2).map(entry => [entry.type, entry.strain, entry.code, entry.source]), [['water', lion, code, cleanup.id], ['slant', lion, code, cleanup.id]]);
  const jarA = put(state, 'broth', { ...mine, role: 'jarA' }), jarB = put(state, 'broth', mine);
  assert.deepEqual([jarA.name, jarB.name], [`${code} Jar A`, `${code} Jar B`]);
  assert.equal(act(state, jarA, 'inoculated'), `${code} Jar A: inoculated today from ${code} clean-up plates, so it’s P3.`);
  act(state, jarA, 'ready');
  assert.equal(act(state, jarB, 'inoculated'), `${code} Jar B: inoculated today from ${code} Jar A, so it’s P4.`);
  act(state, jarB, 'ready');
  const grain = put(state, 'grain', { ...mine, step: 'prep' });
  assert.deepEqual([grain.bucket, grain.count, grain.species], [S.buckets.find(id => id.startsWith('L')), recipeFor({ method: 'Lion’s mane bucket' }).jars, lion]);
  assert.equal(act(state, grain, 'inoculated'), `${grain.name}: inoculated today from ${code} Jar B, so it’s P5.`);
  // A restart plate comes from its own vials, though the pearl oyster's have the lower P number.
  const restart = add(state, 'dishes', { ...mine, role: 'restart' });
  assert.equal(restart.message, `${code} restart plate: 1 dish plated today from ${code} · P2 · W01. It’s P3.`);
  assert.deepEqual([restart.grow.source, state.bank.find(entry => entry.id === 'pv').left], [state.bank[0].id, R.bank.vials]);
  // With only the other culture's jar open, a step takes nothing and says so.
  const alone = withDefaults({ version: 1, grows: [grown('pa', 'Jar A', 'Liquid culture jar', 'jarA', { passage: 3 }), grown('lb', `${code} Jar B`, 'Liquid culture jar', 'jarB', { species: lion, stage: 'Prep', ready: undefined })] });
  const waiting = alone.grows.find(grow => grow.id === 'lb');
  assert.match(act(alone, waiting, 'inoculated'), /It isn’t traced to anything yet/);
  assert.equal('source' in waiting, false);
});

test('a strain typed any way is the culture’s own, and any other is kept as typed', () => {
  const state = withDefaults();
  for (const typed of ['lion\'s  MANE', 'Lions-mane']) assert.equal(put(state, 'dishes', {}, { strain: 'other', strainOther: typed, role: 'clone' }).species, lion, typed);
  const blue = put(state, 'broth', { role: 'jarA' }, { strain: 'other', strainOther: ' Blue oyster ' });
  assert.deepEqual([blue.species, blue.name], ['Blue oyster', 'Jar A']);
  assert.deepEqual(addToBoard(state, { what: 'kit', strain: 'other', strainOther: 'PEARL OYSTER', date: today }).message, `${oyster} kit started today. The run sheet counts from the same day.`);
});
