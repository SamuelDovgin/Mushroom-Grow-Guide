// The substrate energy explorer (#substrate-energy): a model built to test one theory about why each mushroom gets its
// own substrate (where a substrate's calories sit, which mushrooms can unlock them, what molds reach first and what
// grain spawn brings), and the published results it was checked against.
// The numbers come from energy-model.js (calculations) and energy-data.js (parameters, evidence and the practice
// tables); the charts from energy-charts.js. Every modeled number the page prints is computed here, never typed.
// substrateEnergyPage() is a pure string, so the check script renders it in Node.
// refreshEnergyTool() redraws the explorer's results when the form changes (tools.js calls it), and
// initEnergyPage() adds the presets, the suggestion's buttons, tooltips, keyboard steps, filters and the redraw at the
// screen's width. The results open with a suggested spawn rate for the mix and the best recipe for the mushroom
// (adviceBlock), worked out by spawnAdvice() and bestRecipes() in energy-model.js.
import { R } from './route.js';
import { escape, grams, yieldOf } from './journal.js';
import { sources } from './content.js';
import { docLayout, missingSources, sectionHeading, sourcesLine, table, toc } from './ui.js';
import { bucketEntries } from './bucket-plan.js';
import {
  competitor, constants, energy, evidence, families, ingredients, practiceCheck, practiceRows, presets, pressureBands, species, treatments, trends
} from './energy-data.js';
import {
  beOn, bestRecipes, familyBand, fractionSum, ligninGuardOf, matchingPreset, nearestPreset, normalizeRecipe, opennessOf, poolsOf, presetRecipe,
  pressureDrivers, pressureGrid, simulate, spawnAdvice, spawnCurve, spawnGuidance, spawnStandards, treatmentClass, SHARE_MAX, SPAWN_MAX, SPAWN_MIN
} from './energy-model.js';
import {
  bandIcon, bandLabel, bandRange, bucketFigure, bucketPlot, evidenceFigure, evidencePlot, fateFigure, gridFigure, lockFigure,
  lockHelp, lockNames, lockPlot, num, observedFigure, observedPlot, pct, raceFigure, racePlot, reported, sourceFigure, spawnFigure, spawnPlot
} from './energy-charts.js';

const plan = R.bucketPlan;
const speciesIds = Object.keys(species);
const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
const lower = text => text.charAt(0).toLowerCase() + text.slice(1);
const nameOf = id => species[id].short.toLowerCase();
const preset = id => presets.find(item => item.id === id);
const study = id => evidence.find(row => row.id === id);
const range = ([low, high]) => `${num(low)}–${num(high)} g`;
const tenths = ([low, high]) => `${low.toFixed(1)}–${high.toFixed(1)}`;
const listWords = (items, joiner = 'and') => items.length > 1 ? `${items.slice(0, -1).join(', ')} ${joiner} ${items.at(-1)}` : items[0] ?? '';
const bandWords = result => result.band.label.toLowerCase();
const kindNames = { study: 'Study', extension: 'Extension', grower: 'Grower report' };
const basisNames = { bulk: 'Dry substrate', total: 'Dry substrate and spawn', wet: 'Wet substrate, not comparable', '': 'Not stated' };
const basisTips = { total: 'Counted against dry substrate and spawn', '': 'Basis not stated' };
const afterWords = { sterile: 'sterilizing', soak: 'a hot soak', pour: 'a boiling pour', lime: 'a lime soak', none: 'no treatment' };

const sections = [
  ['idea', 'Three claims'], ['explorer', 'Try a recipe'], ['locks', 'Where the calories sit'], ['species', 'What each species unlocks'],
  ['race', 'The race with molds'], ['spawn', 'What grain spawn adds'], ['practice', 'What growers do'], ['trends', 'Trends between mushrooms'],
  ['evidence', 'Evidence'], ['buckets', 'Your buckets'], ['limits', 'Limits of the model']
];
const heading = (id, title, description) => {
  const i = sections.findIndex(([key]) => key === id);
  return sectionHeading('energy-' + id, `${String(i + 1).padStart(2, '0')} / ${sections[i][1].toUpperCase()}`, title, description);
};

/* ---------- Recipes ---------- */
// The handbook's own moisture applies when the recipe is one of its buckets: plain pellets with the boiling pour.
const handbookMoisture = recipe => presets.find(item => item.moisture != null && item.base === recipe.base && !recipe.supplement
  && !item.supplement && item.treatment === recipe.treatment)?.moisture;

export function recipeOf(values) {
  const recipe = {
    species: values.species, base: values.base, supplement: values.supplement || '', share: (Number(values.share) || 0) / 100,
    treatment: values.treatment, spawn: (Number(values.spawn) || 0) / 100
  };
  const moisture = handbookMoisture(normalizeRecipe(recipe));
  return normalizeRecipe(moisture == null ? recipe : { ...recipe, moisture });
}
const recipeFromForm = form => recipeOf(Object.fromEntries(new FormData(form)));
export const defaultRecipe = () => normalizeRecipe(presetRecipe(preset('oyster-bucket')));

export function recipeWords(recipe) {
  const r = normalizeRecipe(recipe);
  const bulk = ingredients[r.base].short + (r.supplement ? ` + ${pct(r.share)} ${ingredients[r.supplement].short.toLowerCase()}` : '');
  const treatment = treatments[r.treatment]?.short.toLowerCase() ?? 'treated';
  return `${bulk}, ${treatment}, ${reported(100 * r.spawn)}% spawn`;
}

/* ---------- Sources ---------- */
const sourceLink = key => {
  if (!key) return '—';
  if (!Object.hasOwn(sources, key)) { missingSources.add(key); return escape(key); }
  return `<a href="${escape(sources[key][1])}">${escape(sources[key][0])}</a>`;
};
const sourceLinks = keys => keys.length ? keys.map(sourceLink).join(' · ') : '—';
const sourceName = key => (key && Object.hasOwn(sources, key) ? sources[key][0] : key) || 'Unnamed source';
const assumedTag = (item, field) => item.assumed?.includes(field) ? ' <span class="en-tag">assumed</span>' : '';
// One finding with its sources under it; the sources line is the site's citation helper.
const fact = (text, ...keys) => `<li><p>${text}</p>${sourcesLine(...keys)}</li>`;
const facts = items => `<ul class="en-facts">${items.join('')}</ul>`;

/* ---------- Chart inputs ---------- */
const lockRows = () => Object.entries(ingredients).map(([id, item]) => ({ id, name: item.name, short: item.short, pools: poolsOf(item, energy), measured: item.grossMeasured }));

const pick = result => ({ pressure: result.pressure, yield: result.yield, yieldLow: result.yieldLow, yieldHigh: result.yieldHigh, band: result.band, days: result.days });
function raceInput(recipe) {
  const r = normalizeRecipe(recipe);
  const list = presets.filter(item => !item.species || item.species === r.species);
  const match = matchingPreset(r, list);
  const points = list.map((item, i) => ({ key: item.id, number: i + 1, name: item.name, label: item.name, recipe: recipeWords(item), current: item === match, ...pick(simulate(presetRecipe(item, r.species))) }));
  if (!match) points.push({ key: 'current', number: 0, name: 'Your mix', label: 'Your mix', recipe: recipeWords(r), current: true, ...pick(simulate(r)) });
  return { points, bands: pressureBands, speciesName: species[r.species].name };
}

const spawnFamilies = ['wood', 'straw', 'coir'];
function spawnInput(recipe) {
  const r = normalizeRecipe(recipe);
  const series = spawnFamilies.map((id, i) => {
    const family = families.find(item => item.id === id);
    return { id, name: family.name, short: family.short, cls: `en-k-c${i + 1}`, treatment: treatments[family.recipe.treatment].short.toLowerCase(), points: spawnCurve({ ...family.recipe, species: r.species }) };
  });
  return { series, current: r.spawn, speciesName: species[r.species].name };
}

// Reported results by substrate family for one species. Results counted per wet substrate stay off the chart, and a
// family with no model recipe ('other') shows its dots without a band; a family with neither is left out.
function stripRows(speciesId) {
  return families.map(family => {
    const model = familyBand(family.id, speciesId);
    const rows = evidence.filter(row => row.species === speciesId && row.family === family.id && row.basis !== 'wet');
    return {
      id: family.id, name: family.name, short: family.short,
      model: model && { be: model.be, beLow: model.beLow, beHigh: model.beHigh, recipe: recipeWords(family.recipe) },
      dots: rows.map(row => ({ be: row.be, label: sourceName(row.source), tip: [`${reported(row.be)}% reported`, row.substrate, `${kindNames[row.kind] ?? 'Report'}: ${sourceName(row.source)}`, basisTips[row.basis] ?? ''] }))
    };
  }).filter(row => row.model || row.dots.length);
}

// Every result the model can run: it has a recipe and a comparable basis. inBand: the reported value, or its range,
// overlaps the model's band; high: the model sits above the whole reported range.
function evidenceChecks(rows = evidence) {
  const band = constants.yieldBand;
  return rows.filter(row => row.recipe && row.basis !== 'wet').map(row => {
    const modeled = beOn(simulate({ ...row.recipe, species: row.species }), row.basis || 'bulk');
    const [low, high] = row.beRange ?? [row.be, row.be];
    const inBand = high >= modeled * (1 - band) && low <= modeled * (1 + band);
    return { row, modeled, inBand, high: !inBand && high < modeled * (1 - band) };
  });
}

// Rows without a recipe never fall back to their family's recipe: they stay off this chart.
function observedInput(checks = evidenceChecks()) {
  const rows = checks.map(({ row, modeled }) => ({ label: `${species[row.species].short}, ${lower(row.substrate)}`, observed: row.be, modeled, source: row.source }));
  const points = rows.map(row => ({ modeled: row.modeled, observed: row.observed, tip: [`${reported(row.observed)}% reported · ${num(row.modeled)}% modeled`, row.label, sourceName(row.source)] }));
  return { points, rows };
}

// The evidence filter: the rows a choice of mushroom and kind keeps, the status line for them and the
// reported-against-modeled chart's input for the same rows. The table and the chart both follow it.
const noMatch = 'No results match these filters.';
export function evidenceSelection({ species: chosen = '', kind = '' } = {}) {
  const rows = evidence.filter(row => (!chosen || row.species === chosen) && (!kind || row.kind === kind));
  const status = rows.length === evidence.length ? `Showing all ${evidence.length} results.` : rows.length ? `Showing ${rows.length} of ${evidence.length} results.` : noMatch;
  const observed = { ...observedInput(evidenceChecks(rows)), empty: rows.length ? 'None of these results has a recipe the model can run.' : noMatch };
  return { rows, ids: new Set(rows.map(row => row.id)), status, observed };
}

function bucketRows(state) {
  const perKg = 1000 / plan.pelletsG;
  const entries = bucketEntries({ grows: [], ...state });
  return ['oyster', 'lion'].map(id => {
    const item = preset(`${id}-bucket`);
    const result = simulate(presetRecipe(item));
    const target = plan[id];
    const mine = entries.filter(entry => entry.species === target && entry.grow && yieldOf(entry.grow) > 0).map(entry => {
      const value = yieldOf(entry.grow) * perKg, flushes = entry.grow.harvests.length;
      return { value, label: entry.id, tip: [`${num(value)} g per kg`, `${entry.id}: ${entry.grow.name}`, `${flushes} ${flushes === 1 ? 'pick' : 'picks'} weighed`] };
    });
    return { id, name: item.name, short: species[id].short, target: target.totalG.map(value => value * perKg), model: { low: result.yieldLow, mid: result.yield, high: result.yieldHigh }, mine };
  });
}

// One plot at a given width, for the redraw when the screen changes size. choice: the evidence filter's.
function plotFor(key, recipe, width, state, choice) {
  switch (key) {
    case 'locks': return lockPlot(lockRows(), { width });
    case 'race': return racePlot(raceInput(recipe), { width });
    case 'spawn': return spawnPlot(spawnInput(recipe), { width });
    case 'strip': return evidencePlot({ rows: stripRows(normalizeRecipe(recipe).species) }, { width });
    case 'observed': return observedPlot(evidenceSelection(choice).observed, { width });
    case 'buckets': return bucketPlot({ rows: bucketRows(state) }, { width });
    default: return '';
  }
}

/* ---------- The explorer's results ---------- */
const limitWords = { energy: 'limited by energy', nitrogen: 'limited by nitrogen' };

