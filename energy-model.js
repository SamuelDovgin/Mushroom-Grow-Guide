// The substrate energy model: three locks, four fates, two limits, one race. Pure calculations, no DOM.
// Everything is per 1 kg of dry bulk substrate, plus the grain spawn added to it.
//
// Locks: each ingredient's energy sits in four pools (open food, easy fiber, locked fiber, lignin). A species
// converts a share of each pool it reaches. Lignin guards the locked fiber: where lignin outweighs the fiber it wraps,
// little of that fiber is open to any species. Molds and bacteria reach the open food and easy fiber, as far as the
// nitrogen they find lets them.
// Fates: of the gross energy, some ends in the mushrooms, the mycelium uses the rest of what it reaches, and the
// remainder is carbohydrate never reached or lignin. Limits: fresh yield is capped by the energy a crop could put
// into mushrooms and by the nitrogen the bucket holds; the harvest fate is the energy in that yield. Race:
// contamination pressure grows with the food molds can reach, the competitors that survive treatment and the days
// the species needs to claim the bucket.
import { ingredients, species, treatments, competitor, energy, constants, pressureBands, grainId, presets, families, evidence, spawnGuides } from './energy-data.js';

export const defaultData = { ingredients, species, treatments, competitor, energy, constants, pressureBands, grainId, families };
export const lockClasses = ['open', 'easy', 'locked', 'lignin'];
export const fateIds = ['harvest', 'mycelium', 'unreached', 'lignin'];
export const SPAWN_MIN = 0.01, SPAWN_MAX = 0.5, SHARE_MAX = 0.5;
export const evidenceBases = ['bulk', 'total', 'wet', ''];
export const evidenceKinds = ['study', 'extension', 'grower'];

const sum = values => values.reduce((total, value) => total + value, 0);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// Energy in each lock class, kcal per 100 g of dry ingredient, and their sum.
export function poolsOf(ingredient, kcal = energy) {
  const open = ingredient.open * ingredient.openKcal;
  const easy = ingredient.easyFiber * kcal.fiber;
  const locked = ingredient.lockedFiber * kcal.fiber;
  const lignin = ingredient.lignin * kcal.lignin;
  return { open, easy, locked, lignin, gross: open + easy + locked + lignin };
}

// Composition fractions that should add up to about the whole dry matter.
export const fractionSum = ingredient => ingredient.open + ingredient.easyFiber + ingredient.lockedFiber + ingredient.lignin + ingredient.ash;

// The lignin guard: lignin as a share of the fiber and lignin together.
export function ligninGuardOf(ingredient) {
  const wall = ingredient.lignin + ingredient.easyFiber + ingredient.lockedFiber;
  return wall > 0 ? ingredient.lignin / wall : 0;
}

// The share of an ingredient's locked fiber open to any species: all of it while the guard is at or under
// guard.full, falling in a straight line to guard.floor once the guard reaches guard.none.
export function opennessOf(ingredient, guard = constants.guard) {
  if (!guard) return 1;
  return clamp((guard.none - ligninGuardOf(ingredient)) / (guard.none - guard.full), guard.floor, 1);
}

// A recipe with every field filled and in range. treatment may be an id or a { survive, leach } object.
export function normalizeRecipe(recipe = {}, data = defaultData) {
  const supplement = recipe.supplement && data.ingredients[recipe.supplement] ? recipe.supplement : '';
  const share = supplement ? clamp(Number(recipe.share) || 0, 0, SHARE_MAX) : 0;
  const spawn = clamp(Number(recipe.spawn) || constants.colonize.spawn, SPAWN_MIN, SPAWN_MAX);
  return {
    species: data.species[recipe.species] ? recipe.species : Object.keys(data.species)[0],
    base: data.ingredients[recipe.base] ? recipe.base : Object.keys(data.ingredients)[0],
    supplement: share > 0 ? supplement : '', share: share > 0 ? share : 0,
    treatment: recipe.treatment ?? 'pour', spawn,
    moisture: Number.isFinite(recipe.moisture) ? recipe.moisture : null
  };
}

const treatmentOf = (treatment, data) => typeof treatment === 'object' && treatment ? treatment : data.treatments[treatment] ?? data.treatments.none;

