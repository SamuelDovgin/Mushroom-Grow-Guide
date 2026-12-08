// The grow planner's arithmetic: each batch's recipe in grams, what to expect and when, and how the batch stands
// against that. Pure, with no DOM and nothing from journal.js, which imports it; tests/planner.test.mjs covers it.
// Every number comes from route.js, or from the snapshot of it a batch saved when the planner started it, so a later
// handbook edit leaves an older batch's targets alone.
import { R } from './route.js';
import { addDays, bucketMix, daysBetween } from './calc.js';

// Stage and method names are saved in every record and backup file, so they never change. journal.js re-exports them.
export const stages = ['Grain bag', 'Colonizing', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost'];
const methodOfKind = { oyster: 'Oyster bucket', lion: 'Lion’s mane bucket', grain: 'Grain bag', kit: 'Ready-to-fruit kit' };
export const methods = [methodOfKind.oyster, methodOfKind.lion, methodOfKind.grain, 'Small test bag', methodOfKind.kit, 'Outdoor bed or log'];

// 'kit', 'oyster', 'lion', 'grain' or 'other', read from a batch's method.
export const kindOf = grow => Object.keys(methodOfKind).find(kind => methodOfKind[kind] === grow?.method) ?? 'other';
export const methodOf = kind => methodOfKind[kind] ?? '';
export const isBucket = grow => ['oyster', 'lion'].includes(kindOf(grow));
export const isClosed = grow => grow.stage === 'Finished' || grow.stage === 'Lost';

// A stage as the reader sees it; the stored name stays. Your grain is made in quart jars, so 'Grain bag' reads
// "Grain jars", and a kit still pinning with no pins or picks reads "Waiting for pins".
export const stageText = stage => stage === 'Grain bag' ? 'Grain jars' : stage ?? '';
export function stageLabel(grow) {
  if (grow.stage === 'Pinning' && kindOf(grow) === 'kit' && !grow.pins && !(grow.harvests ?? []).length) return 'Waiting for pins';
  return stageText(grow.stage);
}

// A display range such as '1–3' as numbers, [1, 3]; a single value n as [n, n].
export function rangeOf(text) {
  const [low, high = low] = String(text).split(/[–-]/).map(Number);
  return [low, high];
}

// The handbook's buckets: an ID that starts with L is lion's mane, the rest pearl oyster. A batch is that bucket when
// it is a bucket and its name starts with the ID as a whole word, in any case: 'O1' and 'o1 round 2', not 'O10'.
export const bucketKind = id => id.startsWith('L') ? 'lion' : 'oyster';
export const isBucketBatch = (grow, id) => isBucket(grow) && new RegExp(`^${id}\\b`, 'i').test(String(grow.name ?? '').trim());
// Every round a bucket has run, newest start first.
const bucketRounds = (grows, id) => grows.filter(grow => isBucketBatch(grow, id)).sort((a, b) => String(b.started ?? '').localeCompare(String(a.started ?? '')));
// The batch that stands for a bucket: the one running now, otherwise the newest.
export function bucketBatch(grows, id) {
  const rounds = bucketRounds(grows, id);
  return rounds.find(grow => !isClosed(grow)) ?? rounds[0];
}

// The numbers the planner reads from route.js for one kind of batch, as copies, so a snapshot never shares an array with R.
function liveTargets(kind) {
  const grainWeeks = rangeOf(R.grain.weeks);
  if (kind === 'kit') return { kind, pinDays: [...R.kit.pinDays], harvestDays: [...R.kit.harvestDays] };
  if (kind === 'grain') return { kind, grainWeeks };
  if (kind !== 'oyster' && kind !== 'lion') return { kind };
  const plan = R.bucketPlan, species = plan[kind];
  return {
    kind, pelletsG: plan.pelletsG, waterG: plan.waterG, spawnPercent: species.spawnPercent, grainWeeks,
    colonizeWeeks: rangeOf(plan.colonizeWeeks), flushWeeks: plan.flushWeeks.map(weeks => [...weeks]), flushes: rangeOf(species.flushes),
    firstG: [...species.firstG], secondG: [...species.secondG], totalG: [...species.totalG]
  };
}

// What the planner saves on a batch it starts: today's numbers for its kind, and the date they were saved.
export const targetsSnapshot = (kind, saved) => ({ ...liveTargets(kind), saved });

// A batch's targets: its snapshot, over today's numbers for anything the snapshot lacks. A snapshot saved for another
// kind (the method was changed since) is ignored.
export function targetsFor(grow) {
  const kind = kindOf(grow);
  const live = liveTargets(kind);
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
    ryeG: mix.ryeG, jars: mix.jars, packedG: mix.totalG, plannedG: t.pelletsG, scaled: pelletsG !== t.pelletsG
  };
}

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

// A recorded date against its window: early, on time or late. With nothing recorded: due while the window is open,
// late once it has passed, and nothing before it opens. An optional milestone is never late, and nothing pending is
// once the batch is finished or lost.
function timingOf(milestone, today, closed) {
  const { recorded, from, to, optional } = milestone;
  if (recorded) return recorded.date && from ? (recorded.date < from ? 'early' : recorded.date > to ? 'late' : 'on time') : '';
  if (closed || !from || today < from) return '';
  if (today <= to) return 'due';
  return optional ? '' : 'late';
}

