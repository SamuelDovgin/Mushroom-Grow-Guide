// Everything the grow planner changes in the saved record: putting something on the board (addToBoard), moving a batch
// to its next stage (applyGrowAction), taking one dish, jar or tube out (applyUnit, applyTube), ticking a prep step, and
// undoing the last of any of these on the day it was made. Pure functions on the state, tested in Node; planner-app.js
// calls them from the page's forms and buttons. The record's own forms (a harvest, the weigh-out, Edit) are in journal.js.
// Every field here past the oldest ones is optional, so a record or backup saved before it still reads.
import { R } from './route.js';
import { addDays } from './calc.js';
import { advanceGrainPrep, grainPrepActive, grainPrepDefaults, localMoment, localMomentDay, momentText, newGrainPrep, readMoment } from './grain-prep.js';
import { localDate, lossCauses } from './journal.js';
import { entryTubes, putBack, useOne } from './bank-log.js';
import {
  bankName, brothSourceBatches, bucketIdOf, bucketWaiting, codeOf, findSource, flushesOf, fruits, isBankEntry, isBucket, isClosed, isCulture, isBucketBatch, kindOf, kindRoles, methodOf, needsChoice,
  passageFrom, pickedSource, plannedBatches, recipeFor, routeStrain, sameStrain, secondCode, severalOf, sourceCandidates, stageLabel, strainOf, strainOrParent,
  targetsSnapshot, tubeLabel, unitName, unitsOf
} from './planner-model.js';
import { cleanLabel, labelsFrom, vaultIdentity } from './planner-labels.js';
import { containersOf, fromText, hasValue, plural, shortDate } from './planner-words.js';
import { applyPlanAction } from './today.js';

const isDay = text => /^\d{4}-\d{2}-\d{2}$/.test(text ?? '') && !Number.isNaN(Date.parse(text));
// "today", or "Dec 20" for a day entered later.
const onDay = (date, today) => date === today ? 'today' : shortDate(date, today);

/* ---------- Sources ---------- */
// What a move on this batch could name as its source, best first (sourceCandidates in planner-model.js).
export const candidatesFor = (state, grow) => sourceCandidates(state, {
  id: grow.id, kind: kindOf(grow), role: grow.role, species: grow.species, bucket: isBucket(grow) ? bucketIdOf(grow) : grow.bucket
});
// The source a move takes: the one chosen beside its button, 'none' for something not on the board, else the best
// candidate. Candidates of more than one strain need a choice, so the move waits for one. unit is the one container of
// it, when that is known.
function pickFrom(state, choices, from) {
  if (from === 'none') return { source: null, unit: null };
  const [chosen, n] = pickedSource(state, from);
  if (chosen) return { source: chosen, unit: unitDrawn(chosen, n) };
  return needsChoice(choices) ? { ask: true } : { source: choices[0] ?? null, unit: unitDrawn(choices[0], null) };
}
// The one of a batch's dishes, jars or bags that something came out of: the one you named, or the only one of several
// still in use. Null when it could be any of them, or there is just the one.
function unitDrawn(source, n) {
  const units = source && !isBankEntry(source) ? severalOf(source) : [], open = units.filter(unit => !unit.state);
  return units.find(unit => unit.n === n) ?? (open.length === 1 ? open[0] : null);
}
// A batch made from a source takes its strain and its P number: one transfer more, or the same for a bucket.
function takeSource(grow, source, unit) {
  if (!source) return;
  grow.source = source.id;
  if (unit) grow.sourceUnit = unit.n;
  if (strainOf(source)) grow.species = strainOf(source);
  const passage = passageFrom(source, kindOf(grow));
  if (passage !== null) grow.passage = passage;
}

function validBrothSource(state, source, n, targetId) {
  if (isBankEntry(source)) return !n || entryTubes(source).some(tube => tube.n === n && tube.state !== 'lost');
  return brothSourceBatches(state, targetId).includes(source) && (!n || unitsOf(source).some(unit => unit.n === n && unit.n > 0 && unit.state !== 'lost'));
}
function drawBrothSource(grow, source, unit, n, date, values) {
  takeSource(grow, source, unit);
  const note = String(values.sourceNote ?? '').trim().slice(0, 120);
  if (!source && note) grow.culture = note;
  if (!n || !isBankEntry(source)) return null;
  grow.sourceUnit = n;
  return useOne(source, date, n);
}
// Marks the dish, jar or grain a batch was made from: grown, since you could draw from it, and with `used` off the
// board, or just the one container it came out of while others are still in use. Returns what an undo puts back ({ id,
// stage, now, added, unit, undo }), or null when nothing changed. The kit and the vault are never marked here.
function drawFrom(source, date, used, unit = null) {
  if (!source || isBankEntry(source) || !isCulture(source) || isClosed(source)) return null;
  const was = { id: source.id, stage: source.stage, ...(source.undo ? { undo: source.undo } : {}) };
  if (source.stage !== 'Ready') {
    if (!source.ready) { source.ready = date; was.added = ['ready']; }
    source.stage = 'Ready';
  }
  if (used && unit && !unit.state) {
    was.unit = unit.n;
    source.out = [...(source.out ?? []), { n: unit.n, date, why: 'used' }];
  }
  if (used && (!unit || unitsOf(source).every(item => item.n === 0 || item.state))) {
    source.stage = 'Finished';
    source.closed = date;
    was.added = [...(was.added ?? []), 'closed'];
  }
  if (source.stage === was.stage && !was.unit) return null;
  was.now = source.stage;
  delete source.undo;
  return was;
}
const usedUp = was => was?.now === 'Finished' || was?.unit ? ', now used up' : '';
// Whether mixing in spawn uses up what it came from: a load of grain goes in whole, while a jar of liquid culture has
// more to give.
const mixesWhole = source => Boolean(source) && kindOf(source) === 'grain';