// The mix for 1 kg of dry bulk: each bulk ingredient's dry grams, the moisture once hydrated, the hydrated weight,
// the wet spawn added (a share of the hydrated weight, the handbook's basis) and that spawn's dry grain.
export function mixOf(recipe, data = defaultData) {
  const r = normalizeRecipe(recipe, data);
  const bulk = [[r.base, 1 - r.share, 'base']];
  if (r.supplement) bulk.push([r.supplement, r.share, 'supplement']);
  const moisture = (r.moisture ?? sum(bulk.map(([id, share]) => share * data.ingredients[id].moisture))) / 100;
  const hydratedG = 1000 / (1 - moisture);
  const wetSpawnG = r.spawn * hydratedG;
  const grainDryG = wetSpawnG * (1 - data.ingredients[data.grainId].moisture / 100);
  return {
    recipe: r, moisture, hydratedG, wetSpawnG, grainDryG,
    parts: [...bulk.map(([id, share, role]) => ({ id, role, dryG: 1000 * share })), { id: data.grainId, role: 'grain', dryG: grainDryG }]
  };
}

export function pressureBand(pressure, bands = pressureBands) {
  const index = bands.findIndex(band => pressure < band.below);
  const i = index < 0 ? bands.length - 1 : index;
  return { ...bands[i], index: i };
}

export const daysToColonize = (mmDay, spawn, colonize = constants.colonize) => colonize.days * (colonize.mmDay / mmDay) * Math.cbrt(colonize.spawn / spawn);

// One recipe through the model.
export function simulate(recipe, data = defaultData) {
  const mix = mixOf(recipe, data);
  const r = mix.recipe;
  const sp = data.species[r.species];
  const treatment = treatmentOf(r.treatment, data);
  const mold = data.competitor.access;
  const parts = mix.parts.map(part => {
    const ingredient = data.ingredients[part.id];
    const per100 = poolsOf(ingredient, data.energy);
    const isGrain = part.role === 'grain';
    // A drained treatment carries off the same share of the bulk's open food and of its nitrogen. The grain goes in
    // after treatment, so it keeps everything.
    const keep = isGrain ? 1 : 1 - treatment.leach;
    const scale = part.dryG / 100;
    const openness = opennessOf(ingredient, data.constants.guard);
    const pools = { open: per100.open * keep * scale, easy: per100.easy * scale, locked: per100.locked * scale, lignin: per100.lignin * scale };
    const reachBy = { open: pools.open * sp.access.open, easy: pools.easy * sp.access.easy, locked: pools.locked * sp.access.locked * openness };
    // Molds can still take a little of the colonized grain: its food and its nitrogen alike.
    const held = isGrain ? data.constants.grainHeld : 1;
    const n = part.dryG * ingredient.n / 100 * keep;
    return {
      ...part, name: ingredient.name, short: ingredient.short, pools, reachBy, openness,
      gross: sum(Object.values(pools)), reach: sum(Object.values(reachBy)),
      moldEnergy: (pools.open * mold.open + pools.easy * mold.easy + pools.locked * mold.locked * openness) * held,
      n, moldN: n * held,
      dryAfterG: part.dryG - (isGrain ? 0 : part.dryG * ingredient.open / 100 * treatment.leach)
    };
  });
  const total = key => sum(parts.map(part => part[key]));
  const gross = total('gross'), reach = total('reach'), n = total('n'), dryG = total('dryAfterG');
  const lignin = sum(parts.map(part => part.pools.lignin));
  const lockedReach = sum(parts.map(part => part.reachBy.locked));
  const grain = parts.find(part => part.role === 'grain');

  // Mold food: what molds can reach, or what the nitrogen they find lets them burn, whichever is less.
  const moldEnergy = total('moldEnergy'), moldN = total('moldN');
  const perGramN = data.constants.moldKcalPerGramN;
  const moldNCap = perGramN ? moldN * perGramN : Infinity;
  const moldFood = Math.min(moldEnergy, moldNCap);
  const moldLimit = moldNCap < moldEnergy ? 'nitrogen' : 'energy';

  // eta × reach is the energy a crop could put into mushrooms; it sets the energy limit.
  const potential = sp.eta * reach;
  const freshPerDry = 1 / (sp.fruit.dm / 100);
  const limits = {
    energy: potential / sp.fruit.kcalDry * freshPerDry,
    nitrogen: n * sp.nRecovery / (sp.fruit.n / 100) * freshPerDry
  };
  const limit = limits.energy < limits.nitrogen ? 'energy' : 'nitrogen';
  const fresh = Math.max(0, Math.min(limits.energy, limits.nitrogen));
  // The harvest fate is the energy in the mushrooms the recipe yields: all of that potential when energy limits the
  // crop, less when nitrogen does. The rest of what the mushroom reaches runs the mycelium.
  const harvest = fresh * (sp.fruit.dm / 100) * sp.fruit.kcalDry;
  const fates = [
    ['harvest', harvest], ['mycelium', reach - harvest], ['unreached', Math.max(0, gross - reach - lignin)], ['lignin', lignin]
  ].map(([id, kcal]) => ({ id, kcal, share: gross > 0 ? kcal / gross : 0 }));
  const band = data.constants.yieldBand;
  const days = daysToColonize(sp.mmDay, r.spawn, data.constants.colonize);
  const per100g = value => dryG > 0 ? value / (dryG / 100) : 0;
  const moldPer100g = per100g(moldFood);
  const pressure = moldPer100g * treatment.survive * days;

  return {
    recipe: r, species: sp, treatment, mix, parts,
    gross, reach, moldFood, moldEnergy, moldN, moldLimit, n, lignin, dryG,
    grossPerKg: gross / (dryG / 1000), reachPerKg: reach / (dryG / 1000), nPercent: n / (dryG / 100),
    reachShare: gross > 0 ? reach / gross : 0,
    privateShare: reach > 0 ? lockedReach / reach : 0,
    grainReachShare: reach > 0 ? grain.reach / reach : 0,
    grainNShare: n > 0 ? grain.n / n : 0,
    sources: parts.map(part => ({ id: part.id, role: part.role, name: part.name, short: part.short, reach: part.reach, n: part.n,
      reachShare: reach > 0 ? part.reach / reach : 0, nShare: n > 0 ? part.n / n : 0 })),
    fates, limits, limit,
    yield: fresh, yieldLow: fresh * (1 - band), yieldHigh: fresh * (1 + band),
    be: fresh / 10, beLow: fresh * (1 - band) / 10, beHigh: fresh * (1 + band) / 10,
    days, moldPer100g, moldEnergyPer100g: per100g(moldEnergy), survive: treatment.survive,
    // Banded on the whole number the page prints, so a printed 120 never reads as "Low".
    pressure, band: pressureBand(Math.round(pressure), data.pressureBands)
  };
}