const flushLabels = ['First flush', 'Second flush', 'Third flush'];

// The events a batch expects, in order. Each has a key and a label; its window, counted from the date it waits on
// (`after`: packing, injecting or starting) by `span` weeks or days, as ISO dates `from` and `to`, or '' until that date
// exists; a gram target or null; whether it is a pick and whether it is optional; what was recorded ({ date, grams },
// where date is '' when the batch has plainly moved past it without one); and its timing word.
//   A bucket: grain fully white (until it is packed), colonized (recorded by its first pins), and a first, second and,
//   when the species' flush range reaches three, third flush. Flushes past the range's low end are optional.
//   A kit: pins, and a first harvest. A grain bag: grain fully white. Anything else: nothing.
export function milestones(grow, today) {
  const kind = kindOf(grow), t = targetsFor(grow);
  const flushes = flushesOf(grow);
  const flush = n => flushes.find(group => group.flush === n);
  const picked = n => flush(n) ? { date: flush(n).date, grams: flush(n).grams } : null;
  const list = [];
  const add = (key, label, after, anchor, span, unit, extra) => {
    const days = unit === 'weeks' ? 7 : 1;
    const [from, to] = anchor ? [addDays(anchor, span[0] * days), addDays(anchor, span[1] * days)] : ['', ''];
    list.push({ key, label, after, span, unit, from, to, targetG: null, pick: false, optional: false, recorded: null, ...extra });
  };
  if (kind === 'kit') {
    const pinned = grow.pins ? { date: grow.pins } : flushes.length || ['Fruiting', 'Resting'].includes(grow.stage) ? { date: '' } : null;
    add('pins', 'Pins', 'starting', grow.started, t.pinDays, 'days', { recorded: pinned });
    add('harvest', 'First harvest', 'starting', grow.started, t.harvestDays, 'days', { pick: true, recorded: picked(1) });
  }
  if (kind === 'grain' || (isBucket(grow) && !grow.packed)) {
    const used = grow.packed ? { date: grow.packed } : grow.stage && !['Grain bag', 'Lost'].includes(grow.stage) ? { date: '' } : null;
    add('grain', 'Grain fully white', 'injecting', grow.started, t.grainWeeks, 'weeks', { recorded: used });
  }
  if (isBucket(grow)) {
    const colonized = grow.pins ? { date: grow.pins } : flushes.length || ['Pinning', 'Fruiting', 'Resting'].includes(grow.stage) ? { date: '' } : null;
    add('colonized', 'Colonized', 'packing', grow.packed, t.colonizeWeeks, 'weeks', { recorded: colonized });
    const count = Math.min(t.flushes[1] >= 3 ? 3 : 2, t.flushWeeks.length);
    for (let n = 1; n <= count; n += 1) {
      add('flush' + n, flushLabels[n - 1], 'packing', grow.packed, t.flushWeeks[n - 1], 'weeks', {
        targetG: [t.firstG, t.secondG][n - 1] ?? null, pick: true, optional: n > t.flushes[0], recorded: picked(n)
      });
    }
  }
  const closed = isClosed(grow);
  for (const milestone of list) milestone.timing = timingOf(milestone, today, closed);
  return list;
}

// Where a batch stands today: its stage, the days since its anchor date (packed once it is packed, otherwise started),
// and the next milestone to watch: the first with nothing recorded, passing over an optional one whose window has
// closed, and over Colonized until it is late, since only first pins record it and the first flush's window is the
// one to plan around. None once the batch is finished or lost. Its milestones come along, so a card needn't work them
// out twice.
export function statusOf(grow, today) {
  const anchor = grow.packed ? 'packed' : 'started';
  const list = milestones(grow, today);
  const watch = item => !item.recorded && !(item.optional && item.to && today > item.to) && (item.key !== 'colonized' || item.timing === 'late');
  const next = isClosed(grow) ? null : list.find(watch) ?? null;
  return { stage: grow.stage, anchor, days: grow[anchor] ? daysBetween(grow[anchor], today) : null, next, milestones: list };
}

// What is not started yet: the kit while there is no kit batch, then each handbook bucket with nothing running in it.
// The buckets are reused, so one comes back once its batch is finished or lost, for its next round: the first is
// named by the ID alone, a later one "O1 round 2", counting every earlier round. key is what its start button sends.
export function plannedBatches(state) {
  const grows = state.grows ?? [];
  const planned = [];
  if (!grows.some(grow => kindOf(grow) === 'kit')) planned.push({ key: 'kit', kind: 'kit', name: `${R.parent.name} kit`, species: R.parent.name, method: methodOf('kit'), round: 1 });
  for (const id of R.bucketPlan.buckets) {
    const rounds = bucketRounds(grows, id);
    if (rounds.some(grow => !isClosed(grow))) continue;
    const kind = bucketKind(id), round = rounds.length + 1;
    planned.push({ key: id, kind, name: round === 1 ? id : `${id} round ${round}`, species: kind === 'lion' ? R.second.name : R.parent.name, method: methodOf(kind), round });
  }
  return planned;
}