/* ---------- Adding to the board ---------- */
// A new batch's saved fields.
const newBatch = (kind, saved, fields) => ({
  id: crypto.randomUUID(), harvests: [], packed: '', pins: '', expected: '', culture: '', jarA: '', jarB: '', passage: null, loss: '',
  cost: null, dry: null, notes: '', vendor: '', waterG: null, spawnG: null, packedG: null, targets: targetsSnapshot(kind, saved, fields.species), ...fields
});

// The strain a form names: one of the route's two cultures or what was typed.
const strainFrom = values => routeStrain(values.strain === 'other' ? values.strainOther : values.strain) || R.parent.name;
// A name no open or closed batch has yet: "Jar B", then "Jar B round 2".
function freeName(state, name) {
  const taken = new Set((state.grows ?? []).map(grow => String(grow.name ?? '').trim().toLowerCase()));
  for (let round = 1; ; round += 1) {
    const title = round === 1 ? name : `${name} round ${round}`;
    if (!taken.has(title.toLowerCase())) return title;
  }
}
const plateNames = { clone: 'Clone plates', cleanup: 'Clean-up plates', restart: 'Restart plate' };
const coded = (species, name) => { const code = secondCode({ species }); return code ? `${code} ${name.charAt(0).toLowerCase() + name.slice(1)}` : name; };
// The next bag's name: "Bag 1", "Bag 2".
export function nextBagName(state) {
  const numbers = (state.grows ?? []).map(grow => Number(/^bag (\d+)$/i.exec(String(grow.name ?? '').trim())?.[1])).filter(Boolean);
  return `Bag ${Math.max(0, ...numbers) + 1}`;
}

// What each choice in the Add sheet starts with, so that for the route's next step you only tap Add: its fields filled
// in from what the board already has. preset is what the link that opened the sheet knows: the dish or tube it came
// from, the step, the bucket. Returns the form's values, as addToBoard reads them.
export function addDefaults(state, what, preset = {}, today = localDate()) {
  const plans = plannedBatches(state, today);
  const [from] = pickedSource(state, preset.source), named = from ? preset.source : '';
  const strain = (from && strainOf(from)) || preset.strain || '';
  const ofStrain = plan => !strain || sameStrain(plan.species, strain);
  const base = { what, date: today, strain: strain || R.parent.name, source: '', used: false };
  // The best source for what is being made, unless the link named one. 'none' when the board has nothing for it.
  const sourceFor = target => named || (sourceCandidates(state, target)[0]?.id ?? 'none');
  if (what === 'dishes') {
    const plan = plans.find(item => item.kind === 'plates' && ofStrain(item) && (!('role' in preset) || item.role === preset.role));
    const role = preset.role ?? plan?.role ?? '';
    const species = strain || plan?.species || R.parent.name;
    const count = { clone: R.clone.plates, cleanup: R.bank.cleanupPlates }[role] ?? 1;
    return { ...base, strain: species, role, count, source: sourceFor({ kind: 'plates', role, species }), tube: preset.tube ?? '' };
  }
  if (what === 'vault') {
    const plan = plans.find(item => item.kind === 'vault' && ofStrain(item));
    const species = strain || plan?.species || R.parent.name;
    return { ...base, strain: species, vials: R.bank.vials, slants: R.bank.slants, location: '', source: sourceFor({ kind: 'vault', species }) };
  }
  if (what === 'broth') {
    const role = preset.role ?? 'jarB';
    const plan = plans.find(item => item.kind === 'lc' && item.role === role && ofStrain(item));
    const species = strain || plan?.species || R.parent.name;
    return { ...base, strain: species, role, step: preset.step ?? 'prep', source: sourceFor({ kind: 'lc', role, species }) };
  }
  if (what === 'grain') {
    const plan = plans.find(item => R.bucketPlan.buckets.includes(item.key) && (preset.bucket ? item.key === preset.bucket : !item.grain && ofStrain(item)));
    const bucket = preset.bucket ?? plan?.key ?? '';
    const species = strain || plan?.species || (bucket.startsWith('L') ? R.second.name : R.parent.name);
    const vessel = preset.vessel ?? 'jar';
    const recipe = recipeFor({ method: sameStrain(species, R.second.name) ? methodOf('lion') : methodOf('oyster') });
    const linked = plan ? recipeFor({ method: plan.method }) : recipe;
    const dryG = linked.recommendedRyeG;
    return { ...base, ...grainPrepDefaults(), dryG, soakWaterMl: dryG * R.grainJar.soakTrialWaterRatio, strain: species, bucket, vessel, count: vessel === 'jar' ? linked.recommendedJars : 1, control: true, step: preset.step ?? 'soaking', source: sourceFor({ kind: 'grain', species }) };
  }
  if (what === 'block') {
    const grainMade = from && kindOf(from) === 'grain' ? bucketWaiting(state, from) : '';
    const wanted = preset.bucket ?? grainMade;
    const plan = plans.find(item => R.bucketPlan.buckets.includes(item.key) && (wanted ? item.key === wanted : ofStrain(item)));
    const species = strain || plan?.species || R.parent.name;
    const vessel = preset.vessel ?? 'bucket';
    return {
      ...base, strain: species, vessel, name: vessel === 'bag' ? nextBagName(state) : plan?.name ?? '', step: preset.step ?? 'heated', dry: '', used: true,
      source: sourceFor({ kind: sameStrain(species, R.second.name) ? 'lion' : 'oyster', bucket: plan?.key ?? '', species })
    };
  }
  if (what === 'kit') {
    const plan = plans.find(item => item.kind === 'kit' && ofStrain(item));
    const species = strain || plan?.species || R.parent.name;
    const arrival = sameStrain(species, R.parent.name) ? state.plan?.arrival ?? '' : '';
    return { ...base, strain: species, date: arrival && arrival <= today ? arrival : today };
  }
  return base;
}