// Biological efficiency on a study's basis: per dry bulk, or per dry bulk plus the spawn's dry grain.
export const beOn = (result, basis = 'bulk') => basis === 'total' ? 100 * result.yield / (1000 + result.mix.grainDryG) : result.be;

// A preset as a full recipe for one species.
export const presetRecipe = (preset, speciesId = preset.species) => ({
  species: speciesId, base: preset.base, supplement: preset.supplement, share: preset.share,
  treatment: preset.treatment, spawn: preset.spawn, moisture: preset.moisture
});

// What drives the pressure, against a reference recipe: each factor as a ratio, largest first.
// food: mold food per 100 g; survivors: competitors left after treatment; time: days to colonize.
export function pressureDrivers(result, reference) {
  const factors = [
    ['food', result.moldPer100g / reference.moldPer100g],
    ['survivors', result.survive / reference.survive],
    ['time', result.days / reference.days]
  ].map(([id, ratio]) => ({ id, ratio }));
  const raisers = factors.filter(factor => factor.ratio > 1).sort((a, b) => b.ratio - a.ratio);
  const reducers = factors.filter(factor => factor.ratio < 1).sort((a, b) => a.ratio - b.ratio);
  return { factors, main: raisers[0] ?? null, relief: reducers[0] ?? null };
}

// The spawn rates the curves are drawn at: every whole percent from 1 to 50.
export const spawnRates = Array.from({ length: 50 }, (_, i) => (i + 1) / 100);

