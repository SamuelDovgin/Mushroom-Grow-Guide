// Pure calculations: run-sheet dates, bucket sizing, stagger planning and harvest economics.
// No DOM access; tests/ cover every function here.
import { R, schedule, loops } from './route.js';
import { inches } from './bucket-holes.js';

export const gramsPerPound = 453.59237;

const toDate = iso => new Date(iso + 'T12:00:00');
const iso = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-');

export function addDays(day, days) {
  const date = toDate(day);
  date.setDate(date.getDate() + days);
  return iso(date);
}

export const daysBetween = (from, to) => Math.round((toDate(to) - toDate(from)) / 864e5);

export function addMonths(day, months) {
  const date = toDate(day);
  const dayOfMonth = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() < dayOfMonth) date.setDate(0);
  return iso(date);
}

/* ---------- Run sheet ---------- */
// plan = { arrival, done: { taskId: date }, skipped: { taskId: date }, loops: { loopId: [dates] } }
// Returns { taskId: { date, estimate, done } }. A recorded date replaces the estimate and every
// task that follows it moves with it.
export function planDates(plan = {}) {
  const out = {};
  for (const task of schedule) {
    const base = task.after ? out[task.after]?.date : plan.arrival;
    const estimate = base ? addDays(base, task.days) : '';
    const recorded = plan.done?.[task.id] || '';
    out[task.id] = { date: recorded || estimate, estimate, done: Boolean(recorded) };
  }
  return out;
}

// Next date each repeating loop is due: the last time it was done plus its interval, or its first
// anchor task plus the interval. Backups count from the last backup file, and have no date while nothing has changed
// since it (backupAt is null then: backupFrom in backup.js).
export function loopDates(plan = {}, backupAt = '') {
  const tasks = planDates(plan);
  const out = {};
  for (const loop of loops) {
    const history = plan.loops?.[loop.id] ?? [];
    const last = loop.id === 'backup' ? (backupAt === null ? '' : backupAt || tasks[loop.from]?.date) : history.at(-1) || tasks[loop.from]?.date;
    out[loop.id] = { last: history.at(-1) || (loop.id === 'backup' ? backupAt ?? '' : ''), next: last ? addDays(last, loop.every) : '', count: history.length };
  }
  return out;
}

// Every dated item on the run sheet, sorted, with a status against today. An optional task past its
// date is 'optional', not late. A skipped task is 'skipped' and closed, unless it was done after all.
export function runSheet(plan = {}, today, backupAt = '') {
  if (!plan.arrival) return [];
  const tasks = planDates(plan);
  const rows = schedule.map(task => ({ id: task.id, kind: 'task', step: task.step, card: task.card, ...tasks[task.id],
    optional: Boolean(task.optional), skipped: !tasks[task.id].done && Boolean(plan.skipped?.[task.id]) }));
  const loopsDue = loopDates(plan, backupAt);
  for (const loop of loops) {
    if (!loopsDue[loop.id].next) continue;
    rows.push({ id: loop.id, kind: 'loop', step: loop.step, date: loopsDue[loop.id].next, estimate: loopsDue[loop.id].next, done: false, optional: false, skipped: false, count: loopsDue[loop.id].count });
  }
  for (const row of rows) {
    row.status = row.done ? 'done' : row.skipped ? 'skipped' : row.date < today ? (row.optional ? 'optional' : 'late') : row.date === today ? 'today' : daysBetween(today, row.date) <= 7 ? 'soon' : 'later';
  }
  rows.forEach((row, index) => { row.order = index; });
  return rows.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
}

// Day number of a scheduled task, counting the day the kit arrives as Day 1.
export function dayNumber(id) {
  let day = 1;
  for (let task = schedule.find(entry => entry.id === id); task; task = task.after ? schedule.find(entry => entry.id === task.after) : null) day += task.days;
  return day;
}