function statTiles(result) {
  const tile = (label, value, detail) => `<div class="en-stat"><dt>${label}</dt><dd><strong>${value}</strong><span>${detail}</span></dd></div>`;
  return `<dl class="en-stats">
    ${tile('Energy in the mix', `${num(result.grossPerKg)} kcal`, 'per kg of dry mix · modeled')}
    ${tile('Within reach', `${num(result.reachPerKg)} kcal`, `${pct(result.reachShare)} of it, for ${nameOf(result.recipe.species)} · modeled`)}
    ${tile('Modeled yield', `${num(result.yield)} g`, `per kg of dry bulk, about ${num(result.yieldLow)}–${num(result.yieldHigh)} · BE about ${num(result.be)}% (${num(beOn(result, 'total'))}% counting the grain) · ${limitWords[result.limit]}`)}
    ${tile('Days to colonize', `about ${num(result.days)}`, `at ${pct(result.recipe.spawn)} spawn · modeled`)}
    ${tile('Contamination pressure', bandLabel(result.band), `index ${num(result.pressure)}, relative, not a chance of failure`)}
  </dl>`;
}

const times = ratio => ratio >= 10 ? num(ratio) : String(Math.round(ratio * 10) / 10);
const raise = {
  food: ratio => `molds can reach about ${times(ratio)} times as much food in each 100 g`,
  survivors: ratio => `about ${times(ratio)} times as many competitors survive the treatment`,
  time: (ratio, result) => `it needs about ${times(ratio)} times as long to claim the bucket, about ${num(result.days)} days`
};
const relieve = {
  food: ratio => `molds find less to eat, about ${pct(ratio)} as much`,
  survivors: ratio => `the treatment leaves about ${pct(ratio)} as many competitors alive`,
  time: (ratio, result) => `it colonizes faster, in about ${num(result.days)} days`
};

export function whyText(result, reference = simulate(defaultRecipe())) {
  const sp = result.species, name = nameOf(result.recipe.species), r = result.recipe;
  const yieldLine = `<strong>Yield is ${limitWords[result.limit]}.</strong> The grain spawn brings ${pct(result.grainReachShare)} of the energy ${name} can reach.`;
  const limit = result.limit === 'nitrogen'
    ? `The mix holds about ${result.n.toFixed(1)} g of nitrogen for each kilogram of dry bulk, and the model lets about ${pct(sp.nRecovery)} of it end up in mushrooms: enough for about ${num(result.limits.nitrogen)} g. The energy ${name} can reach would carry about ${num(result.limits.energy)} g.`
    : `${capital(name)} can reach ${pct(result.reachShare)} of the energy, and about ${pct(sp.eta)} of what it reaches ends up in mushrooms: about ${num(result.limits.energy)} g. The nitrogen would carry about ${num(result.limits.nitrogen)} g.`;
  const locked = result.privateShare > 0.005 ? ` Of the energy it reaches, ${pct(result.privateShare)} is locked fiber that molds can’t reach.` : ' Molds can reach nearly everything it reaches.';

  const ratio = result.pressure / reference.pressure;
  const drivers = pressureDrivers(result, reference);
  let pressure;
  if (Math.abs(ratio - 1) < 0.02 && !drivers.main) pressure = `<strong>Pressure is ${bandWords(result)}.</strong> This is the reference: your oyster bucket as the handbook makes it.`;
  else {
    const size = ratio >= 1.15 ? `about ${times(ratio)} times your oyster bucket’s` : ratio <= 0.87 ? `about ${pct(ratio)} of your oyster bucket’s` : 'about the same as your oyster bucket’s';
    const up = drivers.main && raise[drivers.main.id](drivers.main.ratio, result);
    const down = drivers.relief && relieve[drivers.relief.id](drivers.relief.ratio, result);
    // The factor that moves the index the way it went leads; about level, the two are set side by side.
    const reasons = (ratio < 1 ? [down, up] : [up, down]).filter(Boolean);
    const same = ratio > 0.87 && ratio < 1.15;
    const why = !reasons.length ? '' : same ? `: ${reasons.join(', but ')}` : `, mostly because ${reasons.join(', though ')}`;
    pressure = `<strong>Pressure is ${bandWords(result)}</strong>, ${size}${why}.`;
  }
  // The three inputs, with what caps the molds' food.
  const cap = result.moldLimit === 'nitrogen'
    ? `the nitrogen in the mix caps them there, short of the ${num(result.moldEnergyPer100g)} kcal they could otherwise reach`
    : 'nitrogen doesn’t hold them back';
  const survivors = result.survive >= 1 ? 'every competitor is still there, since nothing treats the mix' : `about ${pct(result.survive)} of competitors survive ${afterWords[r.treatment] ?? 'the treatment'}`;
  const inputs = `The model counts three things: molds can eat about ${num(result.moldPer100g)} kcal in each 100 g of dry mix, and ${cap}; ${survivors}; and ${name} needs about ${num(result.days)} days to claim the bucket.`;

  const near = nearestPreset(r, presets.filter(item => !item.species || item.species === r.species));
  // An exact match needs no name; a near one says which recipe the sentence is about.
  const lead = near && !matchingPreset(r, [near]) ? `Closest listed recipe: ${near.name.toLowerCase()}. ` : '';
  const tail = near && !near.mine && near.usedBy.length && !near.usedBy.includes(r.species) ? ` Few growers use it for ${name}.` : '';
  const practice = near ? `<p><strong>What growers do.</strong> ${lead}${near.practice}${tail}</p>${sourcesLine(...near.practiceSources)}` : '';
  return `<div class="en-why"><h3>Why</h3><p>${yieldLine}</p><p>${limit}${locked}</p><p>${pressure} ${inputs}</p>${practice}</div>`;
}

/* ---------- The suggestion: grain spawn for this mix, and the best recipe for the mushroom ---------- */
// The rates the comparison table always shows; the suggested, current and handbook rates join them.
const tableRates = [0.02, 0.05, 0.1, 0.15, 0.2, 0.3];
const rateText = spawn => `${reported(100 * spawn)}%`;
const numberWord = n => ['no', 'one', 'two', 'three', 'four', 'five'][n] ?? String(n);
// A yardstick recipe by name, with the mushroom and the spawn rate it is run at.
const yardstick = (item, withSpecies = true) => `${escape(item.preset.name)}, ${withSpecies ? `for ${nameOf(item.species)} ` : ''}at ${pct(item.preset.spawn)} spawn`;
const guideKinds = { extension: 'extension guide', supplier: 'supplier' };
const guideKind = row => guideKinds[row.kind] ? ` (${guideKinds[row.kind]})` : '';
const guideFact = (row, cite = true) => fact(`<strong>${escape(row.who)}</strong>${guideKind(row)}: ${escape(row.rate)}.`, ...(cite ? row.sources : []));
// A run of rows from the same sources cites them once, under the last of the run.
const guideFacts = rows => facts(rows.map((row, i) => guideFact(row, rows[i + 1]?.sources.join() !== row.sources.join())));
// The mix as the guide table keys it: treatment class, bulk substrate, and whether it carries a supplement.
const guideMixWords = r => {
  const treated = { sterile: 'sterilized', pasteurized: 'pasteurized', none: 'untreated' }[treatmentClass(r.treatment)];
  return `${treated} ${lower(ingredients[r.base].name)}${r.supplement ? ' with a supplement' : ''}`;
};
// What sets the suggested rate, and what the other needs would call for alone.
const needNames = { race: 'the race', food: 'the food', guide: 'the guides' };
function setByWords(advice) {
  const { rate, needs, setBy } = advice;
  if (setBy[0] === 'floor') {
    const most = Math.max(...[needs.race, needs.food].filter(need => need != null));
    return `${needs.food != null ? 'Neither the race nor the food calls for more than' : 'The race calls for only'} ${pct(most)}, and no extension guide or supplier read gives a rate by weight for a mix like this, so the suggestion falls back to the explorer’s floor: ${pct(needs.floor)}, NCAT’s minimum for sterile conditions and the least any guide read gives.`;
  }
  const setters = setBy.map(id => needNames[id]);
  const lead = setBy.length > 1 ? `${capital(listWords(setters))} ${setBy.length > 2 ? 'all' : 'both'} call for ${pct(rate)}`
    : `${capital(setters[0])} ${setBy[0] === 'guide' ? 'set' : 'sets'} it`;
  const others = ['race', 'food', 'guide'].filter(id => !setBy.includes(id) && needs[id] != null)
    .map((id, i) => `${needNames[id]} ${i ? 'for' : 'would call for only'} ${pct(needs[id])}`);
  return `${lead}${others.length ? `; alone, ${listWords(others)}` : ''}.`;
}
// A listed recipe's name inside a sentence: the handbook's own buckets read "your … bucket".
const plainName = item => item.mine ? lower(item.name) : item.name;
const recipeName = item => escape(plainName(item));

// The handbook's own rate for a mix, where it has one: its pellet bucket for oyster or lion's mane, or its optional
// hot-soaked straw for oyster. rates: the rate, or the two ends of the range the handbook prints.
function handbookRate(r) {
  const bucket = presets.find(item => item.mine && item.species === r.species && item.base === r.base && !r.supplement && item.treatment === r.treatment);
  if (bucket) return { text: `${plan[r.species].spawnPercent}%`, rates: [plan[r.species].spawnPercent / 100], what: 'this bucket' };
  if (r.species === 'oyster' && r.base === 'straw' && !r.supplement && r.treatment === 'soak') {
    return { text: `${plan.straw.spawnPercent}%`, rates: String(plan.straw.spawnPercent).split('–').map(value => Number(value) / 100), what: 'oyster on straw' };
  }
  return null;
}

function handbookLine(advice, handbook) {
  const { rate, recipe: r } = advice;
  const [low, high = low] = handbook.rates;
  const say = `The handbook spawns ${handbook.what} at ${handbook.text}`;
  if (rate == null) return `${say}.`;
  if (low === high) {
    if (Math.abs(low - rate) < 1e-9) return `${say} too.`;
    const there = simulate({ ...r, spawn: low });
    const food = advice.standards.food;
    if (low < rate) return `${say}. There the model gives about ${num(there.yield)} g${food ? `, ${pct(there.yield / food.result.yield)} of the ${num(food.result.yield)} g yardstick` : ''}, and an index of ${num(there.pressure)}.`;
    return `${say}, more than the suggestion: there the model gives about ${num(there.yield)} g in about ${num(there.days)} days, against ${num(advice.suggested.yield)} g in about ${num(advice.suggested.days)} days at ${pct(rate)}.`;
  }
  const place = rate < low - 1e-9 ? `above the suggested ${pct(rate)}` : rate > high + 1e-9 ? `under the suggested ${pct(rate)}` : `a range the suggested ${pct(rate)} falls in`;
  return `${say} as a starting rate, ${place}.`;
}

// The same mix at a handful of spawn rates. The suggested and current rows are marked in words, not color alone.
function spawnTable(advice, handbook) {
  const r = advice.recipe;
  const rows = new Map();
  const add = (spawn, mark) => {
    const key = Math.round(spawn * 1e4);
    if (!rows.has(key)) rows.set(key, { spawn, marks: [] });
    if (mark) rows.get(key).marks.push(mark);
  };
  tableRates.forEach(spawn => add(spawn));
  // Where no rate is enough, the table also shows the slider's top rate, which the text cites.
  if (advice.rate == null) add(advice.curve.at(-1).spawn);
  if (advice.rate != null) add(advice.rate, 'suggested');
  add(r.spawn, 'now');
  for (const spawn of handbook?.rates ?? []) add(spawn, 'handbook');
  const body = [...rows.values()].sort((a, b) => a.spawn - b.spawn).map(({ spawn, marks }) => {
    const result = simulate({ ...r, spawn });
    const cls = [marks.includes('suggested') && 'is-suggested', marks.includes('now') && 'is-current'].filter(Boolean).join(' ');
    return `<tr${cls ? ` class="${cls}"` : ''}><th scope="row">${rateText(spawn)}${marks.length ? `<small>${marks.join(', ')}</small>` : ''}</th><td>${num(result.mix.wetSpawnG)} g</td><td>${num(result.days)}</td><td>${num(result.pressure)} ${bandLabel(result.band)}</td><td>${num(result.yield)} g</td></tr>`;
  }).join('');
  return `<div class="table-wrap en-advice-table-wrap"><table class="oyster-table en-advice-table"><caption>This mix at other spawn rates, all modeled, per kilogram of dry bulk</caption>
    <thead><tr><th scope="col">Spawn</th><th scope="col">Wet spawn</th><th scope="col">Days to colonize</th><th scope="col">Pressure index</th><th scope="col">Yield</th></tr></thead>
    <tbody>${body}</tbody></table></div>`;
}