// One recipe across spawn rates. wetSpawnG: grams of wet grain spawn per kilogram of dry bulk.
export function spawnCurve(recipe, rates = spawnRates, data = defaultData) {
  return rates.map(spawn => {
    const result = simulate({ ...recipe, spawn }, data);
    return {
      spawn, yield: result.yield, days: result.days, grainNShare: result.grainNShare, grainReachShare: result.grainReachShare,
      pressure: result.pressure, band: result.band, limit: result.limit, wetSpawnG: result.mix.wetSpawnG
    };
  });
}

// The standard set: every listed recipe growers use (its usedBy), for each mushroom that uses it, run at the recipe's
// own spawn rate. The handbook's own buckets stay out: they are what the suggestion judges, not the yardstick.
export function standardSet(list = presets, data = defaultData) {
  return list.filter(preset => !preset.mine).flatMap(preset => preset.usedBy.filter(id => data.species[id])
    .map(speciesId => ({ preset, species: speciesId, result: simulate(presetRecipe(preset, speciesId), data) })));
}

// The two yardsticks. race: the member of the standard set with the highest pressure index, the most pressure any
// recipe growers use runs at. food: for each mushroom, its member with the lowest modeled yield, the leanest recipe
// growers use for it.
export function spawnStandards(list = presets, data = defaultData) {
  const set = standardSet(list, data);
  const race = set.reduce((top, item) => !top || item.result.pressure > top.result.pressure ? item : top, null);
  const food = {};
  for (const item of set) if (!food[item.species] || item.result.yield < food[item.species].result.yield) food[item.species] = item;
  return { set, race, food };
}

// The guide row whose low a mix may not go under: among the rows that fit the mix (specific and general) and carry a
// low, the lowest of those that name this mushroom, or, where none does, the lowest of those for any mushroom. Null
// when no such row fits. Ties go to the row listed first.
export function guideFloor(recipe, rows = spawnGuides) {
  const r = normalizeRecipe(recipe);
  const { specific, general } = spawnGuidance(r, rows);
  const priced = [...specific, ...general].filter(row => row.low != null);
  const named = priced.filter(row => row.species === r.species);
  return (named.length ? named : priced.filter(row => !row.species)).reduce((least, row) => !least || row.low < least.low ? row : least, null);
}

// The suggested spawn rate: the least whole-percent rate at which the model rates the mix as good as standard
// practice, in the race and in yield, and never under the least a guide gives for that mushroom on a mix like it.
// needs.race: the first rate whose index is at or under the race standard; needs.food: the first rate whose modeled
// yield reaches the leanest recipe growers use for this mushroom; needs.guide: the first rate at or above the low of
// guideRow (see guideFloor); needs.floor: the fallback for a mix no guide speaks to. No race need, no suggestion: spawn
// alone can't settle the mix. setBy lists every need equal to the rate, in the order race, food, guide; ['floor'] when
// none reaches it; [] when there is no rate. flags.rawSupplement: a supplement that isn't sterilized, which guides
// advise against and the index may underrate.
export function spawnAdvice(recipe, { list = presets, data = defaultData, rates = spawnRates, guides = spawnGuides } = {}) {
  const r = normalizeRecipe(recipe, data);
  const standards = spawnStandards(list, data);
  const raceStandard = standards.race, foodStandard = standards.food[r.species] ?? null;
  const curve = spawnCurve(r, rates, data);
  const near = 1e-9;
  const guideRow = guideFloor(r, guides);
  const needs = {
    race: raceStandard ? curve.find(point => point.pressure <= raceStandard.result.pressure + near)?.spawn ?? null : null,
    food: foodStandard ? curve.find(point => point.yield >= foodStandard.result.yield - near)?.spawn ?? null : null,
    guide: guideRow ? curve.find(point => point.spawn >= guideRow.low - near)?.spawn ?? null : null,
    floor: data.constants.spawnFloor ?? 0
  };
  const rate = needs.race == null ? null : Math.max(needs.floor, needs.race, needs.food ?? 0, needs.guide ?? 0);
  const same = (a, b) => a != null && Math.abs(a - b) < near;
  const setBy = rate == null ? [] : ['race', 'food', 'guide'].filter(id => same(needs[id], rate));
  if (rate != null && !setBy.length) setBy.push('floor');
  return {
    recipe: r, curve, standards: { race: raceStandard, food: foodStandard }, needs, guideRow, rate, setBy,
    suggested: rate == null ? null : simulate({ ...r, spawn: rate }, data),
    current: simulate(r, data),
    flags: {
      raceUnreachable: needs.race == null,
      foodShort: Boolean(foodStandard) && needs.food == null,
      rawSupplement: Boolean(r.supplement) && r.treatment !== 'sterile'
    }
  };
}