// The next few open items, for the Next line on Today and the home page. Skipped tasks, optional ones past
// their date and the backup, which has its own reminder, are never among them.
export const nextTasks = (plan, today, count = 3) => runSheet(plan, today).filter(row => row.id !== 'backup' && !['done', 'skipped', 'optional'].includes(row.status)).slice(0, count);

// The current milestone on the home page: past the furthest one done, since a clone on bought plates can come before the
// pot's controls are checked.
export function currentStage(plan = {}, today = '') {
  const done = plan.done ?? {};
  if (!plan.arrival || (today && plan.arrival > today)) return 'kit';
  return done.pack1 ? 'bucket' : done.bank ? 'grain' : done.clone ? 'bank' : done.controls ? 'clone' : 'bench';
}

/* ---------- Bucket ---------- */
// One bucket from your handbook (R.bucketPlan), in grams: pellets, water, the hydrated pellets, grain spawn as a share of
// the hydrated pellets before spawn (the handbook's basis, so it matches bucket-plan.js), the least dry rye that hydrates
// to that spawn at the rye target, the quart jars that rye takes (not counting the control), and the total packed.
// Added water is a share of the hydrated weight.
export function bucketMix({ pelletsG = R.bucketPlan.pelletsG, waterRatio = R.bucketPlan.waterG / R.bucketPlan.pelletsG, spawnPercent = R.bucketPlan.oyster.spawnPercent } = {}) {
  const waterG = pelletsG * waterRatio;
  const hydratedG = pelletsG + waterG;
  const spawnG = substrateMix({ weight: hydratedG, basis: 'hydrated', spawnPercent }).spawn;
  const ryeG = dryGrainFor(spawnG);
  const recommendedRyeG = recommendedGrainFor(spawnG);
  return {
    pelletsG, waterG, hydratedG, spawnPercent, spawnG, ryeG, recommendedRyeG, recommendedJars: quartJarsFor(recommendedRyeG), jars: quartJarsFor(ryeG), totalG: hydratedG + spawnG,
    addedWaterPercent: 100 * waterG / hydratedG
  };
}

// Dates to inject each load of grain jars, pack each bucket and refresh Jar B, for buckets every `everyWeeks`.
export function staggerPlan(startDate, everyWeeks = R.timing.nextBucketWeeks, buckets = 4, grainWeeks = 3, jarBWeeks = 6) {
  const rows = [];
  for (let i = 0; i < buckets; i += 1) {
    const inject = addDays(startDate, i * everyWeeks * 7);
    const pack = addDays(inject, grainWeeks * 7);
    rows.push({ bucket: i + 1, inject, pack, pins: addDays(pack, R.bucket.pinsWeeks * 7), lastPick: addDays(pack, (R.bucket.pinsWeeks + R.bucket.pickWeeks) * 7) });
  }
  const horizon = rows.at(-1).lastPick;
  const jarB = [];
  for (let day = startDate; day <= horizon; day = addDays(day, jarBWeeks * 7)) jarB.push(day);
  return { rows, jarB };
}

/* ---------- Harvest economics ---------- */
export const biologicalEfficiency = (freshGrams, drySubstrateGrams) => drySubstrateGrams > 0 ? 100 * freshGrams / drySubstrateGrams : null;
export const costPerPound = (costDollars, freshGrams) => freshGrams > 0 ? costDollars * gramsPerPound / freshGrams : null;

// Totals across logged batches: harvest, cost and cost per pound for batches with a cost entered.
export function harvestTotals(grows = []) {
  const yieldOf = grow => (grow.harvests ?? []).reduce((sum, flush) => sum + flush.weight, 0);
  const costed = grows.filter(grow => grow.cost !== null && grow.cost !== undefined && grow.cost !== '' && yieldOf(grow) > 0);
  const grams = grows.reduce((sum, grow) => sum + yieldOf(grow), 0);
  const costGrams = costed.reduce((sum, grow) => sum + yieldOf(grow), 0);
  const cost = costed.reduce((sum, grow) => sum + Number(grow.cost), 0);
  return { grams, batches: grows.length, costed: costed.length, cost, perPound: costPerPound(cost, costGrams) };
}