// Puts what the Add sheet holds on the board, with what you wrote on each container. Returns { message, id } with the id
// of what was added (vault-<id> for a bank entry), or { error, field } naming the field to fix. The new batch can be
// taken off again the same day, which puts back whatever it was made from.
export function addToBoard(state, values) {
  const today = localDate();
  const date = values.what === 'grain' && values.step === 'soaking' ? String(values.soakAt ?? '').slice(0, 10) : values.date || today;
  if (!isDay(date) || date > today) return { error: 'Enter a date on or before today.', field: values.what === 'grain' && values.step === 'soaking' ? 'soakAt' : 'date' };
  if (values.strain === 'other' && !String(values.strainOther ?? '').trim()) return { error: 'Type the strain’s name.', field: 'strainOther' };
  const species = strainFrom(values);
  const count = values.count === undefined ? 1 : Number(values.count);
  if (!(Number.isInteger(count) && count >= 1 && count <= 99)) return { error: 'Enter how many as a whole number from 1 to 99.', field: 'count' };
  const [chosen, n] = pickedSource(state, values.source);
  const make = { dishes: addDishes, vault: addVault, broth: addBroth, grain: addGrain, block: addBlock, kit: addKit }[values.what];
  return make ? make(state, { ...values, date, species, count, chosen, n, unit: unitDrawn(chosen, n), used: Boolean(values.used), today }) : { error: 'Choose what to add.', field: 'what' };
}

// Saves a new batch with your labels and its undo, and what the message says it was made from.
function place(state, batch, v, { was = null, tube = null, arrival = false } = {}) {
  const labels = labelsFrom(v, unitsOf(batch));
  if (Object.keys(labels).length) batch.labels = labels;
  batch.undo = { action: 'add', date: v.today, ...(was ? { also: [was] } : {}), ...(tube ? { tube: { id: v.chosen.id, n: tube.n } } : {}), ...(arrival ? { arrival: true } : {}) };
  state.grows.unshift(batch);
}
const fromWords = (batch, v, was, tube) => tube ? ` from ${tube.own ? unitName(tube) : tubeLabel(v.chosen, tube).split(' · ').slice(0, 3).join(' · ')}` : batch.source ? ` from ${fromText(batch, v.chosen)}${usedUp(was)}` : '';
const passageWords = batch => hasValue(batch.passage) ? ` They’re P${batch.passage}.` : '';

function addDishes(state, v) {
  const role = kindRoles.plates.includes(v.role) ? v.role : '';
  const batch = newBatch('plates', v.today, {
    name: freeName(state, coded(v.species, plateNames[role] ?? 'Petri dishes')), species: v.species, method: methodOf('plates'), ...(role ? { role } : {}), count: v.count,
    stage: 'Colonizing', started: v.date, ...(/^([01]\d|2[0-3]):[0-5]\d$/.test(v.transferTime ?? '') ? { transferredTime: v.transferTime } : {})
  });
  takeSource(batch, v.chosen, v.unit);
  // A clone is one transfer from the mushroom and its clean-up two, whether or not what they came from is on the board.
  if (batch.passage === null && role !== 'restart') batch.passage = { clone: 1, cleanup: 2 }[role] ?? null;
  const tube = isBankEntry(v.chosen) ? useOne(v.chosen, v.date, Number(v.tube) || 0, 'plate') : null;
  if (tube) batch.sourceUnit = tube.n;
  const was = drawFrom(v.chosen, v.date, v.used, v.unit);
  place(state, batch, v, { was, tube });
  const done = { clone: 'cloned', cleanup: 'transferred', restart: 'plated' }[role] ?? 'started';
  return { id: batch.id, message: `${batch.name}: ${plural(v.count, 'dish').replace('dishs', 'dishes')} ${done} ${onDay(v.date, v.today)}${fromWords(batch, v, was, tube)}.${passageWords(batch).replace('They’re', v.count === 1 ? 'It’s' : 'They’re')}` };
}