// The listed recipes for one mushroom, each at its own spawn rate, ranked the page's way: lowest pressure band first,
// then highest modeled yield. standard: a recipe growers use for this mushroom (in the standard set). own: the
// handbook's own bucket for it. untested: a recipe nobody was found using.
// picks.standard: the best recipe growers use. picks.unsterile: the best that skips sterilizing, among recipes growers
// use and the handbook's own bucket. picks.runnerUp: of those, the one that out-yields that pick by the most.
// picks.untested: an untested recipe that ranks ahead of the best standard one, which the page names but never picks.
// picks.published: the highest reported biological efficiency for the mushroom, wet-basis results aside.
export function bestRecipes(speciesId, { list = presets, data = defaultData, rows = evidence } = {}) {
  const ranked = list.filter(preset => !preset.species || preset.species === speciesId).map(preset => ({
    preset,
    result: simulate(presetRecipe(preset, speciesId), data),
    standard: !preset.mine && preset.usedBy.includes(speciesId),
    own: Boolean(preset.mine) && preset.species === speciesId,
    untested: !preset.mine && !preset.usedBy.length
  })).sort((a, b) => a.result.band.index - b.result.band.index || b.result.yield - a.result.yield);
  const standard = ranked.find(item => item.standard) ?? null;
  const skips = ranked.filter(item => item.preset.treatment !== 'sterile' && (item.standard || item.own));
  const unsterile = skips[0] ?? null;
  const runnerUp = unsterile ? skips.filter(item => item.result.yield > unsterile.result.yield).sort((a, b) => b.result.yield - a.result.yield)[0] ?? null : null;
  const untested = standard ? ranked.slice(0, ranked.indexOf(standard)).find(item => item.untested) ?? null : null;
  const published = rows.filter(row => row.species === speciesId && row.basis !== 'wet').reduce((top, row) => !top || row.be > top.be ? row : top, null);
  return { ranked, picks: { standard, unsterile, runnerUp, untested, published } };
}

// The treatment's class, as guides speak of it: sterilized, pasteurized (a soak, a pour or lime) or untreated.
export const treatmentClass = id => id === 'sterile' ? 'sterile' : id === 'none' ? 'none' : 'pasteurized';

// What guides, suppliers and trials advise on spawn rate for a recipe. A row matches when each key it sets agrees
// with the recipe: species, bulk substrate, supplemented or not, and treatment class. specific: matching rows about
// this bulk substrate; general: matching rows about the mushroom in general; others: guides about this same mix for
// another mushroom, looked up only when no row speaks to this one.
export function spawnGuidance(recipe, rows = spawnGuides) {
  const r = normalizeRecipe(recipe);
  const fits = (row, anySpecies = false) => (anySpecies || !row.species || row.species === r.species)
    && (!row.bases || row.bases.includes(r.base))
    && (row.supplemented == null || row.supplemented === Boolean(r.supplement))
    && (!row.treatment || row.treatment === treatmentClass(r.treatment));
  const specific = rows.filter(row => row.bases && fits(row));
  const general = rows.filter(row => !row.bases && fits(row));
  const others = specific.length ? [] : rows.filter(row => row.bases && row.species && row.species !== r.species && ['extension', 'supplier'].includes(row.kind) && fits(row, true));
  return { specific, general, others };
}

// Pressure for every recipe and species, with a mark where growers use the pairing.
export function pressureGrid(recipes = presets, speciesIds = Object.keys(species), data = defaultData) {
  return recipes.map(preset => ({
    preset,
    cells: speciesIds.map(id => {
      const result = simulate(presetRecipe(preset, id), data);
      return { species: id, pressure: result.pressure, band: result.band, yield: result.yield, used: preset.usedBy.includes(id) };
    })
  }));
}