// One point per bucket with a harvest: grams, grams per kg of dry pellets, and transfer count.
export function passageSeries(grows = []) {
  return grows
    .filter(grow => (grow.harvests ?? []).length)
    .map(grow => {
      const grams = grow.harvests.reduce((sum, flush) => sum + flush.weight, 0);
      return { id: grow.id, name: grow.name, started: grow.started, passage: grow.passage ?? null, grams, perKg: grow.dry > 0 ? 1000 * grams / grow.dry : null };
    })
    .sort((a, b) => a.started.localeCompare(b.started));
}

/* ---------- Bank reminders ---------- */
// [check every (months), re-bank within (months)] per storage type, as in bank-log.js.
export function bankStatus(entry, checkMonths, renewMonths, today) {
  const nextCheck = addMonths(entry.lastCheck || entry.banked, checkMonths);
  const renewBy = addMonths(entry.banked, renewMonths);
  if (entry.left <= 0) return ['late', 'Empty — re-bank', nextCheck, renewBy];
  if (today > renewBy) return ['late', 'Re-bank overdue', nextCheck, renewBy];
  if (today >= addMonths(renewBy, -2)) return ['due', 'Re-bank soon', nextCheck, renewBy];
  if (today >= nextCheck) return ['due', 'Viability check due', nextCheck, renewBy];
  return ['', 'On track', nextCheck, renewBy];
}

/* ---------- The shelf fruiting chamber ---------- */
// How many pails a wire shelf holds inside the chamber (#fruiting-chamber/fit). Each fruiting pail gets a square of its
// rim plus R.chamber.roomIn on every side for its clusters, so two pails side by side keep twice that between them,
// and each shelf needs the pail's height plus R.chamber.headIn of clear space above it. Lion's mane pails only fruit
// from two opposite holes, so turned with the holes along the shelf they need the depth of the rim plus sideIn.
// Sizes are inches; the volume is cubic feet of the shelves the cover closes in.
export function shelfFit({ widthIn, depthIn, clearIn, shelves = 1 }) {
  const C = R.chamber;
  const pail = inches(C.pailIn), room = inches(C.roomIn), side = inches(C.sideIn);
  const square = pail + 2 * room;
  const needHeight = inches(C.pailTallIn) + inches(C.headIn);
  const tallEnough = clearIn + 1e-9 >= needHeight;
  const across = tallEnough && depthIn + 1e-9 >= pail ? Math.floor(widthIn / square + 1e-9) : 0;
  const deepEnough = depthIn + 1e-9 >= square;
  const lionDeepEnough = depthIn + 1e-9 >= pail + side;
  // The room each pail gets for its clusters with the pails spread evenly along the shelf, at each side and in front
  // and behind, rounded down to the eighth inch the pages print.
  const eighths = value => Math.max(0, Math.floor(value * 8 + 1e-9) / 8);
  const sideRoomIn = across ? eighths((widthIn / across - pail) / 2) : 0;
  const frontRoomIn = eighths((depthIn - pail) / 2);
  return {
    square, needHeight, needDepth: square, lionDepth: pail + side, tallEnough, deepEnough, lionDeepEnough, sideRoomIn, frontRoomIn,
    perShelf: across, total: across * shelves, volumeFt3: widthIn * depthIn * clearIn * shelves / 1728
  };
}

/* ---------- Reference calculators ---------- */
// Starting grain is weighed as sold and already contains water. Assume negligible loss of solids.
export const grainWeightGain = (start, drained) => (drained - start) / start * 100;

// The rye target the calculators use: grams of water gained per 100 g of rye as sold, from Fungaia's weighed batch
// in R.grainJar (72.9048).
export const ryeGain = Number(grainWeightGain(R.grainJar.ryeStartG, R.grainJar.ryeDrainedG).toFixed(4));