// Banking day: a culture's water vials and backup slants as two Bank log entries, shaped as the Bank log's own form saves
// them, from its clean-up plates with their strain, code and P number (the route's P2 when nothing says).
function addVault(state, v) {
  const whole = text => Math.floor(Number(text) || 0);
  const vials = whole(v.vials), slants = whole(v.slants);
  if (vials < 0 || slants < 0 || vials > 500 || slants > 500) return { error: 'Enter how many as a whole number.', field: 'vials' };
  if (!vials && !slants) return { error: 'Enter how many vials or slants you banked.', field: 'vials' };
  const source = v.chosen, identity = vaultIdentity(state, v);
  if (identity.knownPassage === null && v.generation !== undefined && (v.generation === '' || !Number.isInteger(Number(v.generation)) || Number(v.generation) < 0 || Number(v.generation) > 99)) return { error: 'Enter the source passage from 0 to 99.', field: 'generation' };
  const { strain, code, generation, sourcePlate } = identity;
  const entry = (type, made, boxes) => {
    const item = {
      id: crypto.randomUUID(), log: [{ date: v.date, text: `Banked ${made} containers` }], lastCheck: '', strain, code, type, count: made, left: made,
      generation, ...(sourcePlate ? { sourcePlate } : {}), banked: v.date, location: String(v.location ?? '').trim().slice(0, 80), notes: '', ...(source ? { source: source.id, ...(v.unit ? { sourceUnit: v.unit.n } : {}) } : {})
    };
    const labels = labelsFrom(v, entryTubes(item), boxes);
    return Object.keys(labels).length ? { ...item, labels } : item;
  };
  const entries = [vials ? entry('water', vials, 'ownW-') : null, slants ? entry('slant', slants, 'ownS-') : null].filter(Boolean);
  const was = drawFrom(source, v.date, v.used, v.unit);
  entries[0].undo = { action: 'add', date: v.today, with: entries.slice(1).map(item => item.id), ...(was ? { also: [was] } : {}) };
  state.bank.unshift(...entries);
  const made = [vials ? plural(vials, 'vault vial') : '', slants ? plural(slants, 'backup slant') : ''].filter(Boolean).join(' and ');
  return { id: `vault-${entries[0].id}`, message: `Banked ${onDay(v.date, v.today)}: ${made}${source ? ` from ${fromText(entries[0], source)}` : ''}, at P${generation}.` };
}

// A broth jar the day its broth is made, or, when it is already inoculated, the day it was.
function addBroth(state, v) {
  const role = kindRoles.lc.includes(v.role) ? v.role : '', inoculated = v.step === 'inoculated';
  if (inoculated && v.source && v.source !== 'none' && !validBrothSource(state, v.chosen, v.n)) {
    return { error: 'Choose the source again. That container is unavailable.', field: 'source' };
  }
  const species = (inoculated && strainOf(v.chosen)) || v.species;
  const name = { jarA: 'Jar A', jarB: 'Jar B' }[role];
  const code = secondCode({ species });
  const batch = newBatch('lc', v.today, {
    name: freeName(state, name ? (code ? `${code} ${name}` : name) : coded(species, 'Broth jar')), species, method: methodOf('lc'), ...(role ? { role } : {}), count: 1,
    stage: inoculated ? 'Colonizing' : 'Prep', started: v.date, ...(inoculated ? {} : { prepared: v.date })
  });
  const tube = inoculated ? drawBrothSource(batch, v.chosen, v.unit, v.n, v.date, v) : null;
  const was = inoculated ? drawFrom(v.chosen, v.date, v.used, v.unit) : null;
  place(state, batch, v, { was, tube });
  const source = fromWords(batch, v, was) || (batch.culture ? ` from ${batch.culture}` : '');
  return { id: batch.id, message: inoculated ? `${batch.name}: inoculated ${onDay(v.date, v.today)}${source}.` : `${batch.name}: broth made ${onDay(v.date, v.today)}. Give it ${R.broth.clearCheckDays} days to show it stays clear.` };
}

// Grain, in jars or bags, the day its prep starts, or, when it is already inoculated, the day it was.
function addGrain(state, v) {
  const bag = v.vessel === 'bag', inoculated = v.step === 'inoculated';
  const soaking = v.step === 'soaking';
  const tracked = soaking ? newGrainPrep(v) : null;
  if (tracked?.error) return tracked;
  const bucket = R.bucketPlan.buckets.includes(v.bucket) ? v.bucket : '';
  const word = `Grain ${bag ? 'bag' : 'jar'}${v.count === 1 ? '' : 's'}`;
  // A load made for a bucket is named for the round it feeds ("Grain jar for O1 round 2").
  const round = bucket ? plannedBatches(state, v.today).find(plan => plan.key === bucket)?.name ?? bucket : '';
  const batch = newBatch('grain', v.today, {
    name: freeName(state, round ? `${word} for ${round}` : coded(v.species, word)), species: v.species, method: methodOf('grain'), count: v.count,
    ...(bag ? { vessel: 'bag' } : {}), ...(v.control ? { control: true } : {}), ...(bucket ? { bucket } : {}),
    stage: inoculated ? 'Colonizing' : 'Prep', started: v.date, ...(inoculated ? {} : { prepared: v.date }),
    ...(tracked ? { grainPrep: tracked.prep, dry: tracked.prep.dryG } : {})
  });
  if (inoculated) takeSource(batch, v.chosen, v.unit);
  const was = inoculated ? drawFrom(v.chosen, v.date, v.used, v.unit) : null;
  place(state, batch, v, { was });
  if (tracked) return { id: batch.id, message: `${batch.name}: soaking started ${momentText(tracked.prep.soakedAt)}. Follow the timer on its card.` };
  const [from, to] = R.grain.shakeDays.map(days => addDays(v.date, days));
  return { id: batch.id, message: inoculated ? `${batch.name}: inoculated ${onDay(v.date, v.today)}${fromWords(batch, v, was)}. Shake it once, about ${shortDate(from, v.today)} to ${shortDate(to, v.today)}.` : `${batch.name}: prep started ${onDay(v.date, v.today)}.` };
}