// What spawn the mix calls for, and why: the race, the food, the guides, the handbook and the cautions.
function spawnPart(advice, guidance, handbook) {
  const { recipe: r, rate, needs, suggested: s, flags, curve } = advice;
  const name = nameOf(r.species);
  const race = advice.standards.race, food = advice.standards.food;
  const first = curve[0].spawn, last = curve.at(-1);
  const at = spawn => curve.find(point => Math.abs(point.spawn - spawn) < 1e-9);
  const raceStandard = race ? `${num(race.result.pressure)}, the most pressure any recipe growers use runs at (${yardstick(race)})` : '';
  const lines = [];
  let head;
  if (rate == null) {
    // The other treatments, and the spawn the model would suggest for each.
    const others = Object.keys(treatments).filter(id => id !== r.treatment).map(id => {
      const mix = { ...r, treatment: id, moisture: handbookMoisture({ ...r, treatment: id }) ?? null };
      return { id, rate: spawnAdvice(mix).rate };
    }).filter(item => item.rate != null).sort((a, b) => a.rate - b.rate);
    const instead = others.length ? `In the model these would be enough instead: ${listWords(others.map(item => `${afterWords[item.id]} with about ${pct(item.rate)} spawn`), 'or')}.`
      : 'In the model no other treatment is enough either.';
    head = `<p class="en-advice-rate"><strong>No spawn rate is enough</strong></p>
      <p>In the model, even ${pct(last.spawn)} spawn leaves the index at ${num(last.pressure)} (${last.band.label.toLowerCase()}), ${race ? `above ${raceStandard}` : 'with no recipe growers use listed to measure it against'}. ${instead} Or start from the best recipe for ${name}, in the next part.</p>`;
  } else {
    const bucket = handbookMoisture(r) != null;
    const perBucket = bucket ? ` One ${plan.gallons}-gallon bucket holds ${plan.pelletsG === 1000 ? 'exactly that kilogram of pellets' : `${grams(plan.pelletsG)} of pellets, so it takes about ${num(s.mix.wetSpawnG * plan.pelletsG / 1000)} g`}.` : '';
    const button = Math.abs(rate - r.spawn) > 1e-9
      ? `<p class="en-advice-actions"><button type="button" class="small-button" data-en-set-spawn="${Math.round(100 * rate)}">Set the spawn rate to ${pct(rate)}</button></p>` : '';
    head = `<p class="en-advice-rate"><strong>About ${pct(rate)}</strong><span>${num(s.mix.wetSpawnG)} g of wet grain spawn per kilogram of dry bulk, which weighs about ${num(s.mix.hydratedG)} g hydrated.${perBucket}</span></p>
      ${button}<p>${setByWords(advice)}</p>${advice.setBy[0] === 'floor' ? sourcesLine('ncat') : ''}`;
    const raceAt = at(needs.race);
    const raceWhere = needs.race === first ? `this mix is no higher even at ${pct(first)}, where its index is ${num(raceAt.pressure)}`
      : `this mix first comes down to that at ${pct(needs.race)}, where its index is ${num(raceAt.pressure)}`;
    lines.push(fact(`<strong>The race.</strong> The most pressure any recipe growers use runs at is ${num(race.result.pressure)} (${yardstick(race)}); ${raceWhere}.${Math.abs(needs.race - rate) > 1e-9 ? ` At ${pct(rate)} it is ${num(s.pressure)}, ${bandWords(s)}.` : ''}`));
    if (food) {
      const standard = `${num(food.result.yield)} g per kilogram of dry bulk, the yield of the leanest recipe growers use for ${name} (${yardstick(food, false)})`;
      const reach = needs.food == null ? `No rate up to ${pct(last.spawn)} brings the modeled yield to ${standard}; at ${pct(last.spawn)} it is ${num(last.yield)} g.`
        : needs.food === first ? `Even at ${pct(first)} the modeled yield, about ${num(at(first).yield)} g, reaches ${standard}.`
          : `At ${pct(needs.food)} the modeled yield first reaches ${standard}.`;
      const share = s.limit === 'nitrogen' ? `${pct(s.grainNShare)} of the nitrogen` : `${pct(s.grainReachShare)} of the energy ${name} can reach`;
      lines.push(fact(`<strong>The food.</strong> ${reach} ${needs.food === rate ? 'There' : `At ${pct(rate)}`} the grain carries ${share}, and the yield is ${limitWords[s.limit]}.`));
    }
    // Where a guide sets or ties the rate, the guide and its advice. A guide for this mushroom comes before one for
    // mushrooms in general, so any general guide that gives less is named, to show why it doesn't count.
    const row = advice.guideRow;
    if (advice.setBy.includes('guide') && row) {
      const who = `${escape(row.who)}${guideKind(row)}`;
      const lower = [...guidance.specific, ...guidance.general].filter(item => !item.species && item.low != null && item.low < row.low - 1e-9);
      const least = row.species
        ? `The least an extension guide or supplier gives ${name} on a mix like this comes from ${who}: ${escape(row.rate)}.${lower.length
          ? ` ${listWords(lower.map(item => `${escape(item.who)} (${pct(item.low)})`))} ${lower.length > 1 ? 'give' : 'gives'} less, but not for ${name} in particular.` : ''}`
        : `No extension guide or supplier gives ${name} its own rate by weight on a mix like this; for mushrooms in general, the least comes from ${who}: ${escape(row.rate)}.`;
      lines.push(fact(`<strong>The guides.</strong> ${least} The suggestion never goes under the least a guide gives for that mushroom on a mix like it.`, ...row.sources));
    }
  }
  if (handbook) lines.push(fact(`<strong>Your handbook.</strong> ${handbookLine(advice, handbook)}`));
  if (flags.rawSupplement) lines.push(fact(`<strong>A raw supplement.</strong> Guides say to sterilize a supplemented mix, and the index may underrate a supplement that isn’t sterilized (see <a href="#substrate-energy/race">the race</a>).${rate != null ? ` Read ${pct(rate)} as the least the model asks for, not a safe dose.` : ''}`, 'ncat', 'stages'));
  const near = nearestPreset(r, presets.filter(item => !item.species || item.species === r.species));
  if (near && !near.mine && !near.usedBy.length) lines.push(fact('<strong>Untested.</strong> No grower or trial read uses this recipe, so nothing has checked the number; see What growers do, in the Why panel below.'));
  if (rate != null && rate > 0.1 + 1e-9 && advice.setBy.includes('food')) {
    const manuals = 'two cultivation manuals cap useful spawn for oyster near 10%, because yield stops rising there';
    lines.push(fact(`<strong>Above 10%.</strong> ${r.species === 'oyster' ? capital(manuals) : `No trial read measured how ${name} yield responds to spawn rate, and ${manuals}`}; the model’s yield keeps climbing (see <a href="#substrate-energy/limits">the limits</a>).`, 'pleurotusFactors'));
  }
  const guides = [];
  if (guidance.specific.length) guides.push(guideFacts(guidance.specific));
  else {
    // The general rows below may still speak to the mushroom on any substrate, hence "in particular".
    const otherNames = [...new Set(guidance.others.map(row => nameOf(row.species)))];
    guides.push(`<p>No guide or trial read gives a spawn rate for this mix${guidance.general.length ? ' in particular' : ''}: ${name} on ${guideMixWords(r)}.${otherNames.length ? ` For ${listWords(otherNames)} on the same mix:` : ''}</p>`);
    if (guidance.others.length) guides.push(guideFacts(guidance.others));
  }
  if (guidance.general.length) guides.push(`<p>For ${name} on any substrate:</p>${guideFacts(guidance.general)}`);
  return `<div class="en-advice-part">
      <h4>Grain spawn for this mix</h4>
      ${head}
      ${lines.length ? facts(lines) : ''}
      <h5>What guides and trials give</h5>
      ${guides.join('')}
      ${spawnTable(advice, handbook)}
    </div>`;
}

// The best listed recipes for the mushroom, the highest published result, and the mix against them.
function recipePart(r, best) {
  const name = nameOf(r.species);
  const { standard, unsterile, runnerUp, untested, published } = best.picks;
  const isNow = item => Boolean(matchingPreset(r, [item.preset]));
  const action = item => `<p class="en-advice-actions">${isNow(item) ? '<span class="en-advice-now">Your mix now</span>'
    : `<button type="button" class="small-button" data-en-load="${item.preset.id}">Load ${recipeName(item.preset)}</button>`}</p>`;
  const stats = item => `In the model it runs at ${bandWords(item.result)} pressure (index ${num(item.result.pressure)}) and gives about ${num(item.result.yield)} g per kilogram of dry bulk at ${pct(item.preset.spawn)} spawn.`;
  // A recipe's own practice line, unless it is the mix now (the Why panel prints that one) or the handbook's own
  // trial (the line above says so).
  const practice = item => isNow(item) || !item.preset.usedBy.includes(r.species) ? '' : ` ${item.preset.practice}`;
  const practiceSources = item => practice(item) ? sourcesLine(...item.preset.practiceSources) : '';
  const items = [];
  if (standard) items.push(`<li><p><strong>Best recipe growers use: ${escape(standard.preset.name)}.</strong> ${stats(standard)}${practice(standard)}</p>${practiceSources(standard)}${action(standard)}</li>`);
  else items.push(`<li><p><strong>Best recipe growers use.</strong> No listed recipe is one growers use for ${name}.</p></li>`);
  if (unsterile) {
    const kind = unsterile.preset.usedBy.includes(r.species) ? 'a recipe growers use' : 'your own trial';
    items.push(`<li><p><strong>Best without sterilizing: ${recipeName(unsterile.preset)}</strong>, ${kind}. ${stats(unsterile)}${practice(unsterile)}</p>${practiceSources(unsterile)}${action(unsterile)}</li>`);
    if (runnerUp) items.push(`<li><p>${escape(runnerUp.preset.name)} yields more in the model, about ${num(runnerUp.result.yield)} g, at ${bandWords(runnerUp.result)} pressure (index ${num(runnerUp.result.pressure)}).</p>${action(runnerUp)}</li>`);
  } else {
    const rows = evidence.filter(row => row.species === r.species && row.recipe && row.recipe.treatment !== 'sterile' && row.basis !== 'wet').sort((a, b) => b.be - a.be);
    const found = rows.length ? ` The evidence table holds ${numberWord(rows.length)} ${name} ${rows.length === 1 ? 'result' : 'results'} on substrate that wasn’t sterilized, reported, not modeled: ${rows.map(row => `${reported(row.be)}% on ${escape(lower(row.substrate))}`).join('; ')}.` : ` The evidence table has no ${name} result on substrate that wasn’t sterilized.`;
    items.push(`<li><p><strong>Without sterilizing.</strong> No listed recipe growers use for ${name} skips sterilizing.${found}</p>${sourcesLine(...new Set(rows.map(row => row.source)))}</li>`);
  }
  if (untested) items.push(`<li><p>The model ranks ${escape(lower(untested.preset.name))} above ${escape(standard.preset.name)}, at about ${num(untested.result.yield)} g per kilogram of dry bulk, but the grain carries ${pct(untested.result.grainReachShare)} of the energy within reach and no trial has tried it.</p></li>`);
  if (published) items.push(`<li><p><strong>Highest published result for ${name}:</strong> ${reported(published.be)}% biological efficiency on ${escape(lower(published.substrate))}, about ${num(10 * published.be)} g per kilogram of dry ${published.basis === 'total' ? 'substrate and spawn' : 'substrate'}. Reported, not modeled. ${escape(published.note)}</p>${sourcesLine(published.source)}</li>`);
  const picked = [standard, unsterile, runnerUp, untested].filter(Boolean);
  if (standard && !picked.some(isNow)) {
    const now = simulate(r);
    items.push(`<li><p><strong>Your mix:</strong> about ${num(now.yield)} g at ${bandWords(now)} pressure (index ${num(now.pressure)}), against about ${num(standard.result.yield)} g at ${bandWords(standard.result)} pressure (index ${num(standard.result.pressure)}) for ${escape(standard.preset.name)}.</p></li>`);
  }
  return `<div class="en-advice-part">
      <h4>Best recipe for ${escape(species[r.species].name.toLowerCase())}</h4>
      <ul class="en-facts en-advice-picks">${items.join('')}</ul>
    </div>`;
}