// The dry grain, in whole grams, that hydrates to `hydratedG` at `gain`. Rounded up, so the hydrated target is never
// under what was asked; the small allowance keeps float noise from adding a gram to an exact answer.
export const dryGrainFor = (hydratedG, gain = ryeGain) => Math.max(0, Math.ceil(hydratedG / (1 + gain / 100) - 1e-9));

// Practical rye batch: round the minimum upward to the next convenient increment. For the standard
// oyster bucket, use the grower's preferred 250 g starting batch (one quart jar) for extra handling allowance.
// Keep the actual minimum separate and don't reduce the recommendation if a lower gain needs more grain.
export function recommendedGrainFor(hydratedG, gain = ryeGain) {
  const G = R.grainJar;
  const rounded = Math.ceil(dryGrainFor(hydratedG, gain) / G.ryeRoundG) * G.ryeRoundG;
  return Math.abs(hydratedG - G.oysterDefaultSpawnG) < 1e-9 ? Math.max(G.oysterDefaultRyeG, rounded) : rounded;
}

// The fewest quart jars that keep each at or under the upper figure for dry rye a quart jar takes (R.grainJar).
export const quartJarsFor = (dryG, perJarG = R.grainJar.quartRyeMaxG) => dryG > 0 ? Math.ceil(dryG / perJarG - 1e-9) : 0;

export function grainHydration({ start, gain, moisture, jars, drained = null, gypsum = false }) {
  const added = start * gain / 100;
  const target = start + added;
  const estimate = water => 100 * (start * moisture / 100 + water) / (start + water);
  const plan = {
    added, target, moisture: estimate(added), dryPerJar: start / jars, targetPerJar: target / jars,
    gypsum: gypsum ? start * 0.01 : 0, measured: null
  };
  if (drained === null || drained < start) return plan;

  const difference = target - drained;
  const balance = Math.abs(difference) < 0.05 ? 0 : difference;
  return { ...plan, measured: {
    gain: grainWeightGain(start, drained), moisture: estimate(drained - start),
    drainedPerJar: drained / jars, balance, topUpPerJar: Math.max(0, balance) / jars
  } };
}

// Whether drained grain holds enough water to cook as it is: 'enough' inside R.grainJar's moisture range, 'dry' under it
// and 'wet' over it, or '' without a figure to judge. The small allowance keeps float noise from failing a batch that
// sits exactly on an edge.
export function moistureCheck(moisture) {
  const { moistureMin, moistureMax } = R.grainJar;
  if (!Number.isFinite(moisture)) return '';
  return moisture < moistureMin - 1e-9 ? 'dry' : moisture > moistureMax + 1e-9 ? 'wet' : 'enough';
}

// A substrate blend by dry or hydrated weight. hardwoodFraction is the hardwood share of the dry mix.
export function substrateMix({ weight, basis = 'dry', moisturePercent = 60, hardwoodFraction = 1, spawnPercent = R.bucket.spawnPercent }) {
  const moisture = moisturePercent / 100;
  const hydrated = basis === 'dry' ? weight / (1 - moisture) : weight;
  const dry = hydrated * (1 - moisture);
  const hardwood = dry * hardwoodFraction;
  return { hydrated, dry, hardwood, other: dry - hardwood, water: hydrated - dry, spawn: hydrated * spawnPercent / 100 };
}

// Grain-to-grain expansion with no losses: jars per generation, and jars set aside when one jar per
// generation is kept back for the next round.
export function spawnExpansion(ratio, generations, reserveOne = false) {
  const jars = Array.from({ length: generations + 1 }, (_, generation) => ratio ** (reserveOne ? Math.min(generation, 1) : generation));
  return { jars, setAside: reserveOne ? generations * (ratio - 1) : null };
}

// Scale a recipe written for `base` grams of mushrooms to `weight` grams.
export const scaleRecipe = (ingredients, weight, base = 250) => ingredients.map(([name, amount]) => [name, amount * weight / base]);