// A bucket or bag the day its pellets are heated, or, when the spawn is already in, the day it was mixed.
function addBlock(state, v) {
  const lion = sameStrain(v.species, R.second.name), kind = lion ? 'lion' : 'oyster';
  const bag = v.vessel === 'bag', packed = v.step === 'packed';
  const typed = String(v.name ?? '').trim().slice(0, 80);
  if (!typed) return { error: `Give the ${bag ? 'bag' : 'bucket'} a name, like O1 or Bag 1.`, field: 'name' };
  // The name of a bucket already running is taken; the next round of a finished one gets its number.
  const id = R.bucketPlan.buckets.find(bucket => new RegExp(`^${bucket}\\b`, 'i').test(typed));
  const running = (state.grows ?? []).find(grow => !isClosed(grow) && (String(grow.name).trim().toLowerCase() === typed.toLowerCase() || (id && isBucketBatch(grow, id))));
  if (running) return { error: `${running.name} is already on the board. Give this one another name.`, field: 'name' };
  if (hasValue(v.dry) && !(Number(v.dry) > 0)) return { error: 'Enter the dry pellets in grams, or leave it blank.', field: 'dry' };
  const batch = newBatch(kind, v.today, {
    name: freeName(state, typed), species: v.species, method: methodOf(kind), ...(bag ? { vessel: 'bag' } : {}), dry: hasValue(v.dry) ? Number(v.dry) : null,
    stage: packed ? 'Colonizing' : 'Prep', started: v.date, ...(packed ? { packed: v.date } : { prepared: v.date })
  });
  if (packed) takeSource(batch, v.chosen, v.unit);
  const was = packed ? drawFrom(v.chosen, v.date, v.used && mixesWhole(v.chosen), v.unit) : null;
  place(state, batch, v, { was });
  return { id: batch.id, message: packed ? `${batch.name}: spawn mixed in ${onDay(v.date, v.today)}${fromWords(batch, v, was)}. It’s colonizing now.` : `${batch.name}: pellets heated ${onDay(v.date, v.today)}. Mix in the spawn once they’re cool all through.` };
}

// A kit the day it was opened. The parent's kit shares its date with the run sheet's clock, so with the clock stopped it
// starts that too; the second culture's leaves the clock alone, since the run sheet counts from the oyster kit.
function addKit(state, v) {
  const code = secondCode({ species: v.species }), parent = sameStrain(v.species, R.parent.name);
  const lead = code || (parent ? R.parent.code : '');
  const batch = newBatch('kit', v.today, {
    name: freeName(state, `${v.species} kit`), species: v.species, method: methodOf('kit'), stage: 'Pinning', started: v.date, culture: lead ? `${lead} · P0 · kit` : '', passage: 0
  });
  const clock = parent && !state.plan?.arrival;
  if (clock) applyPlanAction(state, { arrival: v.date });
  place(state, batch, v, { arrival: clock });
  return { id: batch.id, message: `${batch.name} started ${onDay(v.date, v.today)}.${clock ? ' The run sheet counts from the same day.' : ''}` };
}

/* ---------- Moving a batch on ---------- */
// The fields a move can change, which its undo puts back.
const moveFields = ['stage', 'packed', 'pins', 'started', 'prepared', 'ready', 'grainPrep', 'source', 'sourceUnit', 'culture', 'species', 'passage', 'shaken', 'out', 'events', 'loss', 'closed'];
const fieldsOf = grow => Object.fromEntries(moveFields.filter(field => field in grow).map(field => [field, grow[field]]));
// What a move changed: the old value of each field it changed, and the fields it added.
function changesSince(saved, grow) {
  const before = {}, added = [];
  for (const field of moveFields) {
    if (field in saved) { if (saved[field] !== grow[field]) before[field] = saved[field]; }
    else if (field in grow) added.push(field);
  }
  return { before, added };
}
// Saves what a move changed with the batch, for the same day's undo.
function keepUndo(grow, action, saved, today, also = []) {
  const { before, added } = changesSince(saved, grow);
  grow.undo = { action, date: today, stage: saved.stage, packed: saved.packed ?? '', pins: saved.pins ?? '', before, ...(added.length ? { added } : {}), ...(also.length ? { also } : {}) };
}
const withEvent = (grow, date, what) => [...(grow.events ?? []), { date, what }];

