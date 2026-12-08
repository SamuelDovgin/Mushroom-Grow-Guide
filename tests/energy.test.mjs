import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { withDefaults } from '../journal.js';
import { sources } from '../content.js';
import { energySources } from '../sources-energy.js';
import {
  ingredients, species, treatments, presets, families, evidence, competitor, constants, trends, practiceRows, practiceCheck
} from '../energy-data.js';
import {
  simulate, mixOf, poolsOf, pressureBand, pressureDrivers, spawnCurve, pressureGrid, presetRecipe, fractionSum, evidenceProblems,
  recipeProblems, matchingPreset, spawnRates, beOn, opennessOf, ligninGuardOf
} from '../energy-model.js';
import { substrateEnergyPage, recipeOf, explorerOutputs, whyText, recipeWords, evidenceSelection } from '../substrate-energy.js';
import { observedFigure } from '../energy-charts.js';
import { sourcesPage } from '../sources-page.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const r = (base, treatment, spawn, supplement = '', share = 0, moisture) => ({ base, supplement, share, treatment, spawn, ...(moisture ? { moisture } : {}) });
const preset = id => presets.find(item => item.id === id);
const everyRecipe = () => presets.flatMap(item => Object.keys(species).map(id => presetRecipe(item, id)));

let rendered;
const renderPage = () => {
  if (rendered) return rendered;
  const state = withDefaults();
  state.grows.push({ id: 'g', name: 'O1 first fill', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Fruiting', started: '2026-12-01', harvests: [{ id: 'h', date: '2026-12-20', weight: 610 }] });
  return (rendered = substrateEnergyPage(state));
};
const textOf = html => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// Outputs of the reference model the data was fitted with, copied in so the site's model stays pinned to it.
// [name, species, recipe, BE, BE counting the grain's dry weight, days to colonize, pressure index, band,
// what limits the yield, what limits the mold food]. Tolerances: BE within 1 point, days within 0.1, pressure within 2.
const named = [
  ['oyster bucket (pellets, pour, 15%)', 'oyster', r('hardwood', 'pour', 0.15), 66, 55, 8.3, 46, 'low', 'nitrogen', 'energy'],
  ['lion bucket (pellets, pour, 20%)', 'lion', r('hardwood', 'pour', 0.2), 65, 52, 13.4, 80, 'low', 'energy', 'energy'],
  ['lion pellets pour 10%', 'lion', r('hardwood', 'pour', 0.1), 47, 42, 16.9, 85, 'low', 'energy', 'energy'],
  ['lion pellets pour 5%', 'lion', r('hardwood', 'pour', 0.05), 38, 36, 21.3, 96, 'low', 'energy', 'energy'],
  ['oyster pellets pour 5%', 'oyster', r('hardwood', 'pour', 0.05), 39, 37, 12, 54, 'low', 'nitrogen', 'energy'],
  ['shiitake pellets pour 10%', 'shiitake', r('hardwood', 'pour', 0.1), 63, 56, 30.5, 154, 'moderate', 'nitrogen', 'energy'],
  ['oyster straw soak 5%', 'oyster', r('straw', 'soak', 0.05), 77, 71, 12, 325, 'moderate', 'energy', 'energy'],
  ['oyster straw soak 10%', 'oyster', r('straw', 'soak', 0.1), 90, 77, 9.5, 249, 'moderate', 'energy', 'energy'],
  ['oyster straw lime 10%', 'oyster', r('straw', 'lime', 0.1), 92, 79, 9.5, 260, 'moderate', 'energy', 'energy'],
  ['oyster straw none 5%', 'oyster', r('straw', 'none', 0.05), 84, 78, 12, 1464, 'very-high', 'energy', 'energy'],
  ['lion straw soak 5%', 'lion', r('straw', 'soak', 0.05), 63, 58, 21.3, 578, 'high', 'energy', 'energy'],
  ['lion straw soak 20%', 'lion', r('straw', 'soak', 0.2), 99, 74, 13.4, 331, 'moderate', 'energy', 'energy'],
  ['lion straw sterile 3%', 'lion', r('straw', 'sterile', 0.03), 65, 62, 25.3, 63, 'low', 'energy', 'energy'],
  ['lion oak sterile 3% (68% moisture)', 'lion', r('hardwood', 'sterile', 0.03, '', 0, 68), 36, 34, 25.3, 9, 'low', 'energy', 'energy'],
  ['shiitake straw soak 7%', 'shiitake', r('straw', 'soak', 0.07), 82, 74, 34.3, 917, 'very-high', 'energy', 'energy'],
  ['oyster sawdust+20% bran sterile 5%', 'oyster', r('hardwood', 'sterile', 0.05, 'bran', 0.2), 71, 66, 12, 17, 'low', 'energy', 'energy'],
  ['lion sawdust+20% bran sterile 5%', 'lion', r('hardwood', 'sterile', 0.05, 'bran', 0.2), 56, 52, 21.3, 30, 'low', 'energy', 'energy'],
  ['shiitake sawdust+20% bran sterile 5%', 'shiitake', r('hardwood', 'sterile', 0.05, 'bran', 0.2), 77, 72, 38.4, 54, 'low', 'energy', 'energy'],
  ['oyster sawdust+20% bran pour 5%', 'oyster', r('hardwood', 'pour', 0.05, 'bran', 0.2), 71, 66, 12, 210, 'moderate', 'energy', 'energy'],
  ['lion sawdust+20% bran pour 5%', 'lion', r('hardwood', 'pour', 0.05, 'bran', 0.2), 56, 52, 21.3, 373, 'moderate', 'energy', 'energy'],
  ['oyster masters sterile 5%', 'oyster', r('hardwood', 'sterile', 0.05, 'soyhulls', 0.5), 91, 85, 12, 31, 'low', 'energy', 'energy'],
  ['lion masters sterile 5%', 'lion', r('hardwood', 'sterile', 0.05, 'soyhulls', 0.5), 74, 70, 21.3, 55, 'low', 'energy', 'energy'],
  ['shiitake masters sterile 5%', 'shiitake', r('hardwood', 'sterile', 0.05, 'soyhulls', 0.5), 93, 88, 38.4, 99, 'low', 'energy', 'energy'],
  ['oyster masters pour 5%', 'oyster', r('hardwood', 'pour', 0.05, 'soyhulls', 0.5), 91, 85, 12, 387, 'moderate', 'energy', 'energy'],
  ['oyster coir pour 5%', 'oyster', r('coir', 'pour', 0.05), 25, 23, 12, 43, 'low', 'energy', 'energy'],
  ['oyster coir pour 10%', 'oyster', r('coir', 'pour', 0.1), 45, 36, 9.5, 44, 'low', 'energy', 'energy'],
  ['oyster coir pour 20%', 'oyster', r('coir', 'pour', 0.2), 83, 56, 7.6, 47, 'low', 'energy', 'energy'],
  ['oyster coir pour 30%', 'oyster', r('coir', 'pour', 0.3), 122, 70, 6.6, 49, 'low', 'energy', 'energy'],
  ['oyster coir pour 50%', 'oyster', r('coir', 'pour', 0.5), 199, 88, 5.6, 50, 'low', 'energy', 'energy'],
  ['oyster cardboard soak 10%', 'oyster', r('cardboard', 'soak', 0.1), 45, 38, 9.5, 64, 'low', 'nitrogen', 'nitrogen']
];

test('energy model: reproduces the reference model on 30 named recipes', () => {
  assert.equal(named.length, 30);
  for (const [name, speciesId, recipe, be, beTotal, days, pressure, band, limit, moldLimit] of named) {
    const result = simulate({ ...recipe, species: speciesId });
    assert.ok(Math.abs(result.be - be) <= 1, `${name}: BE ${result.be.toFixed(1)}, expected ${be}`);
    assert.ok(Math.abs(beOn(result, 'total') - beTotal) <= 1, `${name}: BE counting the grain ${beOn(result, 'total').toFixed(1)}, expected ${beTotal}`);
    assert.ok(Math.abs(result.days - days) <= 0.1, `${name}: ${result.days.toFixed(2)} days, expected ${days}`);
    assert.ok(Math.abs(result.pressure - pressure) <= 2, `${name}: pressure ${result.pressure.toFixed(1)}, expected ${pressure}`);
    assert.equal(result.band.id, band, `${name}: band`);
    assert.equal(result.limit, limit, `${name}: yield limit`);
    assert.equal(result.moldLimit, moldLimit, `${name}: mold food limit`);
  }
});

// The same reference run on every published result that names a recipe: [row id, modeled BE on dry bulk, days,
// pressure index, whether the reported BE falls inside the model's ±30% band on the study's basis].
const published = [
  ['shrestha2021-steam', 80, 13.9, 431, true], ['shrestha2021-hot-water', 72, 13.9, 383, true],
  ['aboufayssal2020-straw', 84, 12, 366, true], ['miskiewicz2025-straw', 84, 12, 29, false],
  ['miskiewicz2025-bran', 101, 12, 40, false], ['girmay2016-straw', 79, 14.2, 35, false],
  ['girmay2016-paper', 24, 14.2, 9, false], ['girmay2016-sawdust', 34, 14.2, 5, false],
  ['crosby2017-lime', 92, 9.5, 260, false], ['crosby2017-hot-water', 90, 9.5, 249, false],
  ['mejia2013-hot-water', 77, 12, 325, true], ['debonis2026-straw', 82, 14.2, 37, true],
  ['mkhize2017-plain', 77, 16.3, 510, true], ['mkhize2017-bran12', 84, 16.3, 588, false],
  ['mkhize2017-bran20', 88, 16.3, 640, false], ['zervakis2013-oyster', 82, 14.2, 38, true],
  ['lorenzana2023-oyster', 93, 12, 35, true], ['grimm2024-autoclave', 75, 19, 48, true],
  ['grimm2024-hot-water', 65, 19, 532, true], ['grimm2024-lime', 70, 19, 555, true],
  ['grimm2024-untreated', 75, 19, 2400, false], ['guzman2026-oyster-dark', 66, 12, 14, false],
  ['guzman2026-oyster-blue', 66, 12, 14, true], ['ukii2026-sawdust', 65, 16.3, 23, true],
  ['tesfay2020-paper', 27, 12, 71, false], ['atila2019-lion-oak', 36, 25.3, 9, true],
  ['atila2019-lion-poplar', 36, 25.3, 9, true], ['atila2019-lion-straw', 65, 25.3, 63, false],
  ['guzman2026-lion-dark', 51, 21.3, 24, false], ['guzman2026-lion-blue', 51, 21.3, 24, true],
  ['chutimanukul2023-rubber', 50, 29, 41, true], ['lu2025-sawdust', 56, 21.3, 30, false],
  ['lu2024-wood', 56, 21.3, 30, false], ['lu2024-straw', 81, 21.3, 65, true],
  ['lorenzana2023-lion', 78, 21.3, 62, false], ['atila2019-shiitake-oak', 39, 45.5, 15, true],
  ['guzman2026-shiitake-dark', 73, 38.4, 44, true], ['guzman2026-shiitake-blue', 73, 38.4, 44, true],
  ['royse2007-oak', 98, 38.4, 110, true], ['royse2007-straw16', 98, 38.4, 110, true],
  ['gaitan2014-straw', 78, 38.4, 1041, true], ['zied2023-straw', 77, 52.1, 1631, true],
  ['lorenzana2023-shiitake', 92, 38.4, 111, false]
];

test('energy evidence: the model reproduces the reference run on every published recipe', () => {
  const runnable = evidence.filter(row => row.recipe && row.basis !== 'wet');
  assert.deepEqual(runnable.map(row => row.id).sort(), published.map(([id]) => id).sort());
  for (const [id, be, days, pressure, inBand] of published) {
    const row = evidence.find(item => item.id === id);
    const result = simulate({ ...row.recipe, species: row.species });
    assert.ok(Math.abs(result.be - be) <= 1, `${id}: BE ${result.be.toFixed(1)}, expected ${be}`);
    assert.ok(Math.abs(result.days - days) <= 0.1, `${id}: ${result.days.toFixed(2)} days, expected ${days}`);
    assert.ok(Math.abs(result.pressure - pressure) <= 2, `${id}: pressure ${result.pressure.toFixed(1)}, expected ${pressure}`);
    const model = beOn(result, row.basis || 'bulk');
    const [low, high] = row.beRange ?? [row.be, row.be];
    assert.equal(high >= model * (1 - constants.yieldBand) && low <= model * (1 + constants.yieldBand), inBand, `${id}: inside the band`);
  }
  const hits = published.filter(item => item[4]).length;
  assert.match(textOf(renderPage()), new RegExp(`band for ${hits} of the ${published.length} results it can be run on, and 14 of the ${published.length - hits} misses are the model running high`));
});

test('energy model: three species, and pressure is mold food times survivors times days', () => {
  assert.deepEqual(Object.keys(species), ['oyster', 'lion', 'shiitake']);
  for (const [id, item] of Object.entries(species)) assert.ok(!('hold' in item), `${id} still has hold`);
  const reference = simulate(presetRecipe(preset('oyster-bucket')));
  for (const recipe of everyRecipe()) {
    const result = simulate(recipe);
    assert.ok(Math.abs(result.pressure - result.moldPer100g * result.survive * result.days) < 1e-9);
    assert.deepEqual(pressureDrivers(result, reference).factors.map(factor => factor.id), ['food', 'survivors', 'time']);
  }
});

test('energy model: the lignin guard opens all locked fiber except coir’s', () => {
  for (const id of ['hardwood', 'straw', 'cardboard', 'soyhulls', 'bran', 'rye']) assert.equal(opennessOf(ingredients[id]), 1, id);
  const coir = opennessOf(ingredients.coir);
  assert.ok(Math.abs(coir - 0.12) < 0.005, `coir openness ${coir}`);
  assert.ok(ligninGuardOf(ingredients.coir) > 0.6);
  for (const id of Object.keys(species)) {
    const part = simulate({ species: id, base: 'coir', treatment: 'pour', spawn: 0.2 }).parts.find(item => item.id === 'coir');
    assert.ok(Math.abs(part.reachBy.locked - part.pools.locked * species[id].access.locked * coir) < 1e-9, id);
  }
});

test('energy model: nitrogen caps the mold food on cardboard and not on straw', () => {
  for (const id of Object.keys(species)) {
    const cardboard = simulate(presetRecipe(preset('cardboard'), id));
    assert.equal(cardboard.moldLimit, 'nitrogen', `cardboard ${id}`);
    assert.ok(cardboard.moldFood < cardboard.moldEnergy);
    assert.ok(Math.abs(cardboard.moldFood - cardboard.moldN * constants.moldKcalPerGramN) < 1e-9);
    for (const straw of ['straw-soak', 'straw-lime'].map(item => simulate(presetRecipe(preset(item), id)))) {
      assert.equal(straw.moldLimit, 'energy', `straw ${id}`);
      assert.equal(straw.moldFood, straw.moldEnergy);
    }
  }
});

test('energy model: a drained soak carries off the bulk’s nitrogen, a pour keeps it, and the grain keeps its own', () => {
  const bulkN = result => result.parts.filter(part => part.role !== 'grain').reduce((sum, part) => sum + part.n, 0);
  const grainN = result => result.parts.find(part => part.role === 'grain').n;
  for (const base of ['straw', 'hardwood', 'cardboard']) {
    const [kept, poured, soaked, limed] = ['sterile', 'pour', 'soak', 'lime'].map(treatment => simulate({ species: 'oyster', base, treatment, spawn: 0.05 }));
    assert.equal(poured.n, kept.n, `${base} pour`);
    assert.ok(soaked.n < kept.n && limed.n < kept.n, `${base} drained`);
    assert.ok(Math.abs(bulkN(soaked) - (1 - treatments.soak.leach) * bulkN(kept)) < 1e-9, `${base} soak`);
    assert.ok(Math.abs(bulkN(limed) - (1 - treatments.lime.leach) * bulkN(kept)) < 1e-9, `${base} lime`);
    assert.equal(grainN(soaked), grainN(kept), `${base} grain`);
  }
});

test('energy model: yields stay finite and non-negative from 1% to 50% spawn', () => {
  for (const recipe of everyRecipe()) for (const spawn of [0.01, 0.5]) {
    const result = simulate({ ...recipe, spawn });
    for (const key of ['yield', 'yieldLow', 'yieldHigh', 'be', 'days', 'pressure', 'reach', 'gross', 'moldFood', 'moldPer100g']) {
      assert.ok(Number.isFinite(result[key]) && result[key] >= 0, `${key} at ${spawn} spawn`);
    }
    assert.ok(result.privateShare >= 0 && result.privateShare <= 1);
  }
});

test('energy model: more spawn shortens colonizing and raises the grain’s share', () => {
  for (const family of families.filter(item => item.recipe)) for (const id of Object.keys(species)) {
    const [low, high] = [0.05, 0.3].map(spawn => simulate({ ...family.recipe, species: id, spawn }));
    assert.ok(high.days < low.days, `${family.id} ${id} days`);
    assert.ok(high.grainReachShare > low.grainReachShare && high.grainNShare > low.grainNShare, `${family.id} ${id} grain share`);
  }
  const curve = spawnCurve({ ...families[0].recipe, species: 'oyster' });
  assert.equal(curve.length, spawnRates.length);
  assert.ok(curve.every((point, i) => !i || point.days < curve[i - 1].days));
});

test('energy model: sterilizing lowers pressure without changing yield', () => {
  for (const recipe of everyRecipe().filter(item => item.treatment === 'pour')) {
    const [poured, sterile] = [recipe, { ...recipe, treatment: 'sterile' }].map(item => simulate(item));
    assert.ok(sterile.pressure < poured.pressure);
    assert.equal(sterile.yield, poured.yield);
  }
});

test('energy model: lion’s mane on pasteurized straw scores a higher band than pearl oyster', () => {
  const [oyster, lion] = ['oyster', 'lion'].map(id => simulate(presetRecipe(preset('straw-soak'), id)));
  assert.ok(lion.band.index > oyster.band.index, `${lion.band.label} against ${oyster.band.label}`);
});

test('energy model: pressure bands, fates and the mix add up', () => {
  assert.deepEqual([119, 120, 449, 450, 899, 900, 1e6].map(value => pressureBand(value).id), ['low', 'moderate', 'moderate', 'high', 'high', 'very-high', 'very-high']);
  for (const recipe of everyRecipe()) {
    const result = simulate(recipe);
    assert.equal(result.band.id, pressureBand(Math.round(result.pressure)).id);
    assert.ok(Math.abs(result.fates.reduce((sum, fate) => sum + fate.share, 0) - 1) < 1e-9);
    assert.ok(Math.abs(result.sources.reduce((sum, part) => sum + part.reachShare, 0) - 1) < 1e-9);
  }
  const mix = mixOf({ base: 'hardwood', treatment: 'pour', spawn: 0.15, moisture: 60 });
  assert.equal(Math.round(mix.hydratedG), 2500);
  assert.equal(Math.round(mix.wetSpawnG), 375);
  assert.equal(mix.grainDryG, 375 * (1 - ingredients.rye.moisture / 100));
});

test('energy model: the harvest fate is the energy in the modeled yield', () => {
  const harvestOf = result => result.fates.find(fate => fate.id === 'harvest').kcal;
  const inYield = result => result.yield * (result.species.fruit.dm / 100) * result.species.fruit.kcalDry;
  // Nitrogen-limited: the mushrooms hold less than the energy a crop could put into them.
  for (const id of ['oyster-bucket', 'cardboard']) {
    const result = simulate(presetRecipe(preset(id), 'oyster'));
    assert.equal(result.limit, 'nitrogen', id);
    assert.ok(Math.abs(harvestOf(result) - inYield(result)) < 1e-6, id);
    assert.ok(harvestOf(result) < result.species.eta * result.reach, id);
  }
  for (const recipe of everyRecipe()) {
    const result = simulate(recipe);
    const label = `${recipe.species} on ${recipe.base}`;
    assert.ok(Math.abs(result.fates.reduce((sum, fate) => sum + fate.kcal, 0) - result.gross) < 1e-6, label);
    assert.ok(result.fates.every(fate => fate.kcal >= 0), label);
    assert.ok(Math.abs(harvestOf(result) - inYield(result)) < 1e-6, label);
    // Energy-limited: the harvest is all the energy the crop could put into mushrooms.
    if (result.limit === 'energy') assert.ok(Math.abs(harvestOf(result) - result.species.eta * result.reach) < 1e-6, label);
  }
});

test('energy data: measured gross energy is close across feeds, and the pools account for it', () => {
  const measured = Object.values(ingredients).filter(item => item.grossMeasured);
  assert.equal(measured.length, 5);
  const values = measured.map(item => item.grossMeasured);
  assert.ok(Math.max(...values) / Math.min(...values) < 1.15);
  for (const item of measured) {
    // kcal per 100 g against kcal per g: the quotient is a percent.
    const share = Math.round(poolsOf(item).gross / item.grossMeasured);
    assert.ok(share >= 93 && share <= 101, `${item.name}: the pools hold ${share}% of the measured gross energy`);
  }
  for (const item of Object.values(ingredients)) {
    const { gross } = poolsOf(item);
    assert.ok(gross > 380 && gross < 500, `${item.name} holds ${gross} kcal per 100 g`);
  }
});

test('energy data: open food plus easy fiber sits within five points of the energy ruminants digest', () => {
  const fed = Object.entries(ingredients).filter(([, item]) => item.digestible != null);
  assert.deepEqual(fed.map(([id]) => id).sort(), ['bran', 'rye', 'soyhulls', 'straw']);
  for (const [id, item] of fed) {
    const pools = poolsOf(item);
    const share = 100 * (pools.open + pools.easy) / pools.gross;
    assert.ok(Math.abs(share - item.digestible) <= 5, `${id}: ${share.toFixed(1)}% against ${item.digestible}%`);
    assert.ok(item.note.includes(`${item.digestible}% of`), `${id}: the note gives ${item.digestible}%`);
  }
  const { straw, bran, soyhulls, rye } = ingredients;
  const text = textOf(renderPage());
  assert.ok(text.includes(`it digests ${straw.digestible}% of the energy in wheat straw, ${bran.digestible}% in wheat bran, ${soyhulls.digestible}% in soy hulls and ${rye.digestible}% in rye grain.`));
  assert.ok(text.includes('open food plus easy fiber is set close to it (within five points)'));
});

test('energy data: composition adds up, every source exists, and every recipe runs as written', () => {
  // Cardboard's table gives cellulose, lignin and ash only, so its parts come to about 88%.
  for (const [id, item] of Object.entries(ingredients)) {
    const sum = fractionSum(item);
    assert.ok(sum >= 85 && sum <= 101, `${id} sums to ${sum}`);
  }
  const keys = [];
  for (const [id, item] of [...Object.entries(ingredients), ...Object.entries(species), ['competitor', competitor]]) {
    assert.ok(Array.isArray(item.sources) && item.sources.length && Array.isArray(item.assumed), `${id} has sources and assumed`);
    for (const field of item.assumed) assert.ok(field in item, `${id} assumes ${field}`);
    keys.push(...item.sources);
  }
  for (const item of presets) keys.push(...item.practiceSources);
  for (const row of trends) keys.push(...row.at(-1));
  for (const row of practiceRows) keys.push(...row.at(-1));
  for (const row of practiceCheck) keys.push(...row.at(-1));
  for (const key of keys) assert.ok(Object.hasOwn(sources, key), `unknown source key ${key}`);
  assert.deepEqual(Object.keys(competitor.access), ['open', 'easy', 'locked']);
  for (const item of [...presets, ...families.filter(family => family.recipe).map(family => ({ id: family.id, ...family.recipe, usedBy: [] }))]) {
    assert.deepEqual(recipeProblems(item), [], item.id);
    assert.ok(!item.species || species[item.species], `${item.id} species`);
    assert.ok(item.usedBy.every(id => species[id]), `${item.id} usedBy`);
  }
  for (const [id, recipe] of practiceCheck) {
    assert.ok(species[id]);
    assert.deepEqual(recipeProblems(recipe), []);
  }
  assert.equal(preset('oyster-bucket').spawn, R.bucketPlan.oyster.spawnPercent / 100);
  assert.equal(preset('lion-bucket').spawn, R.bucketPlan.lion.spawnPercent / 100);
});

test('energy evidence: every row passes the schema and cites a known source', () => {
  assert.equal(evidence.length, 51);
  assert.deepEqual(evidenceProblems(evidence), []);
  assert.deepEqual(evidenceProblems(evidence, undefined, { sources }), []);
  const ids = evidence.map(row => row.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
  for (const row of evidence) assert.ok(Object.hasOwn(sources, row.source), `${row.id} cites ${row.source}`);
});

test('energy evidence: bad rows are caught', () => {
  const good = { id: 'x1', species: 'oyster', family: 'straw', substrate: 'Wheat straw', recipe: r('straw', 'soak', 0.05), be: 80, beRange: [70, 90], basis: 'wet', flushes: 2, contamination: '', kind: 'study', source: 'enInlStraw', note: '' };
  assert.deepEqual(evidenceProblems([good], undefined, { sources }), []);
  const bad = {
    ...good, id: 'X 2', species: 'paddy', family: 'sand', be: 900, beRange: [10, 20], basis: 'dry', kind: 'blog', source: 'nowhere',
    recipe: { base: 'bran', supplement: 'straw', share: 0.7, treatment: 'boil', spawn: 0.9, moisture: 120 }
  };
  const problems = evidenceProblems([good, { ...good }, bad], undefined, { sources });
  assert.equal(problems.filter(problem => problem.startsWith('x1:')).length, 1);
  assert.equal(problems.filter(problem => problem.startsWith('X 2:')).length, 14);
  assert.equal(problems.length, 15);
  assert.equal(evidenceProblems([bad]).length, 13);
});

test('energy evidence: the filter keeps the same rows in the table and the chart', () => {
  const runnable = rows => rows.filter(row => row.recipe && row.basis !== 'wet').length;
  for (const choice of [undefined, {}, { species: '', kind: '' }]) {
    const all = evidenceSelection(choice);
    assert.equal(all.rows.length, 51);
    assert.equal(all.status, 'Showing all 51 results.');
    assert.equal(all.observed.points.length, 43);
  }
  for (const [choice, count] of [[{ species: 'lion' }, 13], [{ species: 'shiitake' }, 9], [{ kind: 'grower' }, 2]]) {
    const selection = evidenceSelection(choice);
    const label = JSON.stringify(choice);
    assert.equal(selection.rows.length, count, label);
    assert.equal(selection.status, `Showing ${count} of 51 results.`, label);
    assert.ok(selection.rows.every(row => (!choice.species || row.species === choice.species) && (!choice.kind || row.kind === choice.kind)), label);
    assert.deepEqual([...selection.ids], selection.rows.map(row => row.id), label);
    // The chart and its table twin hold one entry for each kept row the model can run, and no others.
    const figure = observedFigure(selection.observed);
    assert.equal(selection.observed.points.length, runnable(selection.rows), label);
    assert.equal(figure.match(/class="en-dot is-evidence"/g)?.length, runnable(selection.rows), label);
    assert.equal(figure.match(/<tr><th scope="row">/g)?.length, runnable(selection.rows), label);
  }
  const none = evidenceSelection({ species: 'shiitake', kind: 'grower' });
  assert.equal(none.rows.length, 0);
  assert.equal(none.status, 'No results match these filters.');
  const empty = observedFigure(none.observed);
  assert.doesNotMatch(empty, /<svg class="en-svg"/);
  assert.match(empty, /<p class="en-empty-plot">No results match these filters\.<\/p>/);
  // The page starts unfiltered, every row carries the id the filter hides it by, and the chart sits in a box it can redraw.
  const page = renderPage();
  assert.match(page, /<p class="help" data-en-count role="status">Showing all 51 results\.<\/p>/);
  assert.equal(page.match(/<tr data-id="/g)?.length, 51);
  assert.match(page, /data-en-table>/);
  assert.match(page, /<div data-en-out="observed"><figure class="en-chart en-observed" id="en-fig-observed"/);
});

test('energy page: renders every section, chart and table twin without bad text', () => {
  const page = renderPage();
  for (const bad of ['PROVISIONAL', 'Working draft', 'Not yet checked', 'Holds ground', 'undefined', 'NaN', '[object Object]', 'Invalid Date']) {
    assert.ok(!page.includes(bad), `shows ${bad}`);
  }
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
  for (const anchor of ['idea', 'explorer', 'locks', 'species', 'race', 'spawn', 'practice', 'trends', 'evidence', 'buckets', 'limits']) {
    assert.ok(ids.includes('energy-' + anchor), anchor);
    assert.match(page, new RegExp(`href="#substrate-energy/${anchor}"`));
  }
  const figures = [...page.matchAll(/<figure class="en-chart[^"]*" id="([^"]+)"[\s\S]*?<\/figure>/g)];
  assert.deepEqual(figures.map(([, id]) => id).sort(), ['en-fig-buckets', 'en-fig-fates', 'en-fig-grid', 'en-fig-locks', 'en-fig-observed', 'en-fig-race', 'en-fig-sources', 'en-fig-spawn', 'en-fig-strip']);
  for (const [figure, id] of figures) {
    assert.match(figure, /<details class="en-twin"><summary>Show as a table<\/summary>/, id);
    assert.match(figure, /role="(img|region)" aria-label="[^"]{20,}"/, id);
  }
  assert.match(page, /<form class="panel en-form" data-tool="energy"/);
  assert.match(page, /aria-pressed="true">Your oyster bucket</);
  assert.match(page, /not a chance of failure/);
  for (const [phrase] of textOf(page).matchAll(/\b\w+ \w+ probabilit/gi)) assert.match(phrase, /^not a /i, `the index reads as a probability: ${phrase}`);
  const html = text => text.replaceAll('&', '&amp;');
  for (const [name, latin, feeds] of trends) assert.ok(page.includes(latin) && page.includes(html(feeds)), `trends row ${name}`);
  for (const [who, , , , , reason] of practiceRows) assert.ok(page.includes(html(reason)), `practice row ${who}`);
  const [low, high] = R.bucketPlan.oyster.totalG;
  assert.ok(page.includes(`${new Intl.NumberFormat('en-US').format(low)}–${new Intl.NumberFormat('en-US').format(high)} g`));
  assert.match(page, /610 \(O1\)/);
});

test('energy page: keeps US spelling and none of the wording the notes did not support', () => {
  const text = textOf(renderPage());
  assert.doesNotMatch(text, /modell(ed|ing)/i);
  const unsupported = [
    'fruited in the dark', 'five species ran', 'burns hottest', 'which is why wood tops the list', '% of the lignin', '% of bags',
    'level on contamination', 'ordinary rate', 'ordinary spawn rate', 'highest plain-straw result', 'reasons given are always', 'every guide says',
    'cheap method', 'are not in feed tables'
  ];
  for (const phrase of unsupported) assert.ok(!text.includes(phrase), `still says “${phrase}”`);
});

test('energy page: cites every energy source', () => {
  const page = renderPage();
  assert.ok(Object.keys(energySources).length >= 49);
  for (const [key, [, url]] of Object.entries(energySources)) {
    assert.ok(page.includes(url) || page.includes(url.replaceAll('&', '&amp;')), `${key} is not cited on the page`);
  }
});

test('energy page: the practice check’s summary matches the model', () => {
  const rows = practiceCheck.map(([speciesId, recipe]) => ({ speciesId, recipe, result: simulate({ ...recipe, species: speciesId }) }));
  // "The index ranks sterile mixes lowest, plain pellets low, …"
  for (const id of Object.keys(species)) {
    const own = rows.filter(row => row.speciesId === id);
    const sterile = own.filter(row => row.recipe.treatment === 'sterile');
    assert.ok(sterile.length && sterile.every(row => row.result.pressure === Math.min(...own.map(item => item.result.pressure))), `${id} sterile lowest`);
  }
  for (const row of rows.filter(item => item.recipe.base === 'hardwood' && !item.recipe.supplement)) assert.equal(row.result.band.id, 'low');
  // "… pasteurized straw moderate for oyster and high to very high for the slower species, and untreated straw very high"
  for (const row of rows.filter(item => item.recipe.base === 'straw' && item.recipe.treatment === 'soak')) {
    if (row.speciesId === 'oyster') assert.equal(row.result.band.id, 'moderate');
    else assert.ok(['high', 'very-high'].includes(row.result.band.id), row.speciesId);
  }
  assert.equal(rows.find(row => row.recipe.treatment === 'none').result.band.id, 'very-high');
  // "It does not separate pasteurized bran and sawdust from pasteurized straw for oyster (both moderate)"
  assert.equal(rows.find(row => row.speciesId === 'oyster' && row.recipe.supplement === 'bran' && row.recipe.treatment === 'pour').result.band.id, 'moderate');
  assert.match(renderPage(), /The index ranks sterile mixes lowest, plain pellets low, pasteurized straw moderate for oyster/);
});

test('energy page: the form’s percents become the model’s shares, and the outputs follow the species', () => {
  const recipe = recipeOf({ species: 'lion', base: 'hardwood', supplement: '', share: '20', treatment: 'pour', spawn: '20' });
  assert.equal(recipe.share, 0);
  assert.equal(recipe.spawn, 0.2);
  assert.equal(recipe.moisture, 100 * R.bucketPlan.waterG / (R.bucketPlan.pelletsG + R.bucketPlan.waterG));
  assert.equal(matchingPreset(recipe)?.id, 'lion-bucket');
  const mixed = recipeOf({ species: 'shiitake', base: 'hardwood', supplement: 'bran', share: '20', treatment: 'sterile', spawn: '5' });
  assert.equal(mixed.share, 0.2);
  assert.equal(mixed.moisture, null);
  const outputs = explorerOutputs(recipe, { race: 360, spawn: 360, strip: 360 });
  assert.match(outputs.race, /for lion’s mane/);
  assert.match(outputs.spawn, /viewBox="0 0 360 /);
  const lion = whyText(simulate(recipe));
  assert.match(lion, /Yield is limited by energy/);
  assert.match(lion, /Pressure is low/);
  const reference = whyText(simulate(presetRecipe(presets[0])));
  assert.match(reference, /Yield is limited by nitrogen/);
  assert.match(reference, /This is the reference/);
});

test('energy grid: one row per preset, one cell per species', () => {
  const grid = pressureGrid();
  assert.equal(grid.length, presets.length);
  for (const row of grid) assert.deepEqual(row.cells.map(cell => cell.species), Object.keys(species));
});

test('energy page: the explorer’s words match its numbers', () => {
  const bucket = presetRecipe(preset('oyster-bucket'));
  const reference = simulate(bucket);
  const results = explorerOutputs(bucket).results;
  // The nitrogen limit counts per kilogram of dry bulk, like the yield; the ingredient totals count per kilogram of dry mix.
  assert.ok(results.includes(`The mix holds about ${reference.n.toFixed(1)} g of nitrogen for each kilogram of dry bulk`));
  assert.match(results, /<span>[\d,]+ kcal per kg of dry mix<\/span>/);
  assert.match(results, /<span>\d+\.\d g per kg of dry mix<\/span>/);
  assert.match(results, /BE about 66% \(55% counting the grain\) · limited by nitrogen/);
  const why = (id, speciesId) => textOf(whyText(simulate(presetRecipe(preset(id), speciesId)), reference));
  // About level: the factors are set side by side. Lower: the one that lowers it leads.
  assert.match(why('coir-grain', 'oyster'), /Pressure is low , about the same as your oyster bucket’s: molds can reach about 1\.3 times as much food in each 100 g, but it colonizes faster, in about 7 days\./);
  assert.match(why('masters', 'oyster'), /about 67% of your oyster bucket’s, mostly because the treatment leaves about 8% as many competitors alive, though molds/);
  assert.match(why('straw-soak', 'lion'), /about 13 times your oyster bucket’s, mostly because molds can reach/);
  // "Few growers use it" only where growers pair the recipe with some other species.
  const cardboard = why('cardboard', 'oyster');
  assert.ok(cardboard.includes('No trial of cardboard itself was found.'));
  assert.doesNotMatch(cardboard, /Few growers use it/);
  assert.doesNotMatch(why('coir-grain', 'lion'), /Few growers use it/);
  assert.match(why('straw-soak', 'lion'), /Few growers use it for lion’s mane\./);
  assert.ok(pressureGrid().find(row => row.preset.id === 'cardboard').cells.every(cell => !cell.used));
});

test('energy page: recipe words, treatment names and the bucket comparisons', () => {
  assert.equal(recipeWords(r('straw', 'none', 0.05)), 'Straw, untreated, 5% spawn');
  assert.equal(recipeWords(r('straw', 'soak', 0.0125)), 'Straw, hot soak, 1.25% spawn');
  assert.equal(recipeWords(r('hardwood', 'sterile', 0.032, 'bran', 0.2)), 'Hardwood + 20% bran, sterilized, 3.2% spawn');
  const page = renderPage();
  for (const name of ['Boiling pour, nothing drained', 'Lime soak, then drained']) assert.ok(page.includes(`>${name}</option>`), name);
  for (const old of ['Boiling water poured on', 'Hydrated-lime soak']) assert.ok(!page.includes(old), old);
  const text = textOf(page);
  assert.ok(text.includes('Your oyster bucket’s 15% sits just under that, and your lion’s mane bucket’s 20% just over it.'));
  assert.ok(text.includes('it is 70%, about what plain straw gives counted the same way (71% hot-soaked at 5% spawn).'));
});

test('energy page: every miss falls in one group, and the groups add up', () => {
  const page = renderPage();
  const groups = [...page.matchAll(/<strong>([^<]+), (\d+) (?:miss|misses)\.<\/strong>/g)].map(([, title, count]) => [title, Number(count)]);
  const total = Number(textOf(page).match(/of the (\d+) misses are the model running high/)[1]);
  assert.equal(total, 18);
  assert.equal(groups.reduce((sum, [, count]) => sum + count, 0), total);
  assert.deepEqual(Object.fromEntries(groups), {
    'Light': 2, 'Strain': 2, 'Lion’s mane on straw': 2, 'Flushes counted': 4, 'Bags lost to mold': 3, 'A supplement overshoot': 2,
    'Paper run as cardboard': 2, 'Not explained': 1
  });
  assert.deepEqual(groups.slice(-2).map(([title]) => title), ['Paper run as cardboard', 'Not explained']);
  assert.ok(textOf(page).includes('both paper trials are run as cardboard: one misses high (27% modeled, 17.9% reported) and one low (24% modeled, 34.2% reported).'));
});

test('sources page: no energy source is labeled a seller', () => {
  const page = sourcesPage();
  for (const key of Object.keys(energySources)) {
    const kind = page.match(new RegExp(`<li id="src-key-${key}"><span class="src-kind" data-kind="([a-z]+)"`))?.[1];
    assert.ok(kind, `${key} is listed`);
    assert.notEqual(kind, 'seller', `${key} is labeled a seller`);
  }
});