export function adviceBlock(recipe) {
  const advice = spawnAdvice(recipe);
  const r = advice.recipe;
  return `<section class="en-advice" id="energy-suggestion" aria-labelledby="en-advice-title">
    <h3 id="en-advice-title" tabindex="-1">Suggested spawn and the best recipe</h3>
    <div class="en-advice-parts">${spawnPart(advice, spawnGuidance(r), handbookRate(r))}${recipePart(r, bestRecipes(r.species))}</div>
    <p class="en-advice-note">This is the model’s arithmetic set against standard practice, not a tested dose: no trial has measured contamination against spawn rate with the treatment held fixed (<a href="#substrate-energy/claim-3">Part 3 of the theory</a>).</p>
  </section>`;
}

export function explorerResults(recipe, { width = 640 } = {}) {
  const result = simulate(recipe);
  return `${statTiles(result)}
    ${adviceBlock(recipe)}
    <div class="en-pair">${fateFigure(result)}${sourceFigure(result)}</div>
    ${whyText(result)}
    ${evidenceFigure({ rows: stripRows(result.recipe.species), speciesName: result.species.name }, { width })}`;
}

const follow = recipe => `<p class="help en-follow">For ${species[normalizeRecipe(recipe).species].name.toLowerCase()}, the mushroom picked in the explorer. <a href="#substrate-energy/explorer">Change it</a>.</p>`;
const raceBlock = (recipe, width) => follow(recipe) + raceFigure(raceInput(recipe), { width });
const spawnBlock = (recipe, width) => follow(recipe) + spawnFigure(spawnInput(recipe), { width });

// Everything the form drives, keyed by the [data-en-out] box it fills.
export function explorerOutputs(recipe, widths = {}) {
  return {
    results: explorerResults(recipe, { width: widths.strip ?? 640 }),
    race: raceBlock(recipe, widths.race ?? 640),
    spawn: spawnBlock(recipe, widths.spawn ?? 640)
  };
}

function explorerForm(recipe) {
  const r = normalizeRecipe(recipe);
  const option = (value, label, selected) => `<option value="${value}"${selected ? ' selected' : ''}>${escape(label)}</option>`;
  const byRole = role => Object.entries(ingredients).filter(([, item]) => item.role === role);
  const match = matchingPreset(r);
  return `<form class="panel en-form" data-tool="energy" aria-labelledby="en-form-title">
    <h3 id="en-form-title">Your recipe</h3>
    <div class="en-presets" role="group" aria-label="Start from a recipe"><span>Start from</span>${presets.map(item =>
      `<button type="button" class="small-button en-preset" data-en-preset="${item.id}" aria-pressed="${item === match}">${escape(item.name)}</button>`).join('')}</div>
    <div class="fields en-fields">
      <label>Mushroom <select name="species">${speciesIds.map(id => option(id, species[id].name, id === r.species)).join('')}</select></label>
      <label>Bulk substrate <select name="base">${byRole('base').map(([id, item]) => option(id, item.name, id === r.base)).join('')}</select></label>
      <label>Supplement <select name="supplement">${option('', 'None', !r.supplement)}${byRole('supplement').map(([id, item]) => option(id, item.name, id === r.supplement)).join('')}</select></label>
      <label>Supplement, % of the dry bulk <input type="number" name="share" min="0" max="${100 * SHARE_MAX}" step="1" value="${Math.round(100 * r.share)}" inputmode="numeric"></label>
      <label>Treatment <select name="treatment">${Object.entries(treatments).map(([id, item]) => option(id, item.name, id === r.treatment)).join('')}</select></label>
      <label class="en-range">Spawn rate <span class="en-range-row"><input type="range" name="spawn" min="${100 * SPAWN_MIN}" max="${100 * SPAWN_MAX}" step="1" value="${Math.round(100 * r.spawn)}" aria-describedby="en-spawn-help"><output name="spawnOut" aria-hidden="true">${pct(r.spawn)}</output></span>
        <span class="help" id="en-spawn-help">Wet grain as a share of the hydrated bulk, the handbook’s basis</span></label>
    </div>
    <p class="visually-hidden" aria-live="polite" data-en-summary></p>
  </form>`;
}

/* ---------- Sections ---------- */
function claimsSection() {
  const kcal = id => ingredients[id].grossMeasured.toFixed(2);
  // Gross energy per gram once the ash, which does not burn, is set aside.
  const burnable = item => (item.grossMeasured / (1 - item.ash / 100)).toFixed(2);
  const be = id => reported(study(id).be);
  const run = id => simulate({ ...study(id).recipe, species: study(id).species });
  const { straw, hardwood, coir, bran, soyhulls, rye } = ingredients;
  const lionStraw = run('atila2019-lion-straw'), lionOak = run('atila2019-lion-oak');
  const strawSoak = presetRecipe(preset('straw-soak'));
  const lionSoak = simulate({ ...strawSoak, species: 'lion' }), oysterSoak = simulate({ ...strawSoak, species: 'oyster' });
  const lionBucket = simulate(presetRecipe(preset('lion-bucket')));
  const coirBucket = simulate(presetRecipe(preset('coir-grain'), 'oyster'));
  const [oysterLow, oysterHigh] = study('lorenzana2023-oyster').beRange;
  const [strainLow, strainHigh] = study('myronycheva2017-strains').beRange;
  const [lionLow, lionHigh] = study('mishra2026-straw').beRange;
  const claim = (number, title, verdict, items, links) => `<article class="en-claim" id="energy-claim-${number}">
      <p class="eyebrow">Part ${number}</p><h3>${title}</h3>
      <p class="en-verdict"><strong>Verdict:</strong> ${verdict}</p>
      ${facts(items)}
      <p class="en-claim-link">${links.map(([link, text]) => `<a href="#substrate-energy/${link}">${text}</a>`).join(' · ')}</p>
    </article>`;
  return `<section class="lab-section">
    ${heading('idea', 'Same calories, different keys', 'A model built to test one theory about why each mushroom gets its own substrate, and the published results it was checked against.')}
    <p class="en-lead">The theory comes in three parts, each with a verdict and the evidence for it. Yields are given as biological efficiency: grams of fresh mushrooms per 100 g of dry substrate, written as a percent. Where a number comes from the model, the page says so; where it was measured, the study is linked under it.</p>
    <div class="en-claims">
      ${claim(1, 'Every substrate holds about the same energy; each mushroom unlocks a different share', 'Supported in direction. The size of each share is an assumption.', [
        fact(`A gram of dry wheat straw burns for ${kcal('straw')} kcal, rye grain ${kcal('rye')}, soy hulls ${kcal('soyhulls')}, wheat bran ${kcal('bran')} and hardwood ${kcal('hardwood')}. Hardwood tops the list mostly because it carries almost no ash, ${hardwood.ash}% against ${straw.ash}% in straw: per gram of burnable matter the two are nearly level, ${burnable(hardwood)} kcal against ${burnable(straw)}. Lignin itself does burn hotter, about ${energy.lignin} kcal per gram against ${energy.fiber} for cellulose and starch.`,
          'enInlStraw', 'enFeedRye', 'enFeedSoyHulls', 'enFeedBran', 'enRowell2013', 'enWhite1987', 'enHandbook74'),
        fact(`What differs is how locked it is. A cow’s rumen has no lignin enzymes either, and it digests ${straw.digestible}% of the energy in wheat straw, ${bran.digestible}% in wheat bran, ${soyhulls.digestible}% in soy hulls and ${rye.digestible}% in rye grain.`,
          'enFeedStraw', 'enFeedBran', 'enFeedSoyHulls', 'enFeedRye'),
        fact(`Species differ on one recipe. On sterilized oak sawdust with 15% bran, incubated in the dark, four species ran from 11.6% (pink oyster) to ${be('guzman2026-shiitake-dark')}% (shiitake), with lion’s mane at ${be('guzman2026-lion-dark')}% and oyster at ${be('guzman2026-oyster-dark')}%. On one wheat straw recipe, four species ran from 69% to 100%.`,
          'blueLight2026', 'enZervakis2013'),
        fact('They remove different things. On one corn stover mix, the paper’s table puts the lignin each consumed at 4.9 for lion’s mane, 23.6 and 35.1 for two oyster strains and 8–18 for shiitake strains, so lion’s mane consumed a fifth to a seventh of what the oysters did. Shiitake left on wheat straw for 12 weeks removed up to 87% of the straw’s lignin. Enoki and pioppino used the cellulose and left the lignin.',
          'enLorenzana2023', 'enVanKuijk2016', 'enZied2023'),
        fact(`The limit: nobody has measured the energy itself for these species, so the model’s access shares are set to fit these directions. Strains differ as much as species: eight oyster strains ran from ${reported(oysterLow)}% to ${reported(oysterHigh)}% on one mix, thirteen from ${reported(strainLow)}% to ${reported(strainHigh)}% on another, and two lion’s mane strains gave ${num(lionLow)}% and ${num(lionHigh)}% on wheat straw.`,
          'enLorenzana2023', 'enMyronycheva2017', 'enMishra2026')
      ], [['locks', 'Where the calories sit']])}
      ${claim(2, 'Straw holds more reachable food for lion’s mane, but it grows too slowly to hold straw against molds, so hardwood is the better choice', 'Half right. Straw is richer on paper, but lion’s mane did worse on it even with molds shut out, and the contamination half has never been tested.', [
        fact(`On paper, straw is ${straw.open}% open food and ${straw.easyFiber}% easy fiber against ${hardwood.open}% and ${hardwood.easyFiber}% for hardwood, with about ${times(straw.n / hardwood.n)} times the nitrogen. The model gives lion’s mane a biological efficiency of ${num(lionStraw.be)}% on sterile straw and ${num(lionOak.be)}% on sterile oak.`,
          'enInlStraw', 'enFeedStraw', 'enRowell2013'),
        fact(`The one head-to-head trial was autoclaved, so molds were out of play: oak sawdust gave ${be('atila2019-lion-oak')}%, poplar ${be('atila2019-lion-poplar')}% and wheat straw ${be('atila2019-lion-straw')}%. The straw filled its bag faster, in 17.6 days against 23.6, but the growth was thin, and yield tracked lignin content, not nitrogen. So something other than contamination favors wood for lion’s mane, and the model misses it: ${num(lionStraw.be)}% modeled against ${be('atila2019-lion-straw')}% reported.`,
          'enAtila2019Lion'),
        fact(`In supplemented mixes straw is tolerated. Swapping 20% of a sawdust mix for corn straw changed nothing (92.3% against ${be('lu2025-sawdust')}%), and 40% cost twenty points (70.5%). A rice straw and corn cob formula nearly matched wood chips (${be('lu2024-straw')}% against ${be('lu2024-wood')}%).`,
          'enLu2025', 'enLu2024'),
        fact(`Speed is real. Lion’s mane advances ${tenths(species.lion.mmDayRange)} mm a day in tube and plate tests, against ${tenths(species.oyster.mmDayRange)} mm for oyster down wheat straw. A green mold colony widens 21–26 mm a day at 25 °C on agar, so its front moves 10–13 mm a day.`,
          'enFiglas2007', 'enLu2024', 'enZhang2026', 'enZervakis2013', 'enKredics2009'),
        fact(`Nobody has published a pasteurized-straw lion’s mane trial with contamination counts. Eight Chinese production standards all sterilize, and none uses straw as the base. The nearest stand-in is shiitake, the slowest of the three: older trials on pasteurized straw got about half the yield of sterilized sawdust and blamed green mold, though two later trials reached ${num(study('zied2023-straw').be)}% and ${num(study('gaitan2014-straw').be)}%.`,
          'enYang2026', 'enRoyseSanchez2007', 'enZied2023', 'enGaitan2014'),
        fact(`The index agrees with the theory’s direction. In the model, lion’s mane on hot-soaked straw at ${pct(lionSoak.recipe.spawn)} spawn scores ${num(lionSoak.pressure)}, ${bandWords(lionSoak)}, where oyster on the same straw scores ${num(oysterSoak.pressure)}, ${bandWords(oysterSoak)}, and your ${nameOf('lion')} pellet bucket scores ${num(lionBucket.pressure)}, ${bandWords(lionBucket)}.`)
      ], [['race', 'The race with molds']])}
      ${claim(3, 'Enough grain spawn makes a nearly empty substrate like coir work', 'The arithmetic holds. No trial has tested it.', [
        fact(`Coir pith is ${num(coir.lignin)}% lignin and ${num(coir.easyFiber + coir.lockedFiber)}% cellulose with ${coir.n}% nitrogen, so the model’s lignin guard leaves only ${pct(opennessOf(coir, constants.guard))} of its locked fiber open, and a mushroom reaches almost none of it.`,
          'enCoirPith2013'),
        fact(`In the model, at ${pct(coirBucket.recipe.spawn)} spawn the grain carries about ${pct(coirBucket.grainReachShare)} of the energy an oyster can reach in a coir bucket and ${pct(coirBucket.grainNShare)} of the nitrogen. Per kilogram of coir the yield is high, a biological efficiency of ${num(coirBucket.be)}%, but counted against all the dry matter that went in, coir plus grain, it is ${num(beOn(coirBucket, 'total'))}%, about what plain straw gives counted the same way (${num(beOn(oysterSoak, 'total'))}% hot-soaked at ${pct(oysterSoak.recipe.spawn)} spawn). The mushrooms are grown on the grain; the coir holds the water.`),
        fact(`For: on switchgrass, a poor substrate, yield rose with spawn rate yet stayed under half that of a rich mix. Shiitake on pasteurized straw went from ${be('gaitan2014-straw')}% to 188% when the spawn itself was enriched with bran and peat. And 3.75% spawn fruited 9.2 days sooner than 1.25%.`,
          'enRoyse2004', 'enGaitan2014', 'spawnRate'),
        fact(`Against: on pure coir dust, oysters gave ${tenths(study('aguilar2026-coir').beRange)} g per 100 g of wet substrate, where rice straw gave 22.5–24.9 g. No study pairs a high spawn rate with an inert bulk, and none measures contamination against spawn rate with the treatment held fixed.`,
          'coirBlend')
      ], [['spawn', 'What grain spawn adds'], ['suggestion', 'The spawn rate the explorer suggests']])}
    </div>
  </section>`;
}