// Each move as its undo button names it.
const undoWords = { 'grain-drain': 'draining and weighing', 'grain-cook': 'starting pressure cooking', 'grain-cooling': 'ending the pressure hold', 'grain-cooled': 'confirming cooling', packed: 'spawn mixed in', pins: 'pins', rest: 'flush over', finish: 'finished', inoculated: 'inoculated', ready: 'ready', shaken: 'shaken', soak: 'soaked', unit: 'the last one you marked', lost: 'lost', add: 'adding it' };
export const undoWord = (grow, action) => isCulture(grow) && action === 'finish' ? 'used up' : kindOf(grow) === 'grain' && action === 'ready' ? 'fully white' : undoWords[action] ?? 'the last change';

// The earliest day a move can have happened: the day the stage before it began.
export function earliest(grow, action) {
  if (action === 'packed' || action === 'inoculated') return grow.prepared || grow.started || '';
  if (action === 'pins' || action === 'rest' || action === 'soak') return grow.packed || grow.started || '';
  return grow.started || '';
}

const noSource = ' It isn’t traced to anything yet: set Made from under Edit if you want it to be.';

// Moves a batch on. action is 'inoculated', 'shaken', 'ready', 'packed' (spawn mixed in), 'pins', 'rest', 'soak',
// 'finish' (or used up), 'lost' or 'undo'; date the day it happened, today unless given; from the source beside its
// button; used whether that source is used up, which grain made for this bucket is unless you say otherwise; cause what
// it was lost to. Returns [the status message, the batch's id, a third item: 'from' when it waits for you to choose a
// source, 'date' when the date can't be right]; an empty message means nothing changed, as on a page left open since the
// batch moved.
export function applyGrowAction(state, { id, action, from = '', date = '', used, cause = '', prepValues = {} }) {
  const today = localDate();
  const grow = state.grows.find(batch => batch.id === id);
  if (!grow) return ['', ''];
  if (action === 'undo') return undoMove(state, grow, today);
  if (action.startsWith('grain-')) {
    if (kindOf(grow) !== 'grain' || !grainPrepActive(grow)) return ['', ''];
    const result = advanceGrainPrep(grow.grainPrep, action, prepValues);
    if (result.error) return [result.error, id, result.field];
    const saved = fieldsOf(grow);
    grow.grainPrep = result.prep;
    keepUndo(grow, action, saved, today);
    return [`${grow.name}: ${stageLabel(grow)} recorded.`, id];
  }
  const name = grow.name, kind = kindOf(grow);
  const trackedInoculation = kind === 'grain' && grainPrepActive(grow) && action === 'inoculated';
  if (trackedInoculation && grow.grainPrep.phase !== 'cooled') return ['Finish the timed grain prep and confirm cooling first.', id, 'at'];
  const at = trackedInoculation ? readMoment(prepValues.at || localMoment()) : null;
  if (trackedInoculation && (!at || Date.parse(at) < Date.parse(grow.grainPrep.cooledAt))) return ['Enter the actual inoculation time after cooling, not in the future.', id, 'at'];
  const day = at ? localMomentDay(at) : date || today;
  if (!isDay(day) || day > today) return ['Enter a date on or before today.', grow.id, 'date'];
  const first = earliest(grow, action);
  if (first && day < first) return [`That’s before ${name} got that far, on ${shortDate(first, today)}. Pick a later date.`, grow.id, 'date'];
  const saved = fieldsOf(grow), also = [], when = onDay(day, today);
  const ask = [`Choose what ${name} was made from.`, grow.id, 'from'];
  let message = '', tubeUse = null;
  if (action === 'packed' && isBucket(grow) && (grow.stage === 'Prep' || grow.stage === 'Grain bag')) {
    // A bucket saved before grain jars had batches of their own was its own grain, so it takes no source.
    const pick = grow.stage === 'Prep' ? pickFrom(state, candidatesFor(state, grow), from) : {};
    if (pick.ask) return ask;
    takeSource(grow, pick.source, pick.unit);
    const made = Boolean(pick.source?.bucket) && pick.source.bucket === bucketIdOf(grow);
    const was = drawFrom(pick.source, day, (used ?? made) && mixesWhole(pick.source), pick.unit);
    if (was) also.push(was);
    grow.packed ||= day;
    grow.stage = 'Colonizing';
    message = `${name}: spawn mixed in ${onDay(grow.packed, today)}${pick.source ? ` from ${fromText(grow, pick.source)}${usedUp(was)}` : ''}. It’s colonizing now.${'source' in pick && !pick.source ? noSource : ''}`;
  } else if (action === 'inoculated' && grow.stage === 'Prep' && (kind === 'grain' || kind === 'lc')) {
    const [chosen, n] = pickedSource(state, from);
    if (kind === 'lc' && from && from !== 'none' && !validBrothSource(state, chosen, n, grow.id)) return ask;
    const pick = pickFrom(state, candidatesFor(state, grow), from);
    if (pick.ask) return ask;
    grow.prepared ||= grow.started;
    if (trackedInoculation) grow.grainPrep = { ...grow.grainPrep, inoculatedAt: at };
    grow.started = day;
    grow.stage = 'Colonizing';
    if (kind === 'lc') {
      const tube = drawBrothSource(grow, pick.source, pick.unit, n, day, prepValues);
      if (tube) tubeUse = { id: pick.source.id, n: tube.n };
    } else takeSource(grow, pick.source, pick.unit);
    const was = drawFrom(pick.source, day, used ?? false, pick.unit);
    if (was) also.push(was);
    const named = kind === 'lc' ? grow.culture : '';
    const fromLabel = pick.source ? ` from ${fromText(grow, pick.source)}${usedUp(was)}${hasValue(grow.passage) ? `, so it’s P${grow.passage}` : ''}` : named ? ` from ${named}` : '';
    message = `${name}: inoculated ${when}${fromLabel}.${fromLabel ? '' : noSource}`;
  } else if (action === 'shaken' && kind === 'grain' && !grow.shaken && (grow.stage === 'Colonizing' || grow.stage === 'Grain bag')) {
    grow.shaken = day;
    message = `${name}: shaken ${when}. The white recovers in a few days.`;
  } else if (action === 'ready' && isCulture(grow) && (grow.stage === 'Colonizing' || grow.stage === 'Grain bag')) {
    grow.ready = day;
    grow.stage = 'Ready';
    const to = kind === 'grain' ? bucketWaiting(state, grow) : '';
    message = kind === 'grain' ? `${name}: fully white ${when}. It’s ready to mix ${to ? `into ${to}` : 'in'}.` : `${name}: ready ${when}.${retireWords(state, grow)}`;
  } else if (action === 'pins' && fruits(grow) && (grow.stage === 'Colonizing' || grow.stage === 'Resting' || (grow.stage === 'Pinning' && !grow.pins))) {
    const before = grow.pins;
    if (before) grow.events = withEvent(grow, day, 'pins');
    grow.pins ||= day;
    grow.stage = 'Pinning';
    message = before ? `${name}: pinning again, seen ${when}.` : `${name}: pins ${when}.`;
  } else if (action === 'rest' && fruits(grow) && grow.stage === 'Fruiting') {
    grow.stage = 'Resting';
    grow.events = withEvent(grow, day, 'rest');
    message = `${name}: flush ${Math.max(1, flushesOf(grow).at(-1)?.flush ?? 1)} is over. It’s resting now.`;
  } else if (action === 'soak' && fruits(grow) && grow.stage === 'Resting') {
    grow.events = withEvent(grow, day, 'soak');
    message = `${name}: soaked ${when}.`;
  } else if (action === 'finish' && !isClosed(grow)) {
    grow.stage = 'Finished';
    grow.closed = day;
    message = `${name}: ${isCulture(grow) ? 'used up' : 'finished'} ${when}. It’s in History.`;
  } else if (action === 'lost' && !isClosed(grow)) {
    grow.stage = 'Lost';
    grow.loss = lossCauses.includes(cause) && cause ? cause : 'Other';
    grow.closed = day;
    message = `${name}: lost ${when}${grow.loss === 'Other' ? '' : `, to ${grow.loss.charAt(0).toLowerCase() + grow.loss.slice(1)}`}. It’s in History.`;
  }
  if (!message) return ['', ''];
  keepUndo(grow, action, saved, today, also);
  if (tubeUse) grow.undo.tube = tubeUse;
  return [message, grow.id];
}