// The preset that matches a recipe exactly, if any (species aside unless the preset sets one).
export function matchingPreset(recipe, list = presets) {
  const r = normalizeRecipe(recipe);
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  return list.find(preset => preset.base === r.base && (preset.supplement || '') === r.supplement && close(preset.share, r.share)
    && preset.treatment === r.treatment && close(preset.spawn, r.spawn) && (!preset.species || preset.species === r.species)) ?? null;
}

// The preset that best describes a recipe's ingredients, for "what growers do": same base and supplement first,
// then the same base.
export function nearestPreset(recipe, list = presets) {
  const r = normalizeRecipe(recipe);
  const same = list.filter(preset => preset.base === r.base && (preset.supplement || '') === r.supplement);
  return same.find(preset => preset.treatment === r.treatment) ?? same[0] ?? list.find(preset => preset.base === r.base) ?? null;
}

// The modeled band for a substrate family and species, or null for a family with no model recipe.
export function familyBand(familyId, speciesId, data = defaultData) {
  const family = (data.families ?? families).find(item => item.id === familyId);
  return family?.recipe ? simulate({ ...family.recipe, species: speciesId }, data) : null;
}

// Why a recipe would not run as written: each reason is a change normalizeRecipe would make without a word.
export function recipeProblems(recipe, data = defaultData) {
  const problems = [];
  if (data.ingredients[recipe.base]?.role !== 'base') problems.push(`base ${recipe.base} is not a bulk substrate`);
  if (recipe.supplement && data.ingredients[recipe.supplement]?.role !== 'supplement') problems.push(`supplement ${recipe.supplement} is not a supplement`);
  const share = recipe.share ?? 0;
  if (!(share >= 0 && share <= SHARE_MAX)) problems.push(`share ${recipe.share} is outside 0–${SHARE_MAX}`);
  else if (recipe.supplement && !(share > 0)) problems.push(`supplement ${recipe.supplement} has no share`);
  else if (!recipe.supplement && share > 0) problems.push(`share ${recipe.share} has no supplement`);
  if (!(recipe.spawn >= SPAWN_MIN && recipe.spawn <= SPAWN_MAX)) problems.push(`spawn ${recipe.spawn} is outside ${SPAWN_MIN}–${SPAWN_MAX}`);
  if (!data.treatments[recipe.treatment]) problems.push(`unknown treatment ${recipe.treatment}`);
  if (recipe.moisture != null && !(recipe.moisture > 0 && recipe.moisture < 100)) problems.push(`moisture ${recipe.moisture} is not a percent`);
  return problems;
}

// Rows that fail the evidence schema, with the reason, so a bad row is caught in tests rather than on the page.
// Pass the site's sources to check each row's source key too.
export function evidenceProblems(rows, data = defaultData, { sources } = {}) {
  const problems = [];
  const ids = new Set();
  const familyIds = (data.families ?? families).map(family => family.id);
  for (const row of rows) {
    const where = row.id || '(no id)';
    if (!row.id || ids.has(row.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.id)) problems.push(`${where}: missing, repeated or not kebab-case id`);
    ids.add(row.id);
    if (!data.species[row.species]) problems.push(`${where}: unknown species ${row.species}`);
    if (!familyIds.includes(row.family)) problems.push(`${where}: unknown family ${row.family}`);
    if (!(row.be >= 0 && row.be < 400)) problems.push(`${where}: BE ${row.be} out of range`);
    if (row.beRange != null && !(Array.isArray(row.beRange) && row.beRange.length === 2 && row.beRange[0] <= row.be && row.be <= row.beRange[1])) problems.push(`${where}: beRange must be [low, high] around the BE`);
    if (!evidenceBases.includes(row.basis)) problems.push(`${where}: basis must be bulk, total, wet or empty`);
    if (!evidenceKinds.includes(row.kind)) problems.push(`${where}: kind must be study, extension or grower`);
    if (sources && !(row.source && Object.hasOwn(sources, row.source))) problems.push(`${where}: unknown source key ${row.source}`);
    if (row.recipe) for (const problem of recipeProblems(row.recipe, data)) problems.push(`${where}: recipe ${problem}`);
  }
  return problems;
}