function explorerSection(recipe) {
  return `<section class="lab-section en-explorer">
    ${heading('explorer', 'Try a recipe', 'Pick a mushroom, a substrate, a treatment and a spawn rate, or start from a recipe. The results follow every change, with a suggested spawn rate for the mix and the best recipe for that mushroom.')}
    ${explorerForm(recipe)}
    <div class="en-results" data-en-out="results">${explorerOutputs(recipe).results}</div>
  </section>`;
}

function locksSection() {
  const { guard } = constants;
  const all = Object.values(ingredients);
  const measured = all.filter(item => item.grossMeasured);
  const matched = item => poolsOf(item, energy).gross / (item.grossMeasured * 100);
  const shares = measured.map(matched);
  const notInTables = all.filter(item => item.assumed.includes('easyFiber')).map(item => item.short.toLowerCase());
  const closed = all.filter(item => opennessOf(item, guard) < 1);
  const closedText = closed.length
    ? `${closed.map(item => `${item.short}’s lignin is ${pct(ligninGuardOf(item))} of its fiber and lignin, so ${pct(opennessOf(item, guard))} of its locked fiber is open`).join('; ')}; every other ingredient’s is fully open.`
    : 'Every ingredient’s locked fiber is fully open.';
  const rows = all.map(item => [escape(item.name),
    ...['open', 'easyFiber', 'lockedFiber', 'lignin', 'n'].map(field => `${item[field]}${assumedTag(item, field)}`),
    pct(opennessOf(item, guard)),
    item.grossMeasured ? `${num(poolsOf(item, energy).gross)} of ${num(item.grossMeasured * 100)} kcal, ${pct(matched(item))}` : 'Not measured']);
  return `<section class="lab-section">
    ${heading('locks', 'Same calories, different locks', 'Feed and biomass tables split dry matter into sugars and starch, protein, fiber and lignin. The model sorts that into four locks, from food any microbe can take to the wood’s glue.')}
    ${lockFigure(lockRows())}
    <dl class="en-locks">${Object.entries(lockNames).map(([key, label]) => `<div><dt><i class="en-key en-key-box en-k-${key}" aria-hidden="true"></i>${label}</dt><dd>${capital(lockHelp[key])}.</dd></div>`).join('')}</dl>
    <p class="en-lead">Feed tables give the share of each feed’s energy that ruminants digest, and open food plus easy fiber is set close to it (within five points), since a cow’s rumen has no lignin enzymes either. ${capital(listWords(notInTables))} have no usable entry in those tables, so theirs is assumed.</p>
    ${sourcesLine('enFeedStraw', 'enFeedSoyHulls', 'enFeedBran', 'enFeedRye')}
    <p class="en-lead">Lignin also guards the locked fiber. The model weighs lignin against the fiber and lignin together: up to ${pct(guard.full)} lignin, every species reaches its full share of the locked fiber; above that the share open falls in a straight line, to ${pct(guard.floor)} as lignin nears ${pct(guard.none)}. ${closedText} The cut-offs are the model’s own, fitted to the one coir trial found.</p>
    ${sourcesLine('coirBlend')}
    ${table('The ingredients, % of dry matter. Tags mark the model’s assumptions.', ['Ingredient', 'Open food', 'Easy fiber', 'Locked fiber', 'Lignin', 'Nitrogen', 'Locked fiber open', 'The four pools against the measured total'], rows, true)}
    <p class="en-lead">Where an ingredient’s gross energy was measured, the four pools add up to ${pct(Math.min(...shares))}–${pct(Math.max(...shares))} of it, for ${measured.length} of the ${all.length} ingredients. The energy in each open pool is worked out from its protein, fat, starch and sugar at standard heats of combustion.</p>
    ${sourcesLine('enHandbook74')}
    <ul class="en-notes">${all.map(item => `<li><p><strong>${escape(item.name)}.</strong> ${escape(item.note)}</p>${sourcesLine(...item.sources)}</li>`).join('')}</ul>
  </section>`;
}