// A jar with a role, ready while an older jar of the same role and strain is still on the board, says to retire the
// older one: the new Jar A after a restart, or a new Jar B. A jar saved with no strain is the parent's.
function retireWords(state, grow) {
  if (!grow.role || kindOf(grow) !== 'lc') return '';
  const older = state.grows.filter(other => other.id !== grow.id && kindOf(other) === 'lc' && other.role === grow.role && !isClosed(other)
    && other.stage !== 'Prep' && sameStrain(strainOrParent(other), strainOrParent(grow)) && String(other.started ?? '') <= String(grow.started ?? ''));
  if (!older.length) return '';
  return ` Mark ${older.map(other => other.name).join(' and ')} used up when you retire ${older.length === 1 ? 'it' : 'them'}.`;
}

// Puts back what a move or an add marked on the batches it drew from, unless they have changed since. The one container
// it crossed off is in use again, and any other you marked in between stays marked. Returns what it says about each. An
// undo saved before the planner kept `now` had always finished the grain.
function putBackSources(state, also = []) {
  return also.flatMap(({ id, stage, now = 'Finished', added = [], unit, undo }) => {
    const other = state.grows.find(batch => batch.id === id);
    if (!other || other.stage !== now) return [];
    const drawn = unit ? unitsOf(other).find(item => item.n === unit && item.state === 'used') : null;
    other.stage = stage;
    for (const field of added) delete other[field];
    if (drawn) other.out = other.out.filter(item => item.n !== unit);
    if (!other.out?.length) delete other.out;
    if (undo && !other.undo) other.undo = undo;
    if (stage !== now) return [` ${other.name} is back to ${stageLabel(other).toLowerCase()}.`];
    return drawn ? [` ${other.name}, ${unitName(drawn)} is back in use.`] : [];
  }).join('');
}

