// The grow planner's arithmetic: each batch's recipe in grams, its containers and their labels, what to expect and when,
// how the batch stands against that, the lane it sits in on the planner's board, and what it was made from. Pure, with
// no DOM and nothing from journal.js, which imports it; tests/planner.test.mjs covers it.
// Every number comes from route.js, or from the snapshot of it a batch saved when the planner started it, so a later
// handbook edit leaves an older batch's targets alone.
import { R, agarUse, schedule } from './route.js';
import { addDays, addMonths, bucketMix, daysBetween } from './calc.js';
import { grainPrepActive, grainPrepLabels } from './grain-prep.js';

// Stage and method names are saved in every record and backup file, so they never change; new ones are only added.
// journal.js re-exports them. 'Prep' is cooked or mixed and cooling, with nothing growing in it yet; 'Ready' is grown
// and clean, waiting for the next step to draw from it.
export const stages = ['Prep', 'Grain bag', 'Colonizing', 'Ready', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost'];
const methodOfKind = {
  oyster: 'Oyster bucket', lion: 'Lion’s mane bucket', grain: 'Grain bag', kit: 'Ready-to-fruit kit',
  lc: 'Liquid culture jar', plates: 'Agar plates'
};
export const methods = [methodOfKind.oyster, methodOfKind.lion, methodOfKind.grain, 'Small test bag', methodOfKind.kit, 'Outdoor bed or log', methodOfKind.lc, methodOfKind.plates];

// 'kit', 'oyster', 'lion', 'grain', 'lc', 'plates' or 'other', read from a batch's method.
export const kindOf = grow => Object.keys(methodOfKind).find(kind => methodOfKind[kind] === grow?.method) ?? 'other';
export const methodOf = kind => methodOfKind[kind] ?? '';
// A method as the reader sees it: your grain is made in quart jars, so 'Grain bag' reads "Grain jars".
export const methodText = method => method === methodOfKind.grain ? 'Grain jars' : method ?? '';
export const isBucket = grow => ['oyster', 'lion'].includes(kindOf(grow));
// Grain jars, broth jars and plates carry the culture along the route; they don't fruit.
const cultureKinds = ['grain', 'lc', 'plates'];
export const isCulture = grow => cultureKinds.includes(kindOf(grow));
export const fruits = grow => !isCulture(grow);
export const isClosed = grow => grow.stage === 'Finished' || grow.stage === 'Lost';

// A stage as the reader sees it; the stored name stays. Your grain is made in quart jars, so 'Grain bag' reads
// "Grain jars"; broth and plates grow rather than colonize; and grain, broth or plates that are finished are used up.
export function stageName(stage, kind = '') {
  if (stage === 'Grain bag') return 'Grain jars';
  if (stage === 'Colonizing' && (kind === 'lc' || kind === 'plates')) return 'Growing';
  if (stage === 'Finished' && cultureKinds.includes(kind)) return 'Used up';
  return stage ?? '';
}
// The stages a batch of each kind can be at, in order, as the Edit form offers them: grain, broth and plates from prep
// to used up, a bucket from prep to finished, a kit from pinning on, and a batch of any other method every stage. The
// stage a batch is at always stays in its list, so a bucket saved at 'Grain bag' keeps it, and no other batch is
// offered it.
const kindStages = {
  culture: ['Prep', 'Colonizing', 'Ready', 'Finished', 'Lost'],
  bucket: ['Prep', 'Colonizing', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost'],
  kit: ['Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost'],
  other: stages.filter(stage => stage !== 'Grain bag')
};
export function stagesFor(kind, current = '') {
  const list = cultureKinds.includes(kind) ? kindStages.culture : kind === 'oyster' || kind === 'lion' ? kindStages.bucket : kindStages[kind] ?? kindStages.other;
  return stages.filter(stage => list.includes(stage) || stage === current);
}
// The roles on the route a batch of each kind can take: a broth jar is Jar A or Jar B; plates are the clone plates,
// the clean-up plates or a restart plate grown from a vault vial.
export const kindRoles = { lc: ['jarA', 'jarB'], plates: ['clone', 'cleanup', 'restart'] };

// A kit still pinning with no pins or picks reads "Waiting for pins".
export function stageLabel(grow) {
  if (kindOf(grow) === 'grain' && grainPrepActive(grow)) return grainPrepLabels[grow.grainPrep.phase];
  if (grow.stage === 'Pinning' && kindOf(grow) === 'kit' && !grow.pins && !(grow.harvests ?? []).length) return 'Waiting for pins';
  return stageName(grow.stage, kindOf(grow));
}

// The lanes of the planner's board, one for each kind of container, in the order the culture moves through them: the
// vault's tubes, petri dishes, liquid culture, grain spawn, buckets and bags, and whatever is fruiting.
export const laneKeys = ['vault', 'dishes', 'broth', 'grain', 'blocks', 'fruiting'];
// The lane a batch sits in, or '' once it is finished or lost. A kit comes ready to fruit, so it is there from its
// first day; a bucket or bag, and a batch of any other method, moves over from Buckets & bags with its first pins.
export function laneOf(grow) {
  if (isClosed(grow)) return '';
  const lane = { plates: 'dishes', lc: 'broth', grain: 'grain', kit: 'fruiting' }[kindOf(grow)];
  return lane ?? (['Pinning', 'Fruiting', 'Resting'].includes(grow.stage) ? 'fruiting' : 'blocks');
}

// The steps a batch of each kind goes through on the board, by the stage each one is: a bucket from prep to resting,
// grain and broth from prep to ready, plates from growing to ready, and a kit from waiting for pins to resting. A kit
// waits for pins at the stage 'Pinning', so its first step goes by its label.
const journeys = {
  bucket: ['Prep', 'Colonizing', 'Pinning', 'Fruiting', 'Resting'],
  grain: ['Prep', 'Colonizing', 'Ready'],
  lc: ['Prep', 'Colonizing', 'Ready'],
  plates: ['Colonizing', 'Ready'],
  kit: ['Waiting for pins', 'Pinning', 'Fruiting', 'Resting']
};
// A batch's journey, for its card's pictures: its kind's steps, each { key, label } with the label as the reader sees
// that stage ("Growing" for broth and plates), and the phase for each part of a timed grain prep, and the step it is
// at, counted from 1. 0 when it is at none of them: a plate still in prep, a batch finished or lost, a stage its kind
// never uses, or a bucket saved at the legacy stage 'Grain bag', from before grain jars were batches of their own: its
// card shows its grain growing, which is none of a bucket's steps. Grain, broth or plates saved at that stage are
// growing. Null for a method with no journey.
export function journeyOf(grow) {
  const kind = kindOf(grow);
  if (kind === 'grain' && grow.grainPrep) {
    const phases = Object.entries(grainPrepLabels);
    const steps = [...phases.map(([phase, label]) => ({ key: 'prep', phase, label })), { key: 'colonizing', label: 'Colonizing' }, { key: 'ready', label: 'Ready' }];
    const at = isClosed(grow) ? 0 : grow.stage === 'Prep' ? phases.findIndex(([phase]) => phase === grow.grainPrep.phase) + 1 : grow.stage === 'Ready' ? steps.length : phases.length + 1;
    return { steps, at };
  }
  const list = journeys[isBucket(grow) ? 'bucket' : kind];
  if (!list) return null;
  const steps = list.map(stage => ({ key: stage === 'Waiting for pins' ? 'waiting' : stage.toLowerCase(), label: stage === 'Waiting for pins' ? stageLabel({ method: grow.method, stage: 'Pinning' }) : stageName(stage, kind) }));
  const legacy = grow.stage === 'Grain bag';
  if (isClosed(grow) || (legacy && isBucket(grow))) return { steps, at: 0 };
  const stage = legacy ? 'Colonizing' : kind === 'kit' && grow.stage === 'Pinning' ? stageLabel(grow) : grow.stage;
  return { steps, at: list.indexOf(stage) + 1 };
}

// A display range such as '1–3' as numbers, [1, 3]; a single value n as [n, n].
export function rangeOf(text) {
  const [low, high = low] = String(text).split(/[–-]/).map(Number);
  return [low, high];
}

// The handbook's buckets: an ID that starts with L is lion's mane, the rest pearl oyster. A batch is that bucket when
// it is a bucket and its name starts with the ID as a whole word, in any case: 'O1' and 'o1 round 2', not 'O10'.
export const bucketKind = id => id.startsWith('L') ? 'lion' : 'oyster';
// The culture a handbook bucket grows: lion's mane is the second culture, pearl oyster the parent.
const bucketSpecies = id => bucketKind(id) === 'lion' ? R.second.name : R.parent.name;
export const isBucketBatch = (grow, id) => isBucket(grow) && new RegExp(`^${id}\\b`, 'i').test(String(grow.name ?? '').trim());
// The handbook bucket a batch is, or ''.
export const bucketIdOf = grow => R.bucketPlan.buckets.find(id => isBucketBatch(grow, id)) ?? '';
// Every round a bucket has run, newest start first.
const bucketRounds = (grows, id) => grows.filter(grow => isBucketBatch(grow, id)).sort((a, b) => String(b.started ?? '').localeCompare(String(a.started ?? '')));
// The batch that stands for a bucket: the one running now, otherwise the newest.
export function bucketBatch(grows, id) {
  const rounds = bucketRounds(grows, id);
  return rounds.find(grow => !isClosed(grow)) ?? rounds[0];
}
// The open load of grain jars made for a handbook bucket, if there is one.
export const grainFor = (grows, id) => grows.find(grow => kindOf(grow) === 'grain' && !isClosed(grow) && grow.bucket === id);
// The bucket a load of grain is still waiting to go into: the one it was made for, or '' when it was made for none or
// that one is already running on other spawn.
export const bucketWaiting = (state, grain) => grain.bucket && !(state.grows ?? []).some(grow => isBucketBatch(grow, grain.bucket) && !isClosed(grow) && grow.stage !== 'Prep') ? grain.bucket : '';

/* ---------- Containers and their labels ---------- */
// What a batch is held in: 'plate', 'jar', 'bag', 'bucket', 'kit', or '' for any other method. Grain is in jars and wood
// in a bucket unless the batch says it is in bags, a field the planner added later.
export function vesselOf(grow) {
  const kind = kindOf(grow);
  if (grow?.vessel === 'bag' && (kind === 'grain' || isBucket(grow))) return 'bag';
  return { plates: 'plate', lc: 'jar', grain: 'jar', oyster: 'bucket', lion: 'bucket', kit: 'kit' }[kind] ?? (grow?.method === 'Small test bag' ? 'bag' : '');
}
// A batch in words: "Grain jars" or "Grain bags", "Pearl oyster bucket" or "Oyster bag".
export const vesselText = grow => vesselOf(grow) !== 'bag' || !(isBucket(grow) || kindOf(grow) === 'grain') ? methodText(grow.method)
  : kindOf(grow) === 'grain' ? 'Grain bags' : `${kindOf(grow) === 'lion' ? 'Lion’s mane' : 'Oyster'} bag`;

// What you wrote on a container yourself, word for word: the batch or bank entry keeps it in `labels` by the container's
// number ({ 1: 'PO1 P1 12/21 A' }). '' when you haven't typed it in, and it goes by the planner's tag.
const ownLabel = (item, n) => String(item?.labels?.[n] ?? '');
// One container by its tag and your own words for it: PL2 “PO1 P1 12/21 B” in a sentence, PL2 · PO1 P1 12/21 B in a list.
export const unitName = ({ tag, own }) => own && own !== tag ? `${tag} “${own}”` : tag;
export const unitChoice = ({ tag, own }) => own && own !== tag ? `${tag} · ${own}` : tag;

// Every container in a batch by its tag: plates PL1, PL2…; grain GR1, GR2… and its uninoculated control; and one jar,
// bucket, bag or kit, by its role or its name. { n, tag, own, state, date }, where own is what you wrote on it, state is
// '' while it is in use, 'used' or 'lost' once it is out (the batch's `out` list), and n is 0 for the control. A batch
// saved before the planner kept a count shows one.
export function unitsOf(grow) {
  const kind = kindOf(grow);
  const out = new Map((grow.out ?? []).map(item => [item.n, item]));
  const unit = (n, tag) => ({ n, tag, own: ownLabel(grow, n), state: out.has(n) ? (out.get(n).why === 'lost' ? 'lost' : 'used') : '', date: out.get(n)?.date ?? '' });
  if (kind === 'plates' || kind === 'grain') {
    const count = Math.min(99, Math.max(1, Math.floor(Number(grow.count)) || 1)), letters = kind === 'grain' ? 'GR' : 'PL';
    const units = Array.from({ length: count }, (_, i) => unit(i + 1, letters + (i + 1)));
    return kind === 'grain' && grow.control ? [...units, unit(0, 'Control')] : units;
  }
  return [unit(1, kind === 'lc' ? { jarA: 'Jar A', jarB: 'Jar B' }[grow.role] ?? 'Broth jar' : kind === 'kit' ? 'Kit' : bucketIdOf(grow) || String(grow.name ?? '').trim())];
}

// A batch's dishes, jars or bags while there are several, so that which one something came out of is worth saying. None
// for one on its own, and never the control.
export function severalOf(grow) {
  const units = unitsOf(grow).filter(unit => unit.n > 0);
  return units.length > 1 ? units : [];
}

// Storage types for the planner and tracker, matching the planning windows in culture-methods.js:
// [label, label code, check every (months), plan to re-bank within (months)]
export const storageTypes = {
  water: ['Sterile water vials', 'W', 12, 36],
  slant: ['Agar slants, refrigerated', 'S', 6, 12],
  frozen: ['Frozen vials at −80 °C or colder', 'F', 24, 120],
  homefrozen: ['Frozen vials in a home freezer', 'F', 3, 12],
  oil: ['Slants under mineral oil', 'O', 3, 6],
  lc: ['Liquid culture', 'LC', 1, 4],
  grain: ['Refrigerated spawn', 'GR', 1, 4],
  plate: ['Agar plates', 'PL', 1, 3],
  spores: ['Spore prints', 'SP', 12, 24]
};

// A bank entry's tubes by number, W01 to W20 for water vials and S01 to S03 for slants (letter comes from the Bank log's
// storage types): { n, tag, own, state, date, why }. `left` is what the Bank log counts and stays the truth: the numbers
// logged as used are out first, then, for tubes used before the planner kept numbers or edited in the Bank log, the
// lowest ones.
export function tubesOf(entry, letter = 'W') {
  const count = Math.max(0, Math.floor(Number(entry?.count)) || 0);
  const gone = Math.max(0, count - Math.max(0, Math.floor(Number(entry?.left)) || 0));
  const used = new Map();
  for (const item of (entry?.used ?? []).filter(({ n }) => n >= 1 && n <= count).slice(0, gone)) used.set(item.n, item);
  for (let n = 1; n <= count && used.size < gone; n += 1) if (!used.has(n)) used.set(n, { n, date: '', why: '' });
  return Array.from({ length: count }, (_, i) => {
    const item = used.get(i + 1);
    return { n: i + 1, tag: letter + String(i + 1).padStart(2, '0'), own: ownLabel(entry, i + 1), state: item ? (item.why === 'lost' ? 'lost' : 'used') : '', date: item?.date ?? '', why: item?.why ?? '' };
  });
}

// An entry's tubes by number, with the letter its storage type puts on the label (W07, S01).
export const entryTubes = entry => tubesOf(entry, (storageTypes[entry.type] ?? storageTypes.water)[1]);

// What the guide would write on each container, as the bench cards have it: the culture code, its P number, the container
// and the date it was made ("PO1 · P1 · PL1 · 2026-12-20"). A named jar, a bucket and a bag lead with their own name,
// since that is what you look for on the shelf ("O1 · PO1 · P5 · 2026-12-20").
export function labelText(state, grow, unit) {
  const passage = grow.passage ?? '';
  const culture = [codeOf(state, grow), passage === '' ? '' : 'P' + passage];
  const date = [grow.packed || grow.started || '', kindOf(grow) === 'plates' ? grow.transferredTime : ''].filter(Boolean).join(' ');
  if (unit.n === 0) return [...culture, 'Control', date].filter(Boolean).join(' · ');
  const leads = !['plates', 'grain'].includes(kindOf(grow));
  return (leads ? [unit.tag, ...culture, date] : [...culture, unit.tag, date]).filter(Boolean).join(' · ');
}
export const tubeLabel = (entry, tube) => [entry.code, 'P' + entry.generation, tube.tag, entry.banked].filter(Boolean).join(' · ');

// The days the run sheet puts from one task to a later one that follows from it (route.js schedule): clone day to the
// clean-up transfer, the transfer to banking, and banking to proving the vault. 0 if the later one doesn't follow it.
function runSheetDays(from, to) {
  let days = 0;
  for (let task = schedule.find(item => item.id === to); task; task = schedule.find(item => item.id === task.after)) {
    if (task.id === from) return days;
    days += task.days;
  }
  return 0;
}
// The day the run sheet proves a vault entry: one plug (or a slant's scraping) on a fresh plate, its days after banking.
export const proofDate = entry => entry?.banked ? addDays(entry.banked, runSheetDays('bank', 'prove')) : '';

// The run sheet (today.js) as the board knows it, so what you record in the planner never has to be ticked off twice. A
// task you haven't marked yourself is done on the day the first culture's batches or vault show it was, and a repeating
// job each time they show it again. A lost batch counts for nothing, since its task is still to do, and a failed check
// proves no vault. None of this is saved, so undoing a step on the board undoes it here. Returns the plan with those
// dates in done and loops, and in board the address of what each was read from: { taskId: '#grows/<batch>' }.
export const checkPassed = 'Viability check passed';
export function planOf(state, today) {
  const plan = state.plan ?? {};
  if (!plan.arrival) return plan;
  const mine = item => sameStrain(strainOrParent(item), R.parent.name);
  const batches = (state.grows ?? []).filter(grow => grow.stage !== 'Lost' && mine(grow)), bank = (state.bank ?? []).filter(mine);
  const of = (kind, role) => batches.filter(grow => kindOf(grow) === kind && (!role || grow.role === role));
  // What has such a date by today, in date order, and the first on each of those days.
  const dated = (list, dateOf) => list.map(item => ({ href: `#grows/${isBankEntry(item) ? 'vault-' : ''}${item.id}`, date: dateOf(item) || '' }))
    .filter(item => item.date && item.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  const days = (list, dateOf) => dated(list, dateOf).filter((item, i, all) => item.date !== all[i - 1]?.date);
  const started = grow => grow.started, inoculated = grow => grow.stage === 'Prep' ? '' : grow.started, packed = grow => grow.packed, banked = entry => entry.banked;
  const picked = grow => (grow.harvests ?? []).map(pick => pick.date).sort()[0], pinned = grow => grow.pins || picked(grow);
  const kits = of('kit'), broth = of('lc').filter(jar => jar.role), buckets = batches.filter(isBucket);
  const grain = days(of('grain'), inoculated), jarB = days(of('lc', 'jarB'), inoculated), pails = dated(buckets, packed);
  const first = {
    pot: dated(broth, jar => jar.prepared || jar.started)[0], controls: dated(broth, inoculated)[0], pins: dated(kits, pinned)[0], kitpick: dated(kits, picked)[0],
    kitbonus: dated(kits, kit => kit.events?.find(event => event.what === 'soak')?.date)[0], clone: dated(of('plates', 'clone'), started)[0], cleanup: dated(of('plates', 'cleanup'), started)[0],
    bank: dated(bank, banked)[0], jarb: jarB[0], prove: dated(of('plates', 'restart'), started)[0], proved: dated(bank, entry => entry.log?.find(line => line.text === checkPassed)?.date)[0],
    grain1: grain[0], pack1: pails[0], pins1: dated(buckets, pinned)[0], pick1: dated(buckets, picked)[0], grain2: grain[1], pack2: pails[1]
  };
  // What came out of a step shows the step was done, even if its own batch was never added.
  for (const [before, after] of [['cleanup', 'bank'], ['clone', 'cleanup'], ['prove', 'proved'], ['grain1', 'pack1'], ['grain2', 'pack2']]) first[before] ??= first[after];
  const again = {
    grain: grain.slice(2), jarb: jarB.slice(1), restart: days(of('lc', 'jarA'), inoculated).slice(1),
    slants: days(bank.filter(entry => entry.type === 'slant'), banked).slice(1), rebank: days(bank.filter(entry => entry.type === 'water'), banked).slice(1)
  };
  const done = { ...plan.done }, board = {}, loops = { ...plan.loops };
  for (const [id, item] of Object.entries(first)) if (item && !done[id]) [done[id], board[id]] = [item.date, item.href];
  for (const [id, list] of Object.entries(again)) if (list.length) loops[id] = [...new Set([...(loops[id] ?? []), ...list.map(item => item.date)])].sort();
  return { ...plan, done, loops, board };
}

// The numbers the planner reads from route.js for one kind of batch, as copies, so a snapshot never shares an array with R.
// A kit: its pin and harvest days, which are the oyster kit's booklet, so a kit of the second culture's strain has none.
// Broth: the days it sits to show it stays clear, the days it grows, and the months before a fresh Jar A or Jar B.
// Plates: the run sheet's days from cloning to the clean-up transfer and from that transfer to banking, and the weeks
// a plug from the vault may take to revive.
function liveTargets(kind, strain = '') {
  const grainWeeks = rangeOf(R.grain.weeks);
  if (kind === 'kit') return sameStrain(strain, R.second.name) ? { kind } : { kind, pinDays: [...R.kit.pinDays], harvestDays: [...R.kit.harvestDays] };
  if (kind === 'grain') return { kind, grainWeeks, shakeDays: [...R.grain.shakeDays] };
  if (kind === 'lc') return { kind, clearDays: R.broth.clearCheckDays, growDays: rangeOf(R.broth.growDays), jarAMonths: rangeOf(R.working.jarAMonths), jarBMonths: rangeOf(R.working.jarBMonths) };
  if (kind === 'plates') return { kind, cleanupDays: runSheetDays('clone', 'cleanup'), bankDays: runSheetDays('cleanup', 'bank'), reviveWeeks: R.bank.reviveWeeks };
  if (kind !== 'oyster' && kind !== 'lion') return { kind };
  const plan = R.bucketPlan, species = plan[kind];
  return {
    kind, pelletsG: plan.pelletsG, waterG: plan.waterG, spawnPercent: species.spawnPercent, grainWeeks,
    colonizeWeeks: rangeOf(plan.colonizeWeeks), flushWeeks: plan.flushWeeks.map(weeks => [...weeks]), flushes: rangeOf(species.flushes),
    firstG: [...species.firstG], secondG: [...species.secondG], totalG: [...species.totalG]
  };
}

// What the planner saves on a batch it starts: today's numbers for its kind (and, for a kit, its strain), and the date
// they were saved.
export const targetsSnapshot = (kind, saved, strain = '') => ({ ...liveTargets(kind, strain), saved });

// A batch's targets: its snapshot, over today's numbers for anything the snapshot lacks. A snapshot saved for another
// kind (the method was changed since) is ignored.
export function targetsFor(grow) {
  const kind = kindOf(grow);
  const live = liveTargets(kind, strainOf(grow));
  return grow?.targets?.kind === kind ? { ...live, ...grow.targets } : live;
}

// A bucket's recipe in grams, from calc.js's bucketMix so the planner and the calculators agree: pellets, water,
// hydrated pellets, the spawn's percent and grams, the dry rye to cook and the quart jars it takes (not counting the
// control), and the packed total. Weighed pellets (dry) scale everything after them, as the handbook's scale rows do;
// plannedG stays the target. Null for anything but a bucket.
export function recipeFor(grow) {
  if (!isBucket(grow)) return null;
  const t = targetsFor(grow);
  const pelletsG = Number(grow.dry) > 0 ? Number(grow.dry) : t.pelletsG;
  const mix = bucketMix({ pelletsG, waterRatio: t.waterG / t.pelletsG, spawnPercent: t.spawnPercent });
  return {
    pelletsG, waterG: mix.waterG, hydratedG: mix.hydratedG, spawnPercent: mix.spawnPercent, spawnG: mix.spawnG,
    ryeG: mix.ryeG, jars: mix.jars, recommendedRyeG: mix.recommendedRyeG, recommendedJars: mix.recommendedJars, packedG: mix.totalG, plannedG: t.pelletsG, scaled: pelletsG !== t.pelletsG
  };
}

// The recipe a load of grain jars is made for: its bucket's, from the round running in that bucket if there is one, or
// else the handbook's for the bucket's species. Null for grain tied to no bucket.
export function grainRecipe(state, grow) {
  if (!grow.bucket || !R.bucketPlan.buckets.includes(grow.bucket)) return null;
  const running = (state.grows ?? []).find(batch => isBucketBatch(batch, grow.bucket) && !isClosed(batch));
  return recipeFor(running ?? { method: methodOf(bucketKind(grow.bucket)) });
}

/* ---------- What a batch was made from ---------- */
// A batch's source is the id of the batch or bank entry it came from. A move that inoculates, packs, starts one batch
// from another or banks picks the best candidate, and the child takes its strain and passage.
// Strain names match however they are typed: by their letters and digits alone, in any case and any script, so
// "Lion’s mane", "Lion's mane", "lions mane", "LION'S  MANE" and "Lion's-mane" are one strain, and "Pearl oyster" is
// "pearl-oyster". The modifier-letter apostrophe (ʼ) some keyboards type counts as an apostrophe, not a letter. A name
// with no letter or digit keeps its trimmed lowercase text, so it never matches a batch with no strain.
export const strainKey = text => {
  const plain = String(text ?? '').trim();
  return plain.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]|\u{2BC}/gu, '') || plain.toLowerCase();
};
export const sameStrain = (a, b) => strainKey(a) === strainKey(b);
export const strainOf = item => item?.species ?? item?.strain ?? '';
// A batch's or bank entry's strain, or the parent's when none was recorded, which is what the Edit form fills in.
export const strainOrParent = item => strainOf(item) || R.parent.name;
// A strain typed into a form, as it is saved: in the route's own spelling when it is one of the two cultures, so every
// page that prints or groups by it agrees, and otherwise as typed, trimmed.
export const routeStrain = text => {
  const typed = String(text ?? '').trim();
  return [R.parent.name, R.second.name].find(name => sameStrain(name, typed)) ?? typed;
};
// The second culture's code for a batch, bank entry or row of its strain, and '' for any other. The parent's rows have
// always gone by their own keys and names, so only the second culture's carry a code ("LM1 Jar A").
export const secondCode = item => sameStrain(strainOrParent(item), R.second.name) ? R.second.code : '';
// The key of a culture's row in plannedBatches: the step alone for the parent's rows, as they have always been, and the
// step with the code for the second culture's (jarA-LM1). Keys are never saved.
export const rowKey = (step, code) => code ? `${step}-${code}` : step;
const newestFirst = (a, b) => String(b.started ?? '').localeCompare(String(a.started ?? ''));
const readyFirst = (a, b) => (b.stage === 'Ready') - (a.stage === 'Ready') || newestFirst(a, b);
const jarRank = role => ({ jarB: 0, jarA: 1 })[role] ?? 2;
// The plates a Jar A draws from, best first: a restart plate grown from a vault vial, the clean-up plates, plates with
// no role, and the clone plates last.
const plateRank = role => ({ restart: 0, cleanup: 1, clone: 3 })[role] ?? 2;

// What a move can name as the source, best first. target is the batch being made or moved ({ id, kind, role, bucket,
// species }), or { kind: 'vault', species } for banking a culture's vault. Nothing still in prep is a source: it has
// nothing growing in it. Jars, plates and the vault draw only from the target's own strain, a batch saved with no strain
// counting as the parent's, so one culture's moves never take, or ask about, the other's.
//   A bucket: the grain made for it, ready before still colonizing (you pack when it looks fully white, marked or not),
//   else ready grain of its strain made for no bucket.
//   Grain jars: a ready broth jar of the same strain, Jar B before Jar A.
//   Jar B: the open Jar A, ready first. Jar A: open plates, a restart plate first, then the clean-up plates, then any
//   other, and the clone plates last; ready before growing within each, newest first.
//   Clone plates: the kit. Clean-up plates: the clone plates. A restart plate: the vault's water vials of its strain
//   with a vial left, lowest P number first. The vault: the clean-up plates, else any open plates.
export function sourceCandidates(state, target) {
  const grows = (state.grows ?? []).filter(grow => grow.id !== target.id);
  const open = kind => grows.filter(grow => kindOf(grow) === kind && !isClosed(grow) && grow.stage !== 'Prep');
  const { kind, role } = target;
  const own = item => sameStrain(strainOrParent(item), strainOrParent(target));
  if (kind === 'oyster' || kind === 'lion') {
    const grain = open('grain');
    const made = target.bucket ? grain.filter(grow => grow.bucket === target.bucket).sort(readyFirst) : [];
    return made.length ? made : grain.filter(grow => grow.stage === 'Ready' && !grow.bucket && sameStrain(grow.species, target.species)).sort(newestFirst);
  }
  if (kind === 'grain') return open('lc').filter(grow => grow.stage === 'Ready' && sameStrain(grow.species, target.species)).sort((a, b) => jarRank(a.role) - jarRank(b.role) || newestFirst(a, b));
  if (kind === 'lc') return role === 'jarB' ? open('lc').filter(grow => grow.role === 'jarA' && own(grow)).sort(readyFirst) : open('plates').filter(own).sort((a, b) => plateRank(a.role) - plateRank(b.role) || readyFirst(a, b));
  if (kind === 'plates' && role === 'restart') return vialsFor(state, target.species);
  if (kind === 'plates' && role === 'clone') {
    const kits = grows.filter(grow => kindOf(grow) === 'kit' && own(grow)).sort(newestFirst);
    const running = kits.filter(grow => !isClosed(grow));
    return running.length ? running : kits.slice(0, 1);
  }
  if (kind === 'plates' && role === 'cleanup') return open('plates').filter(grow => grow.role === 'clone' && own(grow)).sort(readyFirst);
  if (kind === 'vault') {
    const plates = open('plates').filter(own).sort(newestFirst);
    const cleanup = plates.filter(grow => grow.role === 'cleanup');
    return cleanup.length ? cleanup : plates;
  }
  return [];
}

// The vault's water-vial entries of a strain with a vial left, lowest P number first, then the oldest: what a restart
// plate is plated from.
export const vialsFor = (state, species) => (state.bank ?? [])
  .filter(entry => entry.type === 'water' && entry.left > 0 && sameStrain(entry.strain, species))
  .sort((a, b) => Number(a.generation) - Number(b.generation) || String(a.banked ?? '').localeCompare(String(b.banked ?? '')));

// A move asks which source only when the candidates aren't all one strain; otherwise it takes the first.
export const needsChoice = list => new Set(list.map(item => strainKey(strainOf(item)))).size > 1;

// A batch or a bank entry by its id.
export const findSource = (state, id) => id ? (state.grows ?? []).find(grow => grow.id === id) ?? (state.bank ?? []).find(entry => entry.id === id) : undefined;
// What a form's Made from holds: a source's id and, when it says which one of several containers it was, a colon and that
// one's number ("<id>:2"). Returns [the source, the number or null]; the batch keeps them as `source` and `sourceUnit`.
export function pickedSource(state, value) {
  const [id, n] = String(value ?? '').split(':');
  return [findSource(state, id), Number(n) || null];
}
export const sourceValue = item => item?.source ? item.source + (item.sourceUnit ? `:${item.sourceUnit}` : '') : '';
export const isBankEntry = item => Boolean(item) && 'generation' in item && !('method' in item);
// A bank entry by name, for a lineage line or the Made from list: "PO1 vault vials", "PO1 backup slants".
export const bankName = entry => `${entry.code || entry.strain} ${({ water: 'vault vials', slant: R.names.slants })[entry.type] ?? 'bank entry'}`;
export const sourceName = item => isBankEntry(item) ? bankName(item) : item.name;

// What a batch was made from, nearest first, following each source in turn; it stops at an id no longer saved, and
// never visits a batch twice.
export function sourceChain(state, grow) {
  const chain = [], seen = new Set([grow.id]);
  for (let item = findSource(state, grow.source); item && !seen.has(item.id); item = findSource(state, item.source)) {
    seen.add(item.id);
    chain.push(item);
  }
  return chain;
}

// Explicit sources for a broth transfer. The usual suggestions stay in sourceCandidates.
export const brothSourceBatches = (state, targetId) => (state.grows ?? []).filter(grow =>
  isCulture(grow) && grow.stage !== 'Prep' && grow.stage !== 'Lost' && grow.id !== targetId
    && (!targetId || !sourceChain(state, grow).some(item => item.id === targetId)));

// The passage a batch takes from its source: one transfer more, counting a fruited kit as P0 whatever was typed, except
// that the vault keeps its plate's number and a bucket its grain's (the Edit form's help explains the counting). Null
// when the source has no number.
export function passageFrom(source, kind) {
  if (!source) return null;
  const base = isBankEntry(source) ? source.generation : kindOf(source) === 'kit' ? 0 : source.passage;
  if (base === null || base === undefined || base === '' || !Number.isFinite(Number(base))) return null;
  return Number(base) + (kind === 'vault' || kind === 'oyster' || kind === 'lion' ? 0 : 1);
}

// The culture code a batch carries: a bank entry's on its chain, else the code that leads its oldest source's culture
// field (the kit's "PO1 · P0 · kit"), else the route's code for its strain, or ''.
export function codeOf(state, grow) {
  const chain = [grow, ...sourceChain(state, grow)];
  const banked = chain.find(item => isBankEntry(item) && item.code);
  if (banked) return banked.code;
  const lead = String(chain.at(-1).culture ?? '').split(' · ')[0].trim();
  if (/^[A-Z]{1,4}\d{1,3}$/.test(lead)) return lead;
  if (sameStrain(strainOf(grow), R.parent.name)) return R.parent.code;
  if (sameStrain(strainOf(grow), R.second.name)) return R.second.code;
  return '';
}

/* ---------- Harvests ---------- */
// A pick saved without a flush number joins the flush before it, unless it comes this many days or more after the
// last pick. A grouping rule for showing older harvests, not a growing number.
export const newFlushGapDays = 7;

// Every pick in date order with its flush: its own number if it has one, otherwise the gap rule's.
function numbered(grow) {
  let previous = null;
  return [...(grow.harvests ?? [])].sort((a, b) => a.date.localeCompare(b.date)).map(pick => {
    const own = Number(pick.flush);
    const flush = Number.isInteger(own) && own >= 1 ? own
      : previous ? previous.flush + (daysBetween(previous.date, pick.date) >= newFlushGapDays ? 1 : 0) : 1;
    previous = { flush, date: pick.date };
    return { pick, flush };
  });
}

// Harvests grouped by flush, in flush order: the flush number, the date of its first pick, its grams and its picks.
export function flushesOf(grow) {
  const groups = new Map();
  for (const { pick, flush } of numbered(grow)) {
    if (!groups.has(flush)) groups.set(flush, { flush, date: pick.date, grams: 0, harvests: [] });
    const group = groups.get(flush);
    group.grams += Number(pick.weight) || 0;
    group.harvests.push(pick);
  }
  return [...groups.values()].sort((a, b) => a.flush - b.flush);
}

// The flush a pick on `date` belongs to, as the harvest form's default: by the same rule, except that a batch resting,
// or pinning again after picks, is on to the flush after its last.
export function nextFlush(grow, date) {
  const before = numbered(grow).filter(({ pick }) => pick.date <= date);
  if (!before.length) return 1;
  if (grow.stage === 'Resting' || grow.stage === 'Pinning') return Math.max(...before.map(({ flush }) => flush)) + 1;
  const previous = before.at(-1);
  return previous.flush + (daysBetween(previous.pick.date, date) >= newFlushGapDays ? 1 : 0);
}

// Where grams stand against a target range.
export const standing = (grams, [low, high]) => grams < low ? 'below' : grams > high ? 'above' : 'within';

/* ---------- What to expect ---------- */
// A recorded date against its window: early, on time or late. With nothing recorded: due while the window is open,
// late once it has passed, and nothing before it opens. An optional milestone is never late, and nothing pending is
// once the batch is finished or lost. One judged by eye (byEye) is due from its date on and never late, and never
// early either, unless it says what an early record means (early): the clear-broth check, recorded by inoculating,
// was skipped when the jar was inoculated before its day. A best guess (guess) past the window keeps it from being late
// until that day too: pins that came late put the first flush off, whatever the handbook's weeks say.
function timingOf(milestone, today, closed) {
  const { recorded, from, to, optional, byEye, early, guess } = milestone;
  if (recorded && byEye) return early && recorded.date && from && recorded.date < from ? 'early' : '';
  if (recorded) return recorded.date && from ? (recorded.date < from ? 'early' : recorded.date > to ? 'late' : 'on time') : '';
  if (closed || !from) return '';
  if (today <= to || byEye) return today >= from ? 'due' : '';
  if (guess && today <= guess) return 'due';
  return optional ? '' : 'late';
}

const flushLabels = ['First flush', 'Second flush', 'Third flush'];

// The events a batch expects, in order. Each has a key and a label; its window, counted from the date it waits on
// (`after`: packing, inoculating, injecting or starting) by `span` days, weeks or months, as ISO dates `from` and `to`,
// or '' until that date exists; a gram target or null; whether it is a pick, whether it is optional and whether it is
// judged by eye; what was recorded ({ date, grams }, where date is '' when the batch has plainly moved past it without
// one); and its timing word. One judged by eye is due "about" its date, or, marked `by`, by its date at the latest. A pick
// also has a best guess (guess), one date inside or after its window, once something recorded says more than the
// handbook's weeks: the run sheet's days from first pins to the first pick, and for a later flush the handbook's gap
// between flushes, counted from the first pick of the one before, or from its guess when late pins have pushed it back.
//   A bucket: colonized (recorded by its first pins), and a first, second and, when the species' flush range reaches
//   three, third flush; flushes past the range's low end are optional. A bucket saved before grain jars were batches
//   of their own expects its grain fully white first, until it is packed.
//   A kit: pins, and a first harvest, in the oyster kit booklet's days; a kit of the second culture, which has none of
//   them, expects nothing. Grain: its one shake, once about a third white, recorded by `shaken` and passed over once its
//   window has closed; and fully white, when it can be mixed in. Both are counted from inoculating.
//   A broth jar: the clear-broth check, judged by eye a few days after the broth is made and recorded by inoculating,
//   with the day it was inoculated; ready, counted from inoculating; and for Jar A or Jar B, the fresh jar that
//   replaces it, in the route's months.
//   Clone plates: ready for the clean-up transfer; clean-up plates: ready to bank. Each is judged by eye, about the
//   run sheet's days after the plates were started, and recorded by marking them ready. A restart plate: grown clean
//   for Jar A within the weeks a plug from the vault may take to revive. Plates with no role: grown out, in the days the
//   run sheet gives a clean-up plate. Anything else: nothing.
// The second culture's labels name its own jar and vault ("New LM1 Jar B"); the parent's read as they always have.
export function milestones(grow, today) {
  const kind = kindOf(grow), t = targetsFor(grow);
  const code = secondCode(grow), own = name => code ? `${code} ${name}` : name;
  const flushes = flushesOf(grow);
  const flush = n => flushes.find(group => group.flush === n);
  const picked = n => flush(n) ? { date: flush(n).date, grams: flush(n).grams } : null;
  const list = [];
  const add = (key, label, after, anchor, span, unit, extra) => {
    const shift = (date, n) => unit === 'months' ? addMonths(date, n) : addDays(date, n * (unit === 'weeks' ? 7 : 1));
    const [from, to] = anchor ? [shift(anchor, span[0]), shift(anchor, span[1])] : ['', ''];
    list.push({ key, label, after, span, unit, from, to, targetG: null, pick: false, optional: false, byEye: false, guess: '', recorded: null, ...extra });
  };
  // The first pick's best guess, from the first pins.
  const afterPins = days => grow.pins ? addDays(grow.pins, days) : '';
  // Grain, broth and plates grow from the day they are inoculated, so nothing is dated while they are in prep.
  const inoculated = grow.stage === 'Prep' ? '' : grow.started;
  // What marking it ready records: its date, or done without one once it has plainly moved past.
  const readied = grow.ready ? { date: grow.ready } : ['Ready', 'Finished', 'Pinning', 'Fruiting', 'Resting'].includes(grow.stage) ? { date: '' } : null;
  if (kind === 'kit' && t.pinDays && t.harvestDays) {
    const pinned = grow.pins ? { date: grow.pins } : flushes.length || ['Fruiting', 'Resting'].includes(grow.stage) ? { date: '' } : null;
    add('pins', 'Pins', 'starting', grow.started, t.pinDays, 'days', { recorded: pinned });
    add('harvest', 'First harvest', 'starting', grow.started, t.harvestDays, 'days', { pick: true, recorded: picked(1), guess: afterPins(runSheetDays('pins', 'kitpick')) });
  }
  if (kind === 'grain') add('shake', 'Shake, once about a third white', 'inoculating', inoculated, t.shakeDays, 'days', { optional: true, recorded: grow.shaken ? { date: grow.shaken } : readied ? { date: '' } : null });
  if (kind === 'grain') add('grain', 'Grain fully white', 'inoculating', inoculated, t.grainWeeks, 'weeks', { recorded: readied });
  if (kind === 'lc') {
    const brothMade = grow.prepared || (grow.stage === 'Prep' ? grow.started : '');
    add('control', 'Clear-broth check', 'making the broth', brothMade, [t.clearDays, t.clearDays], 'days', { byEye: true, early: 'check skipped', recorded: grow.stage === 'Prep' ? null : { date: inoculated ?? '' } });
    add('ready', 'Ready', 'inoculating', inoculated, t.growDays, 'days', { recorded: readied });
    if (grow.role === 'jarA') add('replace', `Restart from the ${own('vault')}`, 'inoculating', inoculated, t.jarAMonths, 'months');
    if (grow.role === 'jarB') add('replace', `New ${own('Jar B')}`, 'inoculating', inoculated, t.jarBMonths, 'months');
  }
  if (kind === 'plates' && grow.role === 'clone') add('cleanup', 'Ready for the clean-up transfer', 'cloning', grow.started, [t.cleanupDays, t.cleanupDays], 'days', { byEye: true, recorded: readied });
  if (kind === 'plates' && grow.role === 'cleanup') add('bank', 'Ready to bank', 'the transfer', grow.started, [t.bankDays, t.bankDays], 'days', { byEye: true, recorded: readied });
  if (kind === 'plates' && grow.role === 'restart') add('revive', `Grown clean for ${own('Jar A')}`, 'plating', grow.started, [t.reviveWeeks, t.reviveWeeks], 'weeks', { byEye: true, by: true, recorded: readied });
  if (kind === 'plates' && !kindRoles.plates.includes(grow.role)) add('grown', 'Grown out', 'starting', inoculated, [t.bankDays, t.bankDays], 'days', { byEye: true, recorded: readied });
  if (isBucket(grow) && !grow.packed && !grow.prepared && grow.stage !== 'Prep') {
    const used = grow.stage && !['Grain bag', 'Lost'].includes(grow.stage) ? { date: '' } : null;
    add('grain', 'Grain fully white', 'injecting', grow.started, t.grainWeeks, 'weeks', { recorded: used });
  }
  if (isBucket(grow)) {
    const colonized = grow.pins ? { date: grow.pins } : flushes.length || ['Pinning', 'Fruiting', 'Resting'].includes(grow.stage) ? { date: '' } : null;
    add('colonized', 'Colonized', 'packing', grow.packed, t.colonizeWeeks, 'weeks', { recorded: colonized });
    const count = Math.min(t.flushes[1] >= 3 ? 3 : 2, t.flushWeeks.length);
    for (let n = 1; n <= count; n += 1) {
      // The flush before it, from its first pick, or from its own guess when that has slipped past the handbook's weeks.
      const earlier = list.at(-1), slipped = n > 1 && !flush(n - 1) && earlier.guess > earlier.to ? earlier.guess : '';
      const before = n > 1 ? flush(n - 1)?.date ?? slipped : '', gap = n > 1 ? 7 * (t.flushWeeks[n - 1][0] - t.flushWeeks[n - 2][0]) : 0;
      add('flush' + n, flushLabels[n - 1], 'packing', grow.packed, t.flushWeeks[n - 1], 'weeks', {
        targetG: [t.firstG, t.secondG][n - 1] ?? null, pick: true, optional: n > t.flushes[0], recorded: picked(n),
        guess: n === 1 ? afterPins(runSheetDays('pins1', 'pick1')) : before ? addDays(before, gap) : ''
      });
    }
  }
  const closed = isClosed(grow);
  for (const milestone of list) milestone.timing = timingOf(milestone, today, closed);
  return list;
}

// Where a batch stands today: its stage, the days since its anchor date (packed once it is packed, the day its prep
// began while it is in prep, otherwise started), and the next milestone to watch: the first with nothing recorded,
// passing over an optional one whose window has closed, and over Colonized until it is late, since only first pins
// record it and the first flush's window is the one to plan around. None once the batch is finished or lost. Its
// milestones come along, so a card needn't work them out twice.
export function statusOf(grow, today) {
  const anchor = grow.packed ? 'packed' : grow.stage === 'Prep' && grow.prepared ? 'prepared' : 'started';
  const list = milestones(grow, today);
  const over = item => item.optional && item.to && today > item.to && !(item.guess && today <= item.guess);
  const watch = item => !item.recorded && !over(item) && (item.key !== 'colonized' || item.timing === 'late');
  const next = isClosed(grow) ? null : list.find(watch) ?? null;
  return { stage: grow.stage, anchor, days: grow[anchor] ? daysBetween(grow[anchor], today) : null, next, milestones: list };
}

/* ---------- Next on the route ---------- */
// What the route starts next: each culture's rows and then its handbook buckets, the parent's first (with the pearl
// oyster buckets), then the second culture's (with the lion's mane buckets). A culture's rows come in the order of each
// one's first job: the kit while there is no kit batch; Jar A and Jar B, whose broth is made at the pot run before clone
// day, whenever no open jar has that role or every open one has come due for replacing; the clone plates, then the
// clean-up plates, each until a batch of them exists; the vault while the bank log has nothing of its strain; and a
// restart plate while a later round of Jar A waits, the vault has a water vial of its strain left and no restart plate
// is open. Each of its buckets with nothing running in it follows, with the open grain made for it, if any. The jars,
// the restart plate and the buckets are reused, so one comes back for its next round: the first is named alone, a later
// one "Jar B round 2" or "O1 round 2", counting every earlier round. With no today given, no jar is due for
// replacing.
// A culture's rows go by its strain: only its own batches and bank entries hide them, bring them back or count toward
// their rounds, and one saved with no strain counts as the parent's. The second culture's rows wait for its kit: until it
// has begun, with a kit, plates or a broth jar of its strain or a bank entry of it (grain jars and buckets don't count),
// only its kit's row shows; once it has, the kit's row goes and the others follow these rules, so a culture begun from a
// syringe has no kit row. The second culture's keys and names carry its code (rowKey, "LM1 Jar A"); the parent's keep
// the ones they have always had. The buckets go by their own ids.
export function plannedBatches(state, today = '') {
  const grows = state.grows ?? [];
  const planned = [];
  const named = (name, round) => round === 1 ? name : `${name} round ${round}`;
  // A jar whose replacement's window has opened: a fresh Jar A from the vault, or a new Jar B from Jar A.
  const replaceDue = jar => Boolean(today) && milestones(jar, today).some(item => item.key === 'replace' && item.from && item.from <= today);
  for (const culture of [R.parent, R.second]) {
    const species = culture.name, code = culture === R.parent ? '' : culture.code;
    const key = step => rowKey(step, code);
    // A row's name: the parent's as it has always read, the second culture's with its code.
    const name = (parents, seconds) => code ? seconds : parents;
    const ofStrain = item => sameStrain(strainOrParent(item), species);
    const ours = grows.filter(ofStrain);
    const withRole = (kind, role) => ours.filter(grow => kindOf(grow) === kind && grow.role === role);
    const banked = (state.bank ?? []).some(ofStrain);
    const begun = banked || ours.some(grow => ['kit', 'plates', 'lc'].includes(kindOf(grow)));
    const kitRow = code ? !begun : !ours.some(grow => kindOf(grow) === 'kit');
    if (kitRow) planned.push({ key: key('kit'), kind: 'kit', name: `${species} kit`, species, method: methodOf('kit'), round: 1 });
    if (!code || begun) {
      for (const [role, jar] of [['jarA', 'Jar A'], ['jarB', 'Jar B']]) {
        const jars = withRole('lc', role);
        const open = jars.filter(grow => !isClosed(grow));
        if (open.length && !open.every(replaceDue)) continue;
        const round = jars.length + 1;
        planned.push({ key: key(role), kind: 'lc', role, name: named(name(jar, `${code} ${jar}`), round), species, method: methodOf('lc'), count: 1, round });
      }
      for (const [role, plates, count] of [['clone', 'Clone plates', R.clone.plates], ['cleanup', 'Clean-up plates', R.bank.cleanupPlates]]) {
        const title = name(plates, `${code} ${plates.toLowerCase()}`);
        if (!withRole('plates', role).length) planned.push({ key: key(role), kind: 'plates', role, name: title, species, method: methodOf('plates'), count, round: 1 });
      }
      if (!banked) planned.push({ key: key('vault'), kind: 'vault', name: name('The vault', `The ${code} vault`), species, round: 1 });
      const restarts = withRole('plates', 'restart');
      const nextJarA = planned.find(plan => plan.key === key('jarA') && plan.round > 1);
      if (nextJarA && vialsFor(state, species).length && !restarts.some(grow => !isClosed(grow))) {
        const round = restarts.length + 1;
        const count = agarUse.find(row => row.step === 'restart')?.plates ?? 1;
        planned.push({ key: key('restart'), kind: 'plates', role: 'restart', name: named(name('Restart plate', `${code} restart plate`), round), species, method: methodOf('plates'), count, round, feeds: nextJarA.name });
      }
    }
    for (const id of R.bucketPlan.buckets.filter(bucket => bucketSpecies(bucket) === species)) {
      const rounds = bucketRounds(grows, id);
      if (rounds.some(grow => !isClosed(grow))) continue;
      const kind = bucketKind(id), round = rounds.length + 1;
      planned.push({ key: id, kind, name: named(id, round), species, method: methodOf(kind), round, grain: grainFor(grows, id) });
    }
  }
  return planned;
}

// When a row's turn comes, from what it waits on: the date its source is expected to be grown, or was marked ready
// ({ date, by: the source }), or null when nothing on the board says. The clean-up plates wait on the clone plates; the
// vault and Jar A on the clean-up plates (a later Jar A on its restart plate); Jar B on Jar A; the clone plates on the
// kit's first pins; a bucket on the grain made for it; and grain (a plan of kind 'grain') on Jar B.
export function plannedWhen(state, plan, today) {
  const ofStrain = item => sameStrain(strainOrParent(item), plan.species);
  const open = (state.grows ?? []).filter(grow => !isClosed(grow) && ofStrain(grow));
  const find = (kind, role) => open.find(grow => kindOf(grow) === kind && (!role || grow.role === role));
  const waits = plan.grain ? [plan.grain, 'grain'] : {
    clone: [find('kit'), 'pins'], cleanup: [find('plates', 'clone'), 'cleanup'], vault: [find('plates', 'cleanup'), 'bank'],
    jarA: find('plates', 'restart') ? [find('plates', 'restart'), 'revive'] : [find('plates', 'cleanup'), 'bank'], jarB: [find('lc', 'jarA'), 'ready'],
    grain: [find('lc', 'jarB'), 'ready']
  }[plan.role ?? plan.kind];
  if (!waits?.[0]) return null;
  const [by, key] = waits, milestone = milestones(by, today).find(item => item.key === key);
  if (!milestone) return null;
  const date = milestone.recorded ? milestone.recorded.date || today : milestone.from;
  return date ? { date, by, ready: Boolean(milestone.recorded) } : null;
}

/* ---------- The timeline ---------- */
// A batch's timeline for its tile and its drawer: from the day it began to the end of what it expects next (whole: every
// window it has), or today if that is later, with each milestone's window and what was recorded. Places are percents
// along it. Null when there is nothing dated to draw. A jar's replacement is months off, so it is left out until it is
// what comes next.
export function timelineOf(grow, status, today, whole = false) {
  const start = [grow.prepared, grow.started].filter(Boolean).sort()[0];
  if (!start) return null;
  const dated = status.milestones.filter(item => item.from);
  const near = whole ? dated.filter(item => item.key !== 'replace' || status.next?.key === 'replace') : dated.filter(item => item.key === status.next?.key);
  if (!near.length) return null;
  const last = [...near.map(item => item.guess > item.to ? item.guess : item.to), ...near.map(item => item.recorded?.date ?? ''), today < start ? start : today].sort().at(-1);
  const days = Math.max(1, daysBetween(start, last));
  // A little room past the last date, so that a window that ends there still shows its end.
  const length = days * 1.04;
  const place = date => Math.max(0, Math.min(100, 100 * daysBetween(start, date) / length));
  return {
    start, end: last, days, now: place(today), today,
    items: near.map(item => ({
      key: item.key, label: item.label, from: item.from, to: item.to, guess: item.guess, optional: item.optional, recorded: item.recorded, timing: item.timing,
      left: place(item.from), right: place(item.to), at: item.recorded?.date ? place(item.recorded.date) : item.guess ? place(item.guess) : null, next: item.key === status.next?.key
    }))
  };
}