function speciesSection() {
  const access = [['open', 'Open food'], ['easy', 'Easy fiber'], ['locked', 'Locked fiber']];
  const tag = '<span class="en-tag">assumed</span>';
  const list = speciesIds.map(id => species[id]);
  const bar = value => `<span class="en-access"><i style="--v:${value.toFixed(3)}" aria-hidden="true"></i>${pct(value)}</span>`;
  const speed = item => item.mmDayRange ? `${item.mmDay}<small>measured ${tenths(item.mmDayRange)}</small>` : `${item.mmDay}${assumedTag(item, 'mmDay')}`;
  const rows = list.map(item => [`${escape(item.name)}<small><i>${escape(item.latin)}</i></small>`, ...access.map(([key]) => bar(item.access[key])), speed(item), pct(item.eta),
    `${num(100 - item.fruit.dm)}% water · ${item.fruit.n}% nitrogen`, pct(item.nRecovery)]);
  rows.push([`${escape(competitor.name)}<small>The competition</small>`, ...access.map(([key]) => bar(competitor.access[key])), '—', '—', '—', '—']);
  const one = values => [...new Set(values)];
  const etas = one(list.map(item => item.eta)), kcals = one(list.map(item => item.fruit.kcalDry)), recoveries = one(list.map(item => item.nRecovery));
  return `<section class="lab-section">
    ${heading('species', 'What each species unlocks', `The share of each lock a species converts, how fast it spreads and how much of what it consumes becomes mushrooms. In the model, molds take the open food and ${pct(competitor.access.easy)} of the easy fiber, but no locked fiber.`)}
    <p class="en-lead">The three access shares are the model’s multipliers. They are assumptions, set to match the direction of the evidence in part 1 above, not measurements.</p>
    <div class="table-wrap en-species-wrap" tabindex="0" role="region" aria-label="What each species unlocks">
      <table class="oyster-table en-species"><caption>What each species unlocks. Tags mark the model’s assumptions.</caption>
        <thead><tr><th scope="col">Species</th>${access.map(([, label]) => `<th scope="col">${label} ${tag}</th>`).join('')}<th scope="col">Speed, mm a day</th><th scope="col">Into mushrooms</th><th scope="col">Fruit: water, and nitrogen in the dry matter</th><th scope="col">Nitrogen recovered ${tag}</th></tr></thead>
        <tbody>${rows.map(([head, ...cells]) => `<tr><th scope="row">${head}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
    <p class="en-lead">“Into mushrooms” is the share of what a crop consumes that ends up in the mushrooms you pick; the rest runs the mycelium. For these species the shares are worked out here from each paper’s yield and substrate loss, using the USDA dry-matter figures: about 20% for oyster on wheat straw; 18–22% for oyster, 17% for lion’s mane and 10–13% for shiitake on one corn stover mix; and about 21% for shiitake on commercial sawdust. For button mushroom a study prints 28–36%. The model uses ${etas.map(pct).join(' and ')} for all three, because the spread within a species is as wide as the gaps between them.</p>
    ${sourcesLine('enTsang1987', 'enLorenzana2023', 'enZied2023', 'enUsdaOyster', 'enUsdaLion', 'enUsdaShiitake', 'enBaars2015')}
    <p class="en-lead">Fruit water and nitrogen are USDA analyses of the raw mushrooms. Their energy, ${kcals.join(' and ')} kcal per gram dry, is worked out from the same analyses, since nobody has burned these mushrooms in a calorimeter. Nitrogen recovered, the share of the mix’s nitrogen that ends up in the harvest, is assumed: ${recoveries.map(pct).join(' and ')} reproduces the best plain-straw results, 101–107%, and Atila’s oak sawdust result.</p>
    ${sourcesLine('enUsdaOyster', 'enUsdaLion', 'enUsdaShiitake', 'enHandbook74', 'enShrestha2021', 'enAbouFayssal2020', 'hotWaterStraw', 'enAtila2019Lion')}
    <ul class="en-notes">${[...list, competitor].map(item => `<li><p><strong>${escape(item.name)}.</strong> ${escape(item.note)}</p>${sourcesLine(...item.sources)}</li>`).join('')}</ul>
  </section>`;
}

function raceSection(recipe) {
  const grid = pressureGrid(presets, speciesIds).map(row => ({ ...row, recipe: recipeWords(row.preset) }));
  const { colonize } = constants;
  // Treatments that leave the same share of competitors share a phrase.
  const groups = new Map();
  for (const [id, item] of Object.entries(treatments)) groups.set(item.survive, [...(groups.get(item.survive) ?? []), afterWords[id] ?? item.short.toLowerCase()]);
  const survivors = [...groups].map(([share, words]) => share >= 1 ? `all of them with ${listWords(words, 'or')}` : `${pct(share)} after ${listWords(words, 'or')}`);
  const checks = practiceCheck.map(([speciesId, item, says, keys]) => {
    const result = simulate({ ...item, species: speciesId });
    return [escape(capital(recipeWords(item))), escape(species[speciesId].short), num(result.pressure), bandLabel(result.band), escape(says), sourceLinks(keys)];
  });
  return `<section class="lab-section">
    ${heading('race', 'Contamination is a race', 'Molds win when there is easy food left, competitors survive the treatment and the mushroom is slow to claim the bucket. The model multiplies those into one pressure index: a way to compare recipes, never a chance of failure.')}
    <ol class="en-inputs">
      <li><p><strong>Food molds can reach.</strong> The open food and ${pct(competitor.access.easy)} of the easy fiber in each 100 g of dry mix, plus ${pct(constants.grainHeld)} of the grain’s, as far as nitrogen allows: a mold can burn about ${constants.moldKcalPerGramN} kcal of food for each gram of nitrogen it finds. Molds thrive at a carbon-to-nitrogen ratio of 15–25 to 1, where mushrooms want 30–90 to 1, and compost science puts the best ratio near 30 to 1.</p>${sourcesLine('greenMoldReview', 'enNoble2024')}</li>
      <li><p><strong>Survivors.</strong> The share of competitors still in play after treatment: ${survivors.slice(0, -1).join('; ')}${survivors.length > 1 ? '; and ' : ''}${survivors.at(-1)}. These shares are the model’s assumptions.</p></li>
      <li><p><strong>Days.</strong> How long the mushroom takes to claim the bucket: ${colonize.days} days at ${colonize.mmDay} mm a day and ${pct(colonize.spawn)} spawn, longer for a slower species or thinner spawn.</p></li>
    </ol>
    <div data-en-out="race">${raceBlock(recipe, 640)}</div>
    ${gridFigure(grid, speciesIds.map(id => ({ id, name: species[id].name, short: species[id].short })), pressureBands)}
    ${table('Does the index agree with practice? The index and its band are modeled.', ['Recipe', 'Mushroom', 'Index', 'Band', 'What practice says', 'Source'], checks, true)}
    <p class="en-lead">The index ranks sterile mixes lowest, plain pellets low, pasteurized straw moderate for oyster and high to very high for the slower species, and untreated straw very high, which matches practice. It does not separate pasteurized bran-and-sawdust from pasteurized straw for oyster (both moderate), although extension guides say to sterilize the first, so the index may underrate raw bran. One supplier’s pellet block with soy and cottonseed hulls skips sterilizing and warns that the risk rises with time.</p>
    ${sourcesLine('ncat', 'ffOysterDiy')}
    <h3 class="en-subhead">What the index leaves out</h3>
    ${facts([
      fact('Sterilized straw was the most open to added green mold, 5 of 5 replicates, while untreated and hot-water-treated straw resisted it until mushroom spawn was present. So the microbes that survive are a brake the index does not count.', 'enColavolpe2014'),
      fact('In autoclaved shiitake blocks, yield peaked at 7.5% bran, and Penicillium, a blue-green mold, spread from 10% bran up.', 'enGisusi2000'),
      fact('Warm rooms tilt the race toward green mold.', 'greenMoldHeat'),
      fact('In the one trial that counted, contamination ran from 12% to 16% across steam, hot water and a chemical soak, with hot water highest. The index gives every pasteurizing treatment the same survivor share.', 'enShrestha2021')
    ])}
  </section>`;
}

function spawnSection(recipe) {
  const coir = simulate(presetRecipe(preset('coir-grain'), 'oyster'));
  const strawSoak = { ...presetRecipe(preset('straw-soak')), species: 'lion' };
  const [thin, thick] = [strawSoak.spawn, 0.2].map(spawn => simulate({ ...strawSoak, spawn }));
  return `<section class="lab-section">
    ${heading('spawn', 'What more grain spawn does', 'Grain is food the mycelium already holds. More of it adds energy and nitrogen, shortens the race and, on a poor substrate, carries most of the crop.')}
    ${facts([
      fact(`In the model, at ${pct(coir.recipe.spawn)} spawn the grain carries ${pct(coir.grainReachShare)} of the energy an oyster can reach in a coir bucket and ${pct(coir.grainNShare)} of its nitrogen. Counted against the coir alone that is a biological efficiency of ${num(coir.be)}%; counted against the coir and the grain together, ${num(beOn(coir, 'total'))}%.`),
      fact(`In the model, going from ${pct(thin.recipe.spawn)} to ${pct(thick.recipe.spawn)} spawn moves lion’s mane on hot-soaked straw from ${num(thin.pressure)}, ${bandWords(thin)}, to ${num(thick.pressure)}, ${bandWords(thick)}.`),
      fact('For any mix, the explorer suggests the least spawn at which the model rates it as good as standard practice, in the race and in yield, and never less than the guides give for that mushroom on a mix like it. <a href="#substrate-energy/suggestion">See the suggestion for your mix</a>.'),
      fact('The limit: the model treats spawn as clean and credits grain like any other open food.')
    ])}
    <div data-en-out="spawn">${spawnBlock(recipe, 640)}</div>
  </section>`;
}

function practiceSection() {
  const kinds = { extension: 'Extension guide', supplier: 'Supplier', standards: 'Production standards' };
  const rows = practiceRows.map(([who, kind, substrate, treatment, spawn, reason, keys]) =>
    [escape(who), kinds[kind] ?? escape(kind), escape(substrate), escape(treatment || '—'), escape(spawn || '—'), escape(reason), sourceLinks(keys)]);
  // The high spawn rates one study in the review tried, % of the hydrated bulk; each bucket's rate is placed against them.
  const review = [16, 18];
  const place = (percent, pronoun) => {
    const [low, high] = review;
    if (percent >= low && percent <= high) return `inside ${pronoun}`;
    const gap = percent < low ? low - percent : percent - high;
    return `${gap <= 2 ? 'just ' : ''}${percent < low ? 'under' : 'over'} ${pronoun}`;
  };
  const oyster = plan.oyster.spawnPercent, lion = plan.lion.spawnPercent;
  return `<section class="lab-section">
    ${heading('practice', 'What growers and guides do', 'The usual ways each kind of substrate is grown, and the reason each guide or grower gives.')}
    <p class="en-lead">The pattern: lean material gets pasteurized and 5–10% spawn; enriched material gets sterilized, at 2–5% in the extension guides; where a reason is given, it is almost always food or time. Most trials read used 1.25–8% spawn, and extension guides advise 5–10% for straw; one study compiled in a review went to ${review[0]}–${review[1]}% and found it out-yielded 12%. ${preset('oyster-bucket').name}’s ${oyster}% sits ${place(oyster, 'that')}, and ${lower(preset('lion-bucket').name)}’s ${lion}% ${place(lion, 'it')}.</p>
    ${sourcesLine('pasteurizationTrial', 'enFiglas2007', 'straw', 'ncat', 'pleurotusFactors')}
    ${table('What growers and guides do, and why', ['Who', 'Kind of source', 'Substrate', 'Treatment', 'Spawn rate', 'The reason given', 'Source'], rows, true)}
  </section>`;
}

function trendsSection() {
  const rows = trends.map(([name, latin, feeds, speed, substrate, be, keys]) =>
    [`${escape(name)}<small><i>${escape(latin)}</i></small>`, escape(feeds), escape(speed), escape(substrate), escape(be), sourceLinks(keys)]);
  return `<section class="lab-section">
    ${heading('trends', 'Trends between mushrooms', `How ${trends.length} cultivated mushrooms feed, how fast they grow and what they are usually grown on.`)}
    <p class="en-lead">Three things travel together across cultivated mushrooms: how fast the mycelium moves, how much lignin it can take, and how rich and how clean its substrate has to be. Fast lignin-takers like oyster get lean straw and a light treatment. Slow ones like shiitake and lion’s mane get rich mixes and full sterilization. Ones that cannot open lignin, like paddy straw and button, get soft or composted material.</p>
    ${table('Trends between mushrooms, as the studies report them. Not modeled.', ['Mushroom', 'How it feeds', 'Speed', 'Usual substrate and treatment', 'BE in the studies cited', 'Sources'], rows, true)}
  </section>`;
}

function evidenceSection() {
  const checks = evidenceChecks();
  const selection = evidenceSelection();
  const byId = new Map(checks.map(check => [check.row.id, check]));
  const inBand = checks.filter(check => check.inBand).length;
  const misses = checks.filter(check => !check.inBand);
  const high = misses.filter(check => check.high).length;
  const verdict = row => {
    const check = byId.get(row.id);
    if (!check) return row.basis === 'wet' ? 'Not comparable' : 'No recipe to run';
    return check.inBand ? 'Yes' : check.high ? 'No, model high' : 'No, model low';
  };
  const rows = evidence.map(row => {
    const check = byId.get(row.id);
    return `<tr data-id="${escape(row.id)}">
      <th scope="row">${escape(species[row.species]?.short ?? row.species)}</th><td>${escape(row.substrate)}</td>
      <td>${row.recipe ? escape(recipeWords({ ...row.recipe, species: row.species })) : '—'}</td>
      <td>${reported(row.be)}%${row.beRange ? ` (${reported(row.beRange[0])}–${reported(row.beRange[1])})` : ''}</td><td>${check ? `${num(check.modeled)}%` : '—'}</td><td>${verdict(row)}</td>
      <td>${basisNames[row.basis] ?? basisNames['']}</td><td>${row.flushes ?? '—'}</td><td>${escape(row.contamination || '—')}</td><td>${kindNames[row.kind] ?? '—'}</td><td>${sourceLink(row.source)}</td><td>${escape(row.note || '')}</td></tr>`;
  }).join('');
  const be = id => study(id).be;
  const pair = check => `${num(check.modeled)}% modeled, ${reported(check.row.be)}% reported`;
  // Both paper trials run as cardboard; the high miss is named first.
  const paperText = list => `The model has no waste-paper ingredient, so both paper trials are run as cardboard: ${[...list]
    .sort((a, b) => Number(b.high) - Number(a.high)).map((check, i) => `${i ? 'one' : 'one misses'} ${check.high ? 'high' : 'low'} (${pair(check)})`).join(' and ')}.`;
  // The likely reason for each miss; a reason's text may be worked out from its misses. A miss no reason claims is
  // listed as not explained.
  const reasons = [
    ['Light', ['guzman2026-oyster-dark', 'guzman2026-lion-dark'], `The same recipe gave ${num(be('guzman2026-oyster-dark'))}% incubated in the dark and ${num(be('guzman2026-oyster-blue'))}% under blue light.`, ['blueLight2026']],
    ['Strain', ['lorenzana2023-shiitake', 'lu2024-wood'], `Four shiitake strains on one mix ran from ${reported(study('lorenzana2023-shiitake').beRange[0])}% to ${reported(study('lorenzana2023-shiitake').beRange[1])}%, and one lion’s mane trial used a strain selected for yield.`, ['enLorenzana2023', 'enLu2024']],
    ['Lion’s mane on straw', ['atila2019-lion-straw', 'lorenzana2023-lion'], 'Lion’s mane did worse on straw than on wood even with molds shut out, as part 2 above describes.', ['enAtila2019Lion', 'enLorenzana2023']],
    ['Flushes counted', ['girmay2016-straw', 'girmay2016-sawdust', 'miskiewicz2025-straw', 'miskiewicz2025-bran'], 'Two flushes only, or a count not given; the model gives the whole crop.', ['enGirmay2016', 'enMiskiewicz2025']],
    ['Bags lost to mold', ['crosby2017-lime', 'crosby2017-hot-water', 'grimm2024-untreated'], 'The model’s yield has no losses. A farm trial lost bags to contamination, and untreated straw gave no harvest at all.', ['limeStraw', 'pasteurizationTrial']],
    ['A supplement overshoot', ['mkhize2017-bran12', 'mkhize2017-bran20'], `12% bran lifted maize stalk from ${num(be('mkhize2017-plain'))}% to ${num(be('mkhize2017-bran12'))}%, and 20% dropped it to ${num(be('mkhize2017-bran20'))}% with 3 of 4 bags contaminated. The model can’t make a supplement peak and then fall.`, ['enMkhize2017']],
    ['Paper run as cardboard', ['tesfay2020-paper', 'girmay2016-paper'], paperText, ['enTesfay2020', 'enGirmay2016']]
  ].map(([title, ids, text, keys]) => {
    const list = misses.filter(check => ids.includes(check.row.id));
    return { title, keys, list, text: typeof text === 'function' ? text(list) : text };
  }).filter(reason => reason.list.length);
  const claimed = new Set(reasons.flatMap(reason => reason.list.map(check => check.row.id)));
  const unexplained = misses.filter(check => !claimed.has(check.row.id));
  const count = n => `${n} ${n === 1 ? 'miss' : 'misses'}`;
  const reasonItems = reasons.map(reason => fact(`<strong>${reason.title}, ${count(reason.list.length)}.</strong> ${reason.text}`, ...reason.keys));
  if (unexplained.length) reasonItems.push(fact(`<strong>Not explained, ${count(unexplained.length)}.</strong> ${unexplained.map(({ row, modeled }, i) =>
    `${i ? nameOf(row.species) : capital(nameOf(row.species))} on ${escape(lower(row.substrate))} (${num(modeled)}% modeled, ${reported(row.be)}% reported)`).join('; ')}.`, ...new Set(unexplained.map(({ row }) => row.source))));
  const option = (value, label) => `<option value="${value}">${label}</option>`;
  return `<section class="lab-section">
    ${heading('evidence', 'What studies and growers report', 'Reported biological efficiency, the measure most studies give, beside what the model gives for the same recipe.')}
    <p class="en-lead"><strong>The check.</strong> The model lands within its ±${pct(constants.yieldBand)} band for ${inBand} of the ${checks.length} results it can be run on, and ${high} of the ${misses.length} misses are the model running high. The other ${evidence.length - checks.length} results have no recipe the model can run, or were counted per wet substrate; the table lists them, and the chart leaves them off.</p>
    <form class="en-filter fields" data-en-filter aria-label="Filter the results">
      <label>Mushroom <select name="species">${option('', 'All')}${speciesIds.map(id => option(id, escape(species[id].name))).join('')}</select></label>
      <label>Kind of source <select name="kind">${option('', 'All')}${Object.entries(kindNames).filter(([id]) => evidence.some(row => row.kind === id)).map(([id, label]) => option(id, label)).join('')}</select></label>
    </form>
    <p class="help" data-en-count role="status">${selection.status}</p>
    <div class="table-wrap" tabindex="0" role="region" aria-label="Reported results" data-en-table>
      <table class="oyster-table oyster-table-wide en-evidence"><caption>Reported results, with the model run on the same recipe</caption>
        <thead><tr>${['Species', 'Substrate', 'Recipe in the model', 'Reported BE', 'Modeled BE', `Within ±${pct(constants.yieldBand)}`, 'Counted against', 'Flushes', 'Contamination', 'Kind', 'Source', 'Note'].map(column => `<th scope="col">${column}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    <div data-en-out="observed">${observedFigure(selection.observed)}</div>
    <h3 class="en-subhead">Why the misses miss</h3>
    ${facts(reasonItems)}
    <p class="en-lead">So read the modeled yield as what a clean, well-lit crop of a good strain could reach, not a forecast.</p>
    <h3 class="en-subhead">Two results the table can’t hold</h3>
    <p class="en-lead">Neither is given as biological efficiency.</p>
    ${facts([
      fact('An Oregon farm trial got 358 g of blue oyster per bag on plain oak pellets and 350 g with 10% bran, and 271 g of lion’s mane on plain oak pellets, first flush.', 'pelletTrial'),
      fact('Soy hulls about doubled yield on lime-soaked straw.', 'substrate')
    ])}
  </section>`;
}

function bucketsSection(state) {
  const rows = bucketRows(state);
  const [oyster, lion] = rows;
  const where = row => row.model.mid < row.target[0] ? 'below' : row.model.mid > row.target[1] ? 'above' : 'inside';
  const against = row => {
    const name = species[row.id].name.toLowerCase(), place = where(row);
    if (place === 'inside') return `The ${name} bucket’s modeled yield sits inside the handbook’s range.`;
    const caution = place === 'above' ? ' No trial has run that recipe, so the handbook’s lower figure stands until your harvests say otherwise.' : '';
    return `The ${name} bucket’s modeled yield is ${place} the handbook’s target.${caution}`;
  };
  // The test: the handbook's lion's mane bucket beside the same bucket at half its spawn.
  const lionRecipe = presetRecipe(preset('lion-bucket'));
  const [thin, thick] = [lionRecipe.spawn / 2, lionRecipe.spawn].map(spawn => simulate({ ...lionRecipe, spawn }));
  const bands = thin.band.id === thick.band.id ? `both in the ${bandWords(thick)} pressure band` : `the first in the ${bandWords(thin)} pressure band and the second in the ${bandWords(thick)}`;
  return `<section class="lab-section">
    ${heading('buckets', 'Your handbook buckets in the model', `The handbook’s two recipes run through the model, beside its planning targets and anything you have weighed.`)}
    <p class="en-lead">The handbook plans ${range(plan.oyster.totalG)} from a ${species.oyster.name.toLowerCase()} bucket of ${grams(plan.pelletsG)} of dry pellets at ${plan.oyster.spawnPercent}% spawn, and ${range(plan.lion.totalG)} from a ${species.lion.name.toLowerCase()} bucket at ${plan.lion.spawnPercent}%. The model gives about ${num(oyster.model.mid)} g and ${num(lion.model.mid)} g per kilogram of dry pellets. ${against(oyster)} ${against(lion)}</p>
    <p class="en-lead">A bucket joins the chart once you log a pick in the <a href="#grows">grow planner</a> under a label that starts with its ID (${plan.buckets.join(', ')}).</p>
    ${bucketFigure({ rows })}
    <aside class="callout en-test" aria-labelledby="en-test-title">
      <h3 id="en-test-title">What would test this</h3>
      <p>Two ${species.lion.name.toLowerCase()} buckets, the same pellets and the same boiling pour, one at ${pct(thin.recipe.spawn)} spawn and one at ${pct(thick.recipe.spawn)}. The model expects the ${pct(thick.recipe.spawn)} bucket to colonize about ${(thin.days - thick.days).toFixed(1)} days sooner (${thick.days.toFixed(1)} against ${thin.days.toFixed(1)}) and to yield about ${pct(thick.yield / thin.yield - 1)} more per kilogram of pellets (${num(thick.yield)} g against ${num(thin.yield)} g), with ${bands}. Log every pick from both in the grow planner.</p>
    </aside>
  </section>`;
}

function limitsSection() {
  const yes = assumedTag;
  const ingredientRows = Object.values(ingredients).map(item => [escape(item.name), `${item.open}${yes(item, 'open')}`, `${item.openKcal}${yes(item, 'openKcal')}`, `${item.easyFiber}${yes(item, 'easyFiber')}`,
    `${item.lockedFiber}${yes(item, 'lockedFiber')}`, `${item.lignin}${yes(item, 'lignin')}`, `${item.ash}${yes(item, 'ash')}`, `${item.n}${yes(item, 'n')}`, `${item.moisture}${yes(item, 'moisture')}`,
    num(fractionSum(item)), item.grossMeasured ?? '—']);
  const speciesRows = speciesIds.map(id => {
    const item = species[id];
    return [escape(item.name), `${item.access.open} · ${item.access.easy} · ${item.access.locked}${yes(item, 'access')}`, `${item.mmDay}${item.mmDayRange ? ` (measured ${tenths(item.mmDayRange)})` : ''}${yes(item, 'mmDay')}`,
      `${item.eta}${yes(item, 'eta')}`, `${item.fruit.dm} · ${item.fruit.kcalDry} · ${item.fruit.n}${yes(item, 'fruit')}`, `${item.nRecovery}${yes(item, 'nRecovery')}`];
  });
  const tag = ' <span class="en-tag">assumed</span>';
  const treatmentRows = Object.values(treatments).map(item => [escape(item.name), item.survive, item.leach, escape(item.note)]);
  const { colonize, guard } = constants;
  const { race, food } = spawnStandards();
  const constantRows = [
    ['Energy in fiber', `${energy.fiber} kcal per g`], ['Energy in lignin', `${energy.lignin} kcal per g`],
    ['Grain food molds can reach', `${pct(constants.grainHeld)}, since the mycelium already holds the grain${tag}`],
    ['Mold food per gram of nitrogen', `${constants.moldKcalPerGramN} kcal, from a carbon-to-nitrogen ratio of 30 to 1`],
    ['Lignin guard', `Locked fiber fully open up to ${pct(guard.full)} lignin, falling to ${pct(guard.floor)} as lignin nears ${pct(guard.none)}${tag}`],
    ['Yield band', `±${pct(constants.yieldBand)} around the modeled yield`],
    ['Colonizing', `${colonize.days} days at ${colonize.mmDay} mm a day and ${pct(colonize.spawn)} spawn, scaled by speed and the cube root of the spawn rate`],
    ['Competitors', `${escape(competitor.name)} reach ${competitor.access.open} of open food, ${competitor.access.easy} of easy fiber and ${competitor.access.locked} of locked fiber${tag}`],
    ...pressureBands.map((band, i) => [`${band.label} pressure`, `${bandIcon(band.id)} index ${bandRange(pressureBands, i)}`]),
    ['Spawn floor', `${pct(constants.spawnFloor)}: the least the explorer suggests for a mix no guide speaks to; NCAT gives 2% as the minimum for sterile conditions`]
  ];
  const limits = [
    ['Many settings are assumptions.', 'The access shares, the mold’s reach, the survivor shares, nitrogen recovery and the grain shield (how much of the colonized grain molds can still take) are the model’s own, set to match the direction of the evidence.', []],
    ['The index is relative.', 'It ranks recipes against each other and is never a chance of failure. Its bands were set against practice, because no study measures contamination against substrate richness and spawn rate together.', []],
    ['Days ignore the substrate.', 'Days to colonize depend only on the species and the spawn rate, yet lion’s mane filled straw faster than oak.', ['enAtila2019Lion']],
    ['Supplements only add.', 'In the model a supplement only ever adds yield; in trials yield peaks and then collapses.', ['enMkhize2017', 'enGisusi2000']],
    ['Survivors only threaten.', 'Surviving microbes can protect a pasteurized substrate; the index counts them only as a threat.', ['enColavolpe2014']],
    ['Pellets count as wood.', 'Pellets are treated like the wood they came from, and the boiling pour is counted as a pasteurization. Pellets leave the mill’s die at about 150 °C and are dried to 8% water or less, so they start pre-heated and dry, but nothing read counted what survives that.', ['enPennPellets']],
    ['One sample stands for many.', 'One reference sample stands for all wheat straw. Two coir analyses disagree on lignin (54% against 30–46%), and the model uses the higher.', ['enInlStraw', 'enCoirPith2013', 'enCoirPith2012']],
    ['Light, strain, warmth and flushes are outside it.', 'Light and strain each moved a published result by more than the model’s whole band. Room temperature and how many flushes you take are outside the model too.', ['blueLight2026', 'enLorenzana2023']],
    ['The suggested spawn rate rests on two yardsticks and the guides.', `It is the least spawn at which a mix’s index is no higher than the most pressure any recipe growers use runs at (${num(race.result.pressure)}: ${yardstick(race)}), and its modeled yield no lower than the leanest recipe growers use for that mushroom (${listWords(speciesIds.filter(id => food[id]).map(id => `${num(food[id].result.yield)} g for ${nameOf(id)}: ${yardstick(food[id], false)}`))}). It never goes under the least a guide gives for that mushroom on a mix like it, or, where no guide names the mushroom, the least a guide gives any mushroom on it; only extension guides and suppliers that give a share by weight count, not trials, manuals or cup recipes. A mix no guide speaks to falls back to ${pct(constants.spawnFloor)}, NCAT’s minimum for sterile conditions. The handbook’s own buckets stay out of both yardsticks, and both move if the listed recipes change.`, ['ncat']],
    ['Yield never levels off with spawn.', 'In the model, yield keeps rising as spawn goes up. Trials disagree on where the gain stops: on cottonseed hulls and straw, yield peaked at 3.75–5%; one trial found no difference across 6–10%; another found 16–18% beat 12% on plain straw; and two manuals cap useful spawn near 10% because yield stops rising. In the model the food need climbs past 10% only on lean bulk, meaning pellets or cardboard with little or no supplement, and coir; there the one trial on a poor bulk, switchgrass, did see yield rise with spawn across 2.5–5%.', ['spawnRate', 'enRoyse2004', 'pleurotusFactors']]
  ];
  return `<section class="lab-section">
    ${heading('limits', 'What the model can’t tell you', 'Where it simplifies, and every number it runs on.')}
    <ul class="en-limits">${limits.map(([title, text, keys]) => `<li><p><strong>${title}</strong> ${text}</p>${sourcesLine(...keys)}</li>`).join('')}</ul>
    <details class="lab-card en-params"><summary><span class="lab-card-heading">Every parameter the model uses</span><span class="lab-answer">Composition in percent of dry matter, coefficients as shares. Tags mark assumptions.</span><span class="lab-open" aria-hidden="true">Show details</span></summary>
      <div class="lab-detail">
        ${table('Ingredients, % of dry matter (moisture, % of wet weight)', ['Ingredient', 'Open food', 'Its kcal per g', 'Easy fiber', 'Locked fiber', 'Lignin', 'Ash', 'Nitrogen', 'Moisture', 'Sum', 'Gross from tables, kcal per g'], ingredientRows, true)}
        ${table('Species', ['Species', 'Reach: open · easy · locked', 'Speed, mm a day', 'Into mushrooms', 'Fruit: dry matter % · kcal per g · nitrogen %', 'Nitrogen recovered'], speciesRows, true)}
        ${table('Treatments', [`Treatment`, `Competitors surviving${tag}`, `Open food and nitrogen drained away${tag}`, 'Note'], treatmentRows, true)}
        <p class="help">In trials, the water drained from a hot soak carried off sugars and nitrogen, and yield fell at least 20%; contamination ran from 12% to 16% across steam, hot water and a chemical soak, with hot water highest; every heat or lime treatment kept visible contamination near zero at 1.25% spawn; and every untreated bag was overrun.</p>
        ${sourcesLine('hotWaterStraw', 'enShrestha2021', 'pasteurizationTrial')}
        ${table('Constants', ['Constant', 'Value'], constantRows)}
        ${sourcesLine('enHandbook74', 'enWhite1987', 'enNoble2024', 'ncat')}
      </div>
    </details>
  </section>`;
}

export function substrateEnergyPage(state = {}) {
  const recipe = defaultRecipe();
  return `<div class="en-page">${docLayout(toc('substrate-energy', 'Substrate energy sections', sections), [
    claimsSection(), explorerSection(recipe), locksSection(), speciesSection(), raceSection(recipe), spawnSection(recipe),
    practiceSection(), trendsSection(), evidenceSection(), bucketsSection(state), limitsSection()
  ].join(''))}</div>`;
}

/* ---------- In the browser ---------- */
const pageStates = new WeakMap();
const evidenceChoices = new WeakMap();
const crossData = new WeakMap();

function replaceOut(page, key, html) {
  const box = page.querySelector(`[data-en-out="${key}"]`);
  if (!box) return;
  const open = [...box.querySelectorAll('figure details[open]')].map(details => details.closest('figure').id);
  box.innerHTML = html;
  for (const id of open) box.querySelector(`#${id} details`)?.setAttribute('open', '');
  box.querySelectorAll('[data-en-plot]').forEach(plot => { plot.dataset.enDrawn = String(Math.round(plot.clientWidth)); });
}

const widthOf = (page, key) => Math.round(page.querySelector(`[data-en-plot="${key}"]`)?.clientWidth || 0) || 640;

// lead: what a button just did, read out before the new numbers.
export function refreshEnergyTool(form, { lead = '' } = {}) {
  const page = form.closest('.en-page');
  if (!page) return;
  syncSupplementShare(form);
  const recipe = recipeFromForm(form);
  const output = form.querySelector('output[name="spawnOut"]');
  if (output) output.textContent = pct(recipe.spawn);
  const match = matchingPreset(recipe);
  form.querySelectorAll('[data-en-preset]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.enPreset === match?.id)));
  const outputs = explorerOutputs(recipe, { strip: widthOf(page, 'strip'), race: widthOf(page, 'race'), spawn: widthOf(page, 'spawn') });
  for (const [key, html] of Object.entries(outputs)) replaceOut(page, key, html);
  fitBlockLabels(page);
  const summary = form.querySelector('[data-en-summary]');
  if (summary && form.dataset.enReady) {
    const result = simulate(recipe);
    const { rate } = spawnAdvice(recipe);
    summary.textContent = `${lead ? lead + ' ' : ''}Modeled yield about ${num(result.yield)} g per kilogram of dry bulk, ${limitWords[result.limit]}. ${result.band.label} pressure. ${rate == null ? 'No spawn rate is enough.' : `Suggested spawn about ${pct(rate)}.`}`;
  }
  form.dataset.enReady = 'true';
}

// Picking a supplement while its share is 0 would change nothing, so it starts at 10%; picking None clears the share.
function syncSupplementShare(form) {
  const { supplement, share } = form.elements;
  if (!supplement || !share) return;
  const before = form.dataset.enSupplement ?? supplement.value;
  if (supplement.value !== before) {
    if (!supplement.value) share.value = '0';
    else if (!Number(share.value)) share.value = '10';
  }
  form.dataset.enSupplement = supplement.value;
}

function applyPreset(form, id, options) {
  const item = preset(id);
  if (!item) return false;
  const set = (name, value) => { if (form.elements[name]) form.elements[name].value = value; };
  if (item.species) set('species', item.species);
  set('base', item.base);
  set('supplement', item.supplement || '');
  set('share', Math.round(100 * item.share));
  set('treatment', item.treatment);
  set('spawn', Math.round(100 * item.spawn));
  refreshEnergyTool(form, options);
  return true;
}

// The suggestion's button: the slider takes the suggested rate (the input keeps it within its own range).
function setSpawnRate(form, percent) {
  const input = form.elements.spawn;
  if (!input || !Number.isFinite(percent)) return false;
  input.value = String(percent);
  refreshEnergyTool(form, { lead: `Spawn rate set to ${input.value}%.` });
  return true;
}

// The suggestion's buttons go away with the redraw, so focus moves to the suggestion's heading instead of the page.
function focusAdvice(page) {
  const title = page.querySelector('#en-advice-title');
  if (!title) return;
  title.focus({ preventScroll: true });
  title.scrollIntoView({ block: 'nearest' });
}

// Labels inside the tall bar that don't fit their block move to the legend.
function fitBlockLabels(page) {
  page.querySelectorAll('.en-block').forEach(block => {
    const label = block.querySelector('b');
    if (!label) return;
    block.classList.remove('is-tight');
    const tight = label.offsetWidth > block.clientWidth - 6;
    block.classList.toggle('is-tight', tight);
    const share = block.closest('figure')?.querySelector(`[data-en-share="${block.dataset.fate}"]`);
    if (share) share.hidden = !tight;
  });
}

function redraw(page) {
  if (!page.isConnected) return false;
  const form = page.querySelector('form[data-tool="energy"]');
  const recipe = form ? recipeFromForm(form) : defaultRecipe();
  const state = pageStates.get(page) ?? {};
  const choice = evidenceChoices.get(page);
  page.querySelectorAll('[data-en-plot]').forEach(plot => {
    const width = Math.round(plot.clientWidth);
    if (!width || plot.dataset.enDrawn === String(width)) return;
    hideTip(plot.closest('.en-chart'));
    plot.innerHTML = plotFor(plot.dataset.enPlot, recipe, width, state, choice);
    plot.dataset.enDrawn = String(width);
  });
  fitBlockLabels(page);
  return true;
}

// The filter keeps the same rows in the table and in the reported-against-modeled chart. With none left, the
// table hides and the chart says so.
function filterEvidence(form, page) {
  const choice = Object.fromEntries(new FormData(form));
  evidenceChoices.set(page, choice);
  const selection = evidenceSelection(choice);
  page.querySelectorAll('.en-evidence tbody tr[data-id]').forEach(row => { row.hidden = !selection.ids.has(row.dataset.id); });
  const table = page.querySelector('[data-en-table]');
  if (table) table.hidden = !selection.rows.length;
  const count = page.querySelector('[data-en-count]');
  if (count) count.textContent = selection.status;
  replaceOut(page, 'observed', observedFigure(selection.observed, { width: widthOf(page, 'observed') }));
}

/* Tooltips: hover and keyboard focus show the same lines; the first line is the value. */
function showLines(figure, lines, anchor, announce) {
  const tip = figure?.querySelector('.en-tip');
  if (!tip) return;
  const [first, ...rest] = lines.filter(Boolean);
  const strong = document.createElement('strong');
  strong.textContent = first ?? '';
  tip.replaceChildren(strong, ...rest.map(text => Object.assign(document.createElement('span'), { textContent: text })));
  tip.hidden = false;
  const box = figure.getBoundingClientRect();
  let left = anchor.x - box.left + 12, top = anchor.y - box.top - tip.offsetHeight - 12;
  if (top < 4) top = anchor.bottom - box.top + 12;
  left = Math.min(Math.max(left, 6), box.width - tip.offsetWidth - 6);
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
  if (announce) {
    const live = figure.querySelector('[data-en-live]');
    if (live) live.textContent = lines.filter(Boolean).join('. ');
  }
}

function showTip(mark, pointer, announce = false) {
  const figure = mark.closest('.en-chart');
  if (!figure) return;
  figure.querySelectorAll('.is-active').forEach(item => item.classList.remove('is-active'));
  mark.classList.add('is-active');
  const rect = mark.getBoundingClientRect();
  const anchor = pointer ? { x: pointer.x, y: pointer.y, bottom: pointer.y } : { x: rect.left + Math.min(rect.width / 2, 40), y: rect.top, bottom: rect.bottom };
  showLines(figure, mark.dataset.tip.split('|'), anchor, announce);
}

function hideTip(figure) {
  if (!figure) return;
  const tip = figure.querySelector('.en-tip');
  if (tip) tip.hidden = true;
  figure.querySelectorAll('.is-active').forEach(item => item.classList.remove('is-active'));
  const cross = figure.querySelector('.en-cross');
  if (cross) cross.setAttribute('visibility', 'hidden');
}

function moveCross(svg, index, announce, pointerY) {
  if (!crossData.has(svg)) crossData.set(svg, JSON.parse(svg.dataset.enCross));
  const data = crossData.get(svg);
  const i = Math.min(data.n - 1, Math.max(0, index));
  const x = data.x0 + (data.x1 - data.x0) * i / (data.n - 1);
  const line = svg.querySelector('.en-cross');
  line.setAttribute('x1', x);
  line.setAttribute('x2', x);
  line.setAttribute('visibility', 'visible');
  svg.dataset.enIndex = String(i);
  const rect = svg.getBoundingClientRect();
  const scale = rect.width / svg.viewBox.baseVal.width;
  const y = pointerY ?? rect.top + 24;
  showLines(svg.closest('.en-chart'), data.rows[i], { x: rect.left + x * scale, y, bottom: y }, announce);
}

const crossIndex = (svg, clientX) => {
  if (!crossData.has(svg)) crossData.set(svg, JSON.parse(svg.dataset.enCross));
  const data = crossData.get(svg);
  const rect = svg.getBoundingClientRect();
  const x = (clientX - rect.left) * svg.viewBox.baseVal.width / rect.width;
  return Math.round((x - data.x0) / (data.x1 - data.x0) * (data.n - 1));
};

export function initEnergyPage(root, state = {}) {
  const page = root.querySelector('.en-page');
  if (!page) return;
  pageStates.set(page, state);
  const form = page.querySelector('form[data-tool="energy"]');

  // The presets sit in the form; the suggestion's buttons sit in the results, which every change redraws.
  page.addEventListener('click', event => {
    const button = event.target.closest('[data-en-preset], [data-en-load], [data-en-set-spawn]');
    if (!button || !form) return;
    const { enPreset, enLoad, enSetSpawn } = button.dataset;
    if (enPreset) return applyPreset(form, enPreset);
    const loading = enLoad ? preset(enLoad) : null;
    const done = enLoad ? Boolean(loading) && applyPreset(form, enLoad, { lead: `Loaded ${plainName(loading)}.` }) : setSpawnRate(form, Number(enSetSpawn));
    if (done) focusAdvice(page);
  });
  page.addEventListener('input', event => {
    const filter = event.target.form;
    if (filter?.hasAttribute('data-en-filter')) filterEvidence(filter, page);
  });

  page.addEventListener('pointerover', event => {
    const mark = event.target.closest?.('[data-tip]');
    if (mark) showTip(mark, { x: event.clientX, y: event.clientY });
  });
  page.addEventListener('pointermove', event => {
    const svg = event.target.closest?.('[data-en-cross]');
    if (svg) return moveCross(svg, crossIndex(svg, event.clientX), false, event.clientY);
    const mark = event.target.closest?.('[data-tip]');
    if (mark) showTip(mark, { x: event.clientX, y: event.clientY });
  });
  page.addEventListener('pointerout', event => {
    const from = event.target.closest?.('[data-tip], [data-en-cross]');
    if (from && !from.contains(event.relatedTarget) && !from.closest('[data-en-nav]')?.matches(':focus')) hideTip(from.closest('.en-chart'));
  });

  // Keyboard: focus a chart, then the arrow keys step through its marks (or move the spawn crosshair).
  page.addEventListener('focusin', event => {
    const nav = event.target.closest?.('[data-en-nav]');
    if (!nav) return;
    if (nav.hasAttribute('data-en-cross')) {
      // Start at the explorer's spawn rate; the rates run 1%, 2% … so index = percent − 1.
      const spawn = form ? recipeFromForm(form).spawn : 0.05;
      return moveCross(nav, nav.dataset.enIndex ? Number(nav.dataset.enIndex) : Math.round(spawn * 100) - 1, false);
    }
    const marks = nav.querySelectorAll('[data-tip]');
    const i = Number(nav.dataset.enIndex ?? 0);
    nav.dataset.enIndex = String(i);
    if (marks[i]) showTip(marks[i], null, false);
  });
  page.addEventListener('focusout', event => {
    const nav = event.target.closest?.('[data-en-nav]');
    if (nav && !nav.contains(event.relatedTarget)) hideTip(nav.closest('.en-chart'));
  });
  page.addEventListener('keydown', event => {
    const nav = event.target.closest?.('[data-en-nav]');
    if (!nav) return;
    // In the pressure grid, up and down move a whole row.
    const cols = Number(nav.dataset.enCols || 1);
    const step = { ArrowRight: 1, ArrowDown: cols, ArrowLeft: -1, ArrowUp: -cols }[event.key];
    if (event.key === 'Escape') return hideTip(nav.closest('.en-chart'));
    if (!step && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    if (nav.hasAttribute('data-en-cross')) {
      const n = JSON.parse(nav.dataset.enCross).n;
      const now = Number(nav.dataset.enIndex ?? 0);
      return moveCross(nav, event.key === 'Home' ? 0 : event.key === 'End' ? n - 1 : now + step * (event.shiftKey ? 5 : 1), true);
    }
    const marks = [...nav.querySelectorAll('[data-tip]')];
    if (!marks.length) return;
    const now = Number(nav.dataset.enIndex ?? -1);
    const i = event.key === 'Home' ? 0 : event.key === 'End' ? marks.length - 1 : (now + step + marks.length) % marks.length;
    nav.dataset.enIndex = String(i);
    if (nav.scrollWidth > nav.clientWidth) marks[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    showTip(marks[i], null, true);
  });

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => { if (!redraw(page)) observer.disconnect(); });
    observer.observe(page);
  } else redraw(page);
}