function undoMove(state, grow, today) {
  const undo = grow.undo;
  if (undo?.date !== today) return ['', ''];
  const entry = undo.tube ? state.bank.find(item => item.id === undo.tube.id) : null;
  const tube = entry ? putBack(entry, undo.tube.n, today) : null;
  const vaultMessage = tube ? ` ${unitName(tube)} is back in the vault.` : '';
  if (undo.action === 'add') {
    state.grows = state.grows.filter(batch => batch !== grow);
    if (undo.arrival) applyPlanAction(state, { stop: true });
    return [`Took ${grow.name} off the board.${vaultMessage}${putBackSources(state, undo.also)}`, ''];
  }
  if (undo.before) {
    Object.assign(grow, undo.before);
    for (const field of undo.added ?? []) delete grow[field];
  } else Object.assign(grow, { stage: undo.stage, packed: undo.packed, pins: undo.pins });
  delete grow.undo;
  return [`Undid ${undoWord(grow, undo.action)} on ${grow.name}. It’s back to ${stageLabel(grow).toLowerCase()}.${vaultMessage}${putBackSources(state, undo.also)}`, grow.id];
}

/* ---------- One container at a time ---------- */
// Marks one dish, jar or bag of a batch: value '' (in use), 'used', or 'lost:<cause>' for one that went bad. The label
// it carries stays in its place on the shelf. Once every container but the control is out, the batch closes: used up if
// any of it was used, else lost to the last cause. Returns [message, the batch's id].
export function applyUnit(state, { id, n, value, date = '' }) {
  const today = localDate(), day = date || today;
  const grow = state.grows.find(batch => batch.id === id);
  const unit = grow && unitsOf(grow).find(item => item.n === Number(n));
  if (!unit || isClosed(grow)) return ['', ''];
  const [why, cause = ''] = String(value ?? '').split(':');
  if (!['', 'used', 'lost'].includes(why)) return ['', ''];
  const saved = fieldsOf(grow);
  const others = (grow.out ?? []).filter(item => item.n !== unit.n);
  grow.out = why ? [...others, { n: unit.n, date: day, why, ...(why === 'lost' && lossCauses.includes(cause) && cause ? { cause } : {}) }] : others;
  if (!grow.out.length) delete grow.out;
  const working = unitsOf(grow).filter(item => item.n > 0), gone = working.every(item => item.state);
  const words = why === 'lost' ? `went bad${cause ? ` (${cause.charAt(0).toLowerCase() + cause.slice(1)})` : ''}` : why ? 'used up' : 'back in use';
  let message = `${working.length > 1 || unit.n === 0 ? `${grow.name}, ${unitName(unit)}` : grow.name}: ${words}.`;
  if (unit.n === 0 && why === 'lost') message += ' A control that grows means the whole load may have failed.';
  if (gone) {
    const anyUsed = working.some(item => item.state === 'used');
    grow.stage = anyUsed ? 'Finished' : 'Lost';
    grow.closed = day;
    if (!anyUsed) grow.loss = cause && lossCauses.includes(cause) ? cause : 'Other';
    message += working.length > 1 ? ` That was the last of ${grow.name}, so it’s in History now.` : ' It’s in History now.';
  }
  keepUndo(grow, 'unit', saved, today);
  return [message, grow.id];
}

// Takes one tube out of a vault entry, or puts it back: action 'used', 'lost' (it didn't grow) or 'back'. Plating one is
// adding a dish made from it. Returns [message, the entry's id].
export function applyTube(state, { id, n, action, date = '' }) {
  const today = localDate(), day = date || today;
  const entry = (state.bank ?? []).find(item => item.id === id);
  if (!entry || !isDay(day) || day > today) return ['', ''];
  if (action === 'back') {
    const tube = putBack(entry, Number(n), today);
    return tube ? [`${unitName(tube)} is back in the vault: ${entry.left} left.`, entry.id] : ['', ''];
  }
  const tube = useOne(entry, day, Number(n) || 0, action === 'lost' ? 'lost' : 'used');
  if (!tube) return ['', ''];
  return [action === 'lost' ? `${unitName(tube)} didn’t grow: ${entry.left} left. Try another, then lean on the slants.` : `${unitName(tube)} used: ${entry.left} left.`, entry.id];
}

// Saves what you wrote on one container of a batch or vault entry, word for word; with nothing typed it goes by its tag
// again. Returns the batch or entry, or null when it has nothing by that number.
export function applyLabel(state, { id, n, text }) {
  const item = findSource(state, id), number = Number(n);
  if (!item || !containersOf(item).some(unit => unit.n === number)) return null;
  const labels = { ...item.labels, [number]: cleanLabel(text) };
  if (!labels[number]) delete labels[number];
  if (Object.keys(labels).length) item.labels = labels;
  else delete item.labels;
  return item;
}

// Takes a vault just banked off again, the same day: both its entries, and its plates back as they were.
export function undoVault(state, id) {
  const today = localDate();
  const entry = (state.bank ?? []).find(item => item.id === id);
  if (entry?.undo?.date !== today) return ['', ''];
  const ids = new Set([entry.id, ...(entry.undo.with ?? [])]);
  state.bank = state.bank.filter(item => !ids.has(item.id));
  return [`Took ${bankName(entry)} off the board.${putBackSources(state, entry.undo.also)}`, ''];
}

// Ticks or unticks one step of a batch's prep list; the ticked steps are saved by key. Returns whether it saved.
export function applyPrepTick(state, { id, step, checked }) {
  const grow = state.grows.find(batch => batch.id === id);
  if (!grow || !/^[a-z]+$/.test(step ?? '')) return false;
  const ticked = new Set(grow.prep ?? []);
  if (checked) ticked.add(step);
  else ticked.delete(step);
  grow.prep = [...ticked];
  return true;
}
