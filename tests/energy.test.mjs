import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { withDefaults } from '../journal.js';
import { sources } from '../content.js';
import { energySources } from '../sources-energy.js';
import {
  ingredients, species, treatments, presets, families, evidence, competitor, constants, trends, practiceRows, practiceCheck, spawnGuides
} from '../energy-data.js';
import {
  simulate, mixOf, poolsOf, pressureBand, pressureDrivers, spawnCurve, pressureGrid, presetRecipe, fractionSum, evidenceProblems,
  recipeProblems, matchingPreset, spawnRates, beOn, opennessOf, ligninGuardOf, spawnAdvice, spawnStandards, bestRecipes, spawnGuidance,
  treatmentClass, guideFloor, SPAWN_MIN, SPAWN_MAX
} from '../energy-model.js';
import { substrateEnergyPage, recipeOf, explorerOutputs, whyText, recipeWords, evidenceSelection, adviceBlock } from '../substrate-energy.js';
import { observedFigure, num } from '../energy-charts.js';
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

/* ---------- The suggestion: spawn for the mix, and the best recipe for the mushroom ---------- */
// Every mix the form can make, at 5% spawn: each mushroom, bulk, supplement (none, or 5–50%) and treatment.
const formMixes = () => {
  const ofRole = role => Object.entries(ingredients).filter(([, item]) => item.role === role).map(([id]) => id);
  const mixes = [];
  for (const speciesId of Object.keys(species)) for (const base of ofRole('base')) for (const supplement of ['', ...ofRole('supplement')]) {
    for (const share of supplement ? [5, 10, 20, 30, 50] : [0]) for (const treatment of Object.keys(treatments)) {
      mixes.push(recipeOf({ species: speciesId, base, supplement, share: String(share), treatment, spawn: '5' }));
    }
  }
  return mixes;
};
const percent = share => share == null ? null : Math.round(100 * share);

test('energy suggestion: the yardsticks come from the recipes growers use, each at its own spawn rate', () => {
  const { set, race, food } = spawnStandards();
  // Every listed recipe growers use, once for each mushroom that uses it; the handbook's own buckets stay out.
  assert.deepEqual(set.map(item => `${item.preset.id}/${item.species}`), presets.filter(item => !item.mine).flatMap(item => item.usedBy.map(id => `${item.id}/${id}`)));
  for (const item of set) assert.equal(item.result.pressure, simulate(presetRecipe(item.preset, item.species)).pressure);
  assert.equal(race.result.pressure, Math.max(...set.map(item => item.result.pressure)));
  for (const id of Object.keys(species)) {
    assert.equal(food[id].result.yield, Math.min(...set.filter(item => item.species === id).map(item => item.result.yield)), id);
  }
  // As the data stands: oyster on lime-soaked straw sets the race, and sawdust and bran is the leanest for all three.
  assert.equal(`${race.preset.id}/${race.species}`, 'straw-lime/oyster');
  assert.deepEqual(Object.keys(species).map(id => food[id].preset.id), ['sawdust-bran', 'sawdust-bran', 'sawdust-bran']);
  // No note shows growers using Master's Mix for shiitake.
  assert.deepEqual(preset('masters').usedBy, ['oyster', 'lion']);
  // So no recipe growers use is asked for more spawn than it is given.
  for (const item of set) {
    const advice = spawnAdvice(presetRecipe(item.preset, item.species));
    assert.ok(advice.rate != null && advice.rate <= item.preset.spawn + 1e-9, `${item.preset.id} for ${item.species}`);
  }
});

test('energy suggestion: each need is the first whole percent that meets its yardstick or guide, and the rate is the largest, never under the floor', () => {
  assert.equal(constants.spawnFloor, 0.02);
  const { race, food } = spawnStandards();
  const mixes = formMixes();
  assert.equal(mixes.length, 660);
  let unsettled = 0, guided = 0;
  for (const recipe of mixes) {
    const advice = spawnAdvice(recipe);
    const { needs, rate, curve, guideRow } = advice;
    const label = `${recipe.species}: ${recipeWords(recipe)}`;
    assert.deepEqual(curve.map(point => point.spawn), spawnRates, label);
    const step = spawnRates.indexOf(spawnRates.find(spawn => spawn > 0.1));
    assert.equal(curve[step].yield, simulate({ ...recipe, spawn: spawnRates[step] }).yield, label);
    // The race need: the first rate at or under the race yardstick, or none.
    const raceAt = needs.race == null ? -1 : spawnRates.indexOf(needs.race);
    assert.equal(raceAt, curve.findIndex(point => point.pressure <= race.result.pressure), label);
    if (raceAt > 0) assert.ok(curve[raceAt - 1].pressure > race.result.pressure, `${label}: a point less meets the race`);
    // The food need: the first rate whose yield reaches the leanest recipe growers use; every form mix reaches it.
    const yardstick = food[recipe.species].result.yield;
    const foodAt = spawnRates.indexOf(needs.food);
    assert.ok(foodAt >= 0 && curve[foodAt].yield >= yardstick, label);
    if (foodAt > 0) assert.ok(curve[foodAt - 1].yield < yardstick, `${label}: a point less meets the food`);
    assert.equal(advice.flags.rawSupplement, Boolean(recipe.supplement) && recipe.treatment !== 'sterile', label);
    // The guide row: of the rows that fit the mix and give a low, the least of those for this mushroom, or, where
    // none is for it, the least of those for any mushroom. The guide need is the first rate at or above its low.
    const { specific, general } = spawnGuidance(recipe);
    const priced = [...specific, ...general].filter(row => row.low != null);
    const own = priced.filter(row => row.species === recipe.species);
    const pool = own.length ? own : priced.filter(row => !row.species);
    assert.equal(guideRow?.low ?? null, pool.length ? Math.min(...pool.map(row => row.low)) : null, label);
    assert.ok(!guideRow || pool.includes(guideRow), label);
    assert.equal(guideFloor(recipe), guideRow, label);
    assert.equal(needs.guide, guideRow ? spawnRates.find(spawn => spawn >= guideRow.low - 1e-9) : null, label);
    if (needs.race == null) {
      unsettled++;
      assert.ok(advice.flags.raceUnreachable && rate === null && advice.suggested === null, label);
      assert.deepEqual(advice.setBy, [], label);
      continue;
    }
    assert.ok(!advice.flags.raceUnreachable, label);
    assert.equal(rate, Math.max(constants.spawnFloor, needs.race, needs.food, needs.guide ?? 0), label);
    // setBy names every need equal to the rate, in the order race, food, guide; the floor only when none is.
    const setBy = ['race', 'food', 'guide'].filter(id => needs[id] === rate);
    assert.deepEqual(advice.setBy, setBy.length ? setBy : ['floor'], label);
    if (setBy.includes('guide')) guided++;
    // At the suggested rate the mix meets both yardsticks and its guide.
    assert.ok(advice.suggested.pressure <= race.result.pressure && advice.suggested.yield >= yardstick, label);
    assert.ok(!guideRow || rate >= guideRow.low - 1e-9, label);
  }
  assert.ok(unsettled > 0 && unsettled < mixes.length, `${unsettled} mixes unsettled`);
  assert.ok(guided > 0 && guided < mixes.length - unsettled, `${guided} mixes set by a guide`);
});

test('energy suggestion: the rates for the handbook buckets, the listed recipes and the odd mixes', () => {
  const form = (speciesId, base, treatment, supplement = '', share = 0) => recipeOf({ species: speciesId, base, supplement, share: String(share), treatment, spawn: '5' });
  const listed = (id, speciesId) => presetRecipe(preset(id), speciesId);
  // [what, recipe, suggested percent, what sets it, [race, food, guide needs in percent], the guide row]
  const cases = [
    ['oyster bucket', listed('oyster-bucket'), 17, ['food'], [1, 17, 5], 'ncat-pasteurized'],
    ['lion’s mane bucket', listed('lion-bucket'), 20, ['guide'], [1, 15, 20], 'ff-lion-pasteurized'],
    ['oyster, hot-soaked straw', listed('straw-soak', 'oyster'), 5, ['race', 'guide'], [5, 3, 5], 'ufifas-straw'],
    ['oyster, lime-soaked straw', listed('straw-lime', 'oyster'), 5, ['race', 'guide'], [5, 2, 5], 'ufifas-straw'],
    ['oyster, Master’s Mix', listed('masters', 'oyster'), 2, ['guide'], [1, 1, 2], 'ncat-sawdust'],
    ['lion’s mane, Master’s Mix', listed('masters', 'lion'), 5, ['guide'], [1, 1, 5], 'ff-lion-sterile'],
    ['shiitake, Master’s Mix', listed('masters', 'shiitake'), 3, ['guide'], [1, 1, 3], 'cornell-shiitake'],
    ['oyster, sawdust and bran', listed('sawdust-bran', 'oyster'), 5, ['food'], [1, 5, 2], 'ncat-sawdust'],
    ['lion’s mane, sawdust and bran', listed('sawdust-bran', 'lion'), 5, ['food', 'guide'], [1, 5, 5], 'ff-lion-sterile'],
    ['shiitake, sawdust and bran', listed('sawdust-bran', 'shiitake'), 5, ['food'], [1, 5, 3], 'cornell-shiitake'],
    ['oyster, coir and grain', listed('coir-grain', 'oyster'), 17, ['food'], [1, 17, 5], 'ncat-pasteurized'],
    ['lion’s mane, hot-soaked straw', listed('straw-soak', 'lion'), 20, ['guide'], [19, 2, 20], 'ff-lion-pasteurized'],
    ['lion’s mane, lime-soaked straw', listed('straw-lime', 'lion'), 21, ['race'], [21, 1, 20], 'ff-lion-pasteurized'],
    ['shiitake, hot-soaked straw', listed('straw-soak', 'shiitake'), null, [], [null, 5, 5], 'ncat-pasteurized'],
    ['oyster, sterilized straw', form('oyster', 'straw', 'sterile'), 2, ['floor'], [1, 1, null], null],
    ['oyster, straw with a boiling pour', form('oyster', 'straw', 'pour'), 7, ['race'], [7, 1, 5], 'ufifas-straw'],
    ['oyster, Master’s Mix poured', form('oyster', 'hardwood', 'pour', 'soyhulls', 50), 8, ['race'], [8, 1, null], null],
    ['lion’s mane, Master’s Mix poured', form('lion', 'hardwood', 'pour', 'soyhulls', 50), 29, ['race'], [29, 1, 20], 'ff-lion-pasteurized'],
    ['shiitake, Master’s Mix poured', form('shiitake', 'hardwood', 'pour', 'soyhulls', 50), null, [], [null, 1, null], null],
    ...Object.keys(species).map(id => [`${id}, untreated straw`, form(id, 'straw', 'none'), null, [], [null, id === 'shiitake' ? 2 : 1, null], null])
  ];
  for (const [what, recipe, rate, setBy, needs, guide] of cases) {
    const advice = spawnAdvice(recipe);
    assert.equal(percent(advice.rate), rate, what);
    assert.deepEqual(advice.setBy, setBy, what);
    assert.deepEqual(['race', 'food', 'guide'].map(id => percent(advice.needs[id])), needs, what);
    assert.equal(advice.guideRow?.id ?? null, guide, what);
  }
  // A guide for the mushroom itself comes first: NCAT's 5% and La Mycosphère's 10% fit the lion's mane bucket too, and
  // NCAT's 2% fits Master's Mix for shiitake, but neither is for that mushroom in particular.
  const lowOf = id => spawnGuides.find(row => row.id === id).low;
  const fitting = recipe => { const { specific, general } = spawnGuidance(recipe); return [...specific, ...general].map(row => row.id); };
  assert.ok(['ncat-pasteurized', 'lamycosphere-pellets'].every(id => fitting(listed('lion-bucket')).includes(id) && lowOf(id) < lowOf('ff-lion-pasteurized')));
  assert.ok(fitting(listed('masters', 'shiitake')).includes('ncat-sawdust') && lowOf('ncat-sawdust') < lowOf('cornell-shiitake'));
  // With no guide rows the rate is the race, the food or the floor, as before the guides were added.
  const bare = spawnAdvice(listed('lion-bucket'), { guides: [] });
  assert.deepEqual([percent(bare.rate), bare.setBy, bare.needs.guide, bare.guideRow], [15, ['food'], null, null]);
  assert.ok(spawnAdvice(form('oyster', 'hardwood', 'pour', 'soyhulls', 50)).flags.rawSupplement);
  assert.ok(!spawnAdvice(listed('masters', 'oyster')).flags.rawSupplement);
  // The handbook's 15% gives the oyster bucket 93% of the yield standard.
  const { food } = spawnStandards();
  assert.equal(percent(simulate(listed('oyster-bucket')).yield / food.oyster.result.yield), 93);
});

test('energy suggestion: the best recipes come from the right sets, and an untested recipe never wins', () => {
  const rank = (a, b) => a.result.band.index - b.result.band.index || b.result.yield - a.result.yield;
  const usedFor = (item, id) => !item.preset.mine && item.preset.usedBy.includes(id);
  for (const id of Object.keys(species)) {
    const { ranked, picks } = bestRecipes(id);
    const { standard, unsterile, runnerUp, untested, published } = picks;
    assert.deepEqual(ranked.map(item => item.preset.id).sort(), presets.filter(item => !item.species || item.species === id).map(item => item.id).sort(), id);
    ranked.forEach((item, i) => assert.ok(!i || rank(ranked[i - 1], item) <= 0, `${id}: ranked at ${item.preset.id}`));
    for (const item of ranked) assert.equal(item.result.yield, simulate(presetRecipe(item.preset, id)).yield);
    // The best recipe growers use: the first in the ranking that growers use for this mushroom.
    assert.equal(standard, ranked.find(item => usedFor(item, id)), id);
    // Best without sterilizing: the first unsterilized recipe growers use for it, or the handbook's bucket for it.
    const skips = ranked.filter(item => item.preset.treatment !== 'sterile' && (usedFor(item, id) || (item.preset.mine && item.preset.species === id)));
    assert.equal(unsterile, skips[0] ?? null, id);
    if (runnerUp) {
      assert.ok(skips.includes(runnerUp) && runnerUp.result.yield > unsterile.result.yield, id);
      assert.equal(runnerUp.result.yield, Math.max(...skips.map(item => item.result.yield)), id);
    }
    // No pick is an untested recipe; one that ranks above the best recipe growers use is only named.
    for (const pick of [standard, unsterile, runnerUp].filter(Boolean)) assert.ok(pick.preset.mine || pick.preset.usedBy.length, `${id}: ${pick.preset.id}`);
    if (untested) assert.ok(!untested.preset.mine && !untested.preset.usedBy.length && ranked.indexOf(untested) < ranked.indexOf(standard), id);
    // The highest published result, wet-basis rows aside.
    assert.equal(published.be, Math.max(...evidence.filter(row => row.species === id && row.basis !== 'wet').map(row => row.be)), id);
  }
  const picked = key => Object.keys(species).map(id => bestRecipes(id).picks[key]?.preset.id ?? null);
  assert.deepEqual(picked('standard'), ['masters', 'masters', 'sawdust-bran']);
  assert.deepEqual(picked('unsterile'), ['oyster-bucket', 'lion-bucket', null]);
  assert.deepEqual(picked('runnerUp'), ['straw-lime', null, null]);
  assert.deepEqual(picked('untested'), ['coir-grain', 'coir-grain', null]);
  assert.deepEqual(Object.keys(species).map(id => bestRecipes(id).picks.published.id), ['mkhize2017-bran12', 'lu2024-wood', 'royse2007-straw16']);
});

test('energy suggestion: the spawn-rate guides are well formed, cite no forum, and match the mixes they speak to', () => {
  const ids = spawnGuides.map(row => row.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
  for (const row of spawnGuides) {
    assert.ok(!row.species || species[row.species], `${row.id} species`);
    assert.ok(!row.bases || (row.bases.length && row.bases.every(id => ingredients[id]?.role === 'base')), `${row.id} bases`);
    assert.ok(row.supplemented == null || typeof row.supplemented === 'boolean', `${row.id} supplemented`);
    assert.ok(row.treatment == null || ['sterile', 'pasteurized', 'none'].includes(row.treatment), `${row.id} treatment`);
    assert.ok(['extension', 'supplier', 'trial', 'manual'].includes(row.kind), `${row.id} kind`);
    assert.ok(row.who && row.rate && !row.rate.endsWith('.'), `${row.id} wording`);
    // A guide's kind is printed after its name in the singular, so no extension or supplier row names two.
    assert.ok(!['extension', 'supplier'].includes(row.kind) || !row.who.includes(' and '), `${row.id} names one guide`);
    // low: the least the row advises, a fraction, only on extension and supplier rows.
    if (row.low != null) {
      assert.ok(['extension', 'supplier'].includes(row.kind), `${row.id} low on a ${row.kind}`);
      assert.ok(typeof row.low === 'number' && row.low >= 0.01 && row.low <= 0.5, `${row.id} low`);
    }
    assert.ok(row.sources.length, `${row.id} sources`);
    for (const key of row.sources) {
      assert.ok(Object.hasOwn(sources, key), `${row.id} cites ${key}`);
      assert.doesNotMatch(sources[key][1], /reddit\.com|shroomery|forum/i, `${row.id} cites a forum`);
    }
  }
  // The lows as the guides give them; Field & Forest's cup recipe, the trials and the manuals carry none.
  assert.deepEqual(Object.fromEntries(spawnGuides.filter(row => row.low != null).map(row => [row.id, row.low])), {
    'ncat-sawdust': 0.02, 'ncat-pasteurized': 0.05, 'ufifas-straw': 0.05, 'ff-straw': 0.05, 'cornell-lime-soy': 0.05,
    'lamycosphere-pellets': 0.1, 'cornell-shiitake': 0.025, 'freshcap-lion': 0.1, 'ff-lion-sterile': 0.05, 'ff-lion-pasteurized': 0.2
  });
  const rowOf = id => spawnGuides.find(row => row.id === id);
  // NCAT's minimum, La Mycosphère for any of its mushrooms, and Field & Forest's lion's mane rates for any bulk.
  assert.match(rowOf('ncat-sawdust').rate, /minimum of 2% for sterile conditions/);
  assert.deepEqual([rowOf('ncat-pasteurized').bases, rowOf('ncat-pasteurized').supplemented, rowOf('ncat-pasteurized').treatment], [['hardwood', 'straw', 'coir', 'cardboard'], false, 'pasteurized']);
  assert.deepEqual(rowOf('ufifas-straw').sources, ['straw']);
  assert.equal(rowOf('lamycosphere-pellets').species, undefined);
  assert.deepEqual(['ff-lion-sterile', 'ff-lion-pasteurized'].map(id => [rowOf(id).species, rowOf(id).bases, rowOf(id).treatment]), [['lion', undefined, 'sterile'], ['lion', undefined, 'pasteurized']]);
  assert.deepEqual(['shiitake-straw-trials', 'ff-straw'].map(id => [rowOf(id).species, rowOf(id).bases, rowOf(id).treatment]), [['shiitake', ['straw'], 'pasteurized'], ['oyster', ['straw'], 'pasteurized']]);
  assert.deepEqual(['sterile', 'soak', 'pour', 'lime', 'none'].map(treatmentClass), ['sterile', 'pasteurized', 'pasteurized', 'pasteurized', 'none']);
  const idsOf = rows => rows.map(row => row.id);
  const guided = (id, speciesId) => spawnGuidance(presetRecipe(preset(id), speciesId));
  const shown = (id, speciesId) => { const { specific, general, others } = guided(id, speciesId); return [idsOf(specific), idsOf(general), idsOf(others)]; };
  // [recipe, mushroom, [specific, general, others]]: what the block shows for each listed recipe.
  for (const [id, speciesId, rows] of [
    ['oyster-bucket', undefined, [['ncat-pasteurized', 'ff-pellets', 'lamycosphere-pellets'], ['review-trials', 'manuals'], []]],
    ['lion-bucket', undefined, [['ncat-pasteurized', 'lamycosphere-pellets'], ['ff-lion-pasteurized'], []]],
    ['straw-soak', 'oyster', [['ncat-pasteurized', 'ufifas-straw', 'ff-straw', 'royse', 'zhang-straw'], ['review-trials', 'manuals'], []]],
    ['straw-lime', 'oyster', [['ncat-pasteurized', 'ufifas-straw', 'ff-straw', 'royse', 'zhang-straw'], ['review-trials', 'manuals'], []]],
    ['straw-soak', 'lion', [['ncat-pasteurized'], ['ff-lion-pasteurized'], []]],
    ['straw-soak', 'shiitake', [['ncat-pasteurized', 'shiitake-straw-trials'], [], []]],
    ['masters', 'oyster', [['ncat-sawdust'], ['review-trials', 'manuals'], []]],
    ['masters', 'lion', [['ncat-sawdust', 'freshcap-lion', 'lion-trials'], ['ff-lion-sterile'], []]],
    ['masters', 'shiitake', [['ncat-sawdust', 'cornell-shiitake'], [], []]],
    ['sawdust-bran', 'shiitake', [['ncat-sawdust', 'cornell-shiitake'], [], []]],
    ['coir-grain', 'oyster', [['ncat-pasteurized'], ['review-trials', 'manuals'], []]],
    ['cardboard', 'lion', [['ncat-pasteurized'], ['ff-lion-pasteurized'], []]]
  ]) assert.deepEqual(shown(id, speciesId), rows, `${id} for ${speciesId ?? 'its own mushroom'}`);
  // Where no row speaks to the mix, the block shows what the guides give another mushroom on it: lion's mane on
  // pellets with soy hulls and a pour gets Field & Forest's oyster recipe. Untreated straw gets none of the
  // pasteurized rows, Field & Forest's 20% for lion's mane included.
  const form = (speciesId, base, treatment, supplement = '', share = 0) => recipeOf({ species: speciesId, base, supplement, share: String(share), treatment, spawn: '5' });
  const raw = spawnGuidance(form('lion', 'hardwood', 'pour', 'soyhulls', 20));
  assert.deepEqual([idsOf(raw.specific), idsOf(raw.general), idsOf(raw.others)], [[], ['ff-lion-pasteurized'], ['ff-pellets']]);
  assert.deepEqual(idsOf(spawnGuidance(form('lion', 'straw', 'none')).general), []);
  assert.ok(formMixes().some(recipe => spawnGuidance(recipe).others.length), 'some form mix shows another mushroom’s guides');
});

test('energy suggestion: the shiitake straw trial row says what its two evidence rows report', () => {
  const row = spawnGuides.find(item => item.id === 'shiitake-straw-trials');
  const trials = ['gaitan2014-straw', 'zied2023-straw'].map(id => evidence.find(item => item.id === id));
  assert.deepEqual(row.sources, trials.map(item => item.source));
  assert.equal(row.low, undefined);
  for (const item of trials) {
    assert.equal(item.species, row.species, item.id);
    assert.ok(row.bases.includes(item.recipe.base) && !item.recipe.supplement, item.id);
    assert.equal(treatmentClass(item.recipe.treatment), row.treatment, item.id);
    // Each trial's spawn rate, then its biological efficiency, in the row's text.
    const spawnAt = row.rate.indexOf(`${percent(item.recipe.spawn)}% by weight`);
    const beAt = row.rate.search(new RegExp(`gave (a biological efficiency of )?${String(item.be).replace('.', '\\.')}%`));
    assert.ok(spawnAt >= 0 && beAt > spawnAt, item.id);
  }
  assert.match(row.rate, /^5% by weight on pasteurized wheat straw gave a biological efficiency of 77\.8%.*\(Gaitán-Hernández 2014\), and 2% by weight .* gave 68\.8% \(Zied 2023\); neither varied the rate$/);
  // Neither trial varied the rate: each source has one shiitake straw row.
  for (const item of trials) assert.equal(evidence.filter(other => other.source === item.source && other.species === 'shiitake' && other.recipe?.base === 'straw').length, 1, item.id);
});

test('energy suggestion: the block renders for every recipe and form mix, with its headline and working buttons', () => {
  const presetIds = new Set(presets.map(item => item.id));
  for (const recipe of [...everyRecipe(), ...formMixes()]) {
    const html = adviceBlock(recipe);
    const advice = spawnAdvice(recipe);
    const label = `${recipe.species}: ${recipeWords(recipe)}`;
    for (const bad of ['undefined', 'NaN', '[object Object]', 'null', 'Infinity']) assert.ok(!html.includes(bad), `${label} shows ${bad}`);
    assert.doesNotMatch(html, /Sources · <\/p>|<ul class="en-facts[^"]*">\s*<\/ul>|<p>\s*<\/p>/, label);
    assert.deepEqual([...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]), ['energy-suggestion', 'en-advice-title'], label);
    const head = textOf(html).match(/About \d+%|No spawn rate is enough/)?.[0];
    assert.equal(head, advice.rate == null ? 'No spawn rate is enough' : `About ${percent(advice.rate)}%`, label);
    // A guide line appears where a guide sets or ties the rate; the floor's line only where no guide speaks to the mix.
    assert.equal(/ The guides\. /.test(textOf(html)), advice.setBy.includes('guide'), label);
    assert.equal(textOf(html).includes('falls back to the explorer’s floor'), advice.setBy[0] === 'floor', label);
    // The set button appears only when the slider is somewhere else, and asks for a rate the slider has.
    const sets = [...html.matchAll(/data-en-set-spawn="(\d+)"/g)].map(match => Number(match[1]));
    assert.deepEqual(sets, advice.rate == null || percent(advice.rate) === percent(advice.recipe.spawn) ? [] : [percent(advice.rate)], label);
    for (const value of sets) assert.ok(value >= 100 * SPAWN_MIN && value <= 100 * SPAWN_MAX, label);
    for (const [, id] of html.matchAll(/data-en-load="([^"]+)"/g)) assert.ok(presetIds.has(id), `${label} loads ${id}`);
  }
});

test('energy suggestion: the block prints the model’s numbers and the handbook’s rates', () => {
  const bucket = presetRecipe(preset('oyster-bucket'));
  const advice = spawnAdvice(bucket);
  const { race, food } = spawnStandards();
  const html = adviceBlock(bucket);
  const text = textOf(html);
  const s = advice.suggested, now = simulate(bucket);
  const yardstickRace = `The most pressure any recipe growers use runs at is ${num(race.result.pressure)} (${race.preset.name}, for oyster at ${percent(race.preset.spawn)}% spawn);`;
  for (const phrase of [
    `About ${percent(advice.rate)}% ${num(s.mix.wetSpawnG)} g of wet grain spawn per kilogram of dry bulk, which weighs about ${num(s.mix.hydratedG)} g hydrated.`,
    `One ${R.bucketPlan.gallons}-gallon bucket holds exactly that kilogram of pellets.`,
    `Set the spawn rate to ${percent(advice.rate)}%`,
    'The food sets it; alone, the race would call for only 1% and the guides for 5%.',
    `The race. ${yardstickRace} this mix is no higher even at 1%, where its index is ${num(advice.curve[0].pressure)}.`,
    `the modeled yield first reaches ${num(food.oyster.result.yield)} g per kilogram of dry bulk`,
    `The handbook spawns this bucket at ${R.bucketPlan.oyster.spawnPercent}%. There the model gives about ${num(now.yield)} g, ${percent(now.yield / food.oyster.result.yield)}% of the ${num(food.oyster.result.yield)} g yardstick, and an index of ${num(now.pressure)}.`
  ]) assert.ok(text.includes(phrase), phrase);
  // The food sets the bucket's rate, so no guide line.
  assert.ok(!text.includes(' The guides. '));
  // The table: the fixed rates plus the suggested and current ones, marked in words, with the model's numbers.
  const marks = Object.fromEntries([...html.matchAll(/<th scope="row">(\d+)%(?:<small>([^<]+)<\/small>)?<\/th>/g)].map(([, rate, mark]) => [rate, mark ?? '']));
  assert.deepEqual(marks, { 2: '', 5: '', 10: '', 15: 'now, handbook', 17: 'suggested', 20: '', 30: '' });
  const rows = [...html.matchAll(/<th scope="row">(\d+)%(?:<small>[^<]*<\/small>)?<\/th>(.*?)<\/tr>/g)];
  assert.equal(rows.length, 7);
  for (const [, rate, cells] of rows) {
    const result = simulate({ ...bucket, spawn: Number(rate) / 100 });
    assert.deepEqual([...cells.matchAll(/<td>([\d,]+)/g)].map(match => match[1]), [num(result.mix.wetSpawnG), num(result.days), num(result.pressure), num(result.yield)], `${rate}%`);
  }
  assert.match(html, /<tr class="is-suggested"><th scope="row">17%/);
  const rowOf = id => spawnGuides.find(row => row.id === id);
  const never = 'The suggestion never goes under the least a guide gives for that mushroom on a mix like it.';
  // Oyster on hot-soaked straw: the race and UF/IFAS tie at 5%, and the handbook's straw range sits above.
  const strawRecipe = presetRecipe(preset('straw-soak'), 'oyster');
  const straw = textOf(adviceBlock(strawRecipe));
  for (const phrase of [
    'The race and the guides both call for 5%; alone, the food would call for only 3%.',
    `The race. ${yardstickRace} this mix first comes down to that at 5%, where its index is ${num(spawnCurve(strawRecipe)[4].pressure)}.`,
    `The guides. The least an extension guide or supplier gives oyster on a mix like this comes from UF/IFAS (extension guide): ${rowOf('ufifas-straw').rate}. ${never}`,
    `The handbook spawns oyster on straw at ${R.bucketPlan.straw.spawnPercent}% as a starting rate, above the suggested 5%.`
  ]) assert.ok(straw.includes(phrase), phrase);
  // The lion's mane bucket: Field & Forest's 20% for lion's mane sets it, over NCAT and La Mycosphère, which aren't
  // for lion's mane in particular; the handbook's 20% matches.
  const lionHtml = adviceBlock(presetRecipe(preset('lion-bucket')));
  const lion = textOf(lionHtml);
  for (const phrase of [
    'The guides set it; alone, the race would call for only 1% and the food for 15%.',
    `The guides. The least an extension guide or supplier gives lion’s mane on a mix like this comes from Field &amp; Forest (supplier): ${rowOf('ff-lion-pasteurized').rate}. NCAT (5%) and La Mycosphère (10%) give less, but not for lion’s mane in particular. ${never}`,
    `The handbook spawns this bucket at ${R.bucketPlan.lion.spawnPercent}% too.`
  ]) assert.ok(lion.includes(phrase), phrase);
  assert.match(lionHtml, /<strong>The guides\.<\/strong>[^]*?<\/p><p class="lab-sources">Sources · <a href="https:\/\/fieldforest\.net\/lions-mane/);
  // Master's Mix: for oyster no guide of its own gives a rate by weight, so NCAT's for any mushroom counts; for
  // shiitake, Cornell's 2.5% comes before NCAT's 2%.
  const oysterMasters = textOf(adviceBlock(presetRecipe(preset('masters'), 'oyster')));
  assert.ok(oysterMasters.includes(`The guides. No extension guide or supplier gives oyster its own rate by weight on a mix like this; for mushrooms in general, the least comes from NCAT (extension guide): ${rowOf('ncat-sawdust').rate}. ${never}`));
  const shiitakeMasters = textOf(adviceBlock(presetRecipe(preset('masters'), 'shiitake')));
  assert.ok(shiitakeMasters.includes(`comes from Cornell Small Farms (extension guide): ${rowOf('cornell-shiitake').rate}. NCAT (2%) gives less, but not for shiitake in particular.`));
  // Sterilized straw for oyster: no extension guide or supplier speaks to it, so the floor sets the rate.
  const sterileStraw = textOf(adviceBlock(recipeOf({ species: 'oyster', base: 'straw', supplement: '', share: '0', treatment: 'sterile', spawn: '5' })));
  assert.ok(sterileStraw.includes('Neither the race nor the food calls for more than 1%, and no extension guide or supplier read gives a rate by weight for a mix like this, so the suggestion falls back to the explorer’s floor: 2%, NCAT’s minimum for sterile conditions and the least any guide read gives.'));
  // Lion's mane on pellets with soy hulls and a pour: no row speaks to it, so the oyster guide for the same mix shows.
  const soyPour = textOf(adviceBlock(recipeOf({ species: 'lion', base: 'hardwood', supplement: 'soyhulls', share: '20', treatment: 'pour', spawn: '5' })));
  assert.ok(soyPour.includes('No guide or trial read gives a spawn rate for this mix in particular: lion’s mane on pasteurized hardwood pellets with a supplement. For oyster on the same mix:'));
  // A mix no rate is enough for says so in the model's voice, gives the index at 50%, and what would be enough instead.
  const shiitake = presetRecipe(preset('straw-soak'), 'shiitake');
  const curve = spawnCurve(shiitake);
  const unsettled = textOf(adviceBlock(shiitake));
  assert.ok(unsettled.includes(`No spawn rate is enough In the model, even 50% spawn leaves the index at ${num(curve[49].pressure)} (${curve[49].band.label.toLowerCase()}), above ${num(race.result.pressure)}, the most pressure any recipe growers use runs at`));
  assert.ok(unsettled.includes('In the model these would be enough instead: sterilizing with about 2% spawn.'));
  assert.doesNotMatch(adviceBlock(shiitake), /data-en-set-spawn/);
  assert.match(adviceBlock(shiitake), /<th scope="row">50%<\/th>/);
});

test('energy suggestion: the block sits under the stat tiles, and the page links to it and explains it', () => {
  const results = explorerOutputs(presetRecipe(preset('oyster-bucket'))).results;
  const [tiles, block, pair] = ['class="en-stats"', 'id="energy-suggestion"', 'class="en-pair"'].map(mark => results.indexOf(mark));
  assert.ok(tiles >= 0 && tiles < block && block < pair);
  const page = renderPage();
  for (const anchor of ['suggestion', 'claim-1', 'claim-2', 'claim-3']) assert.ok(page.includes(` id="energy-${anchor}"`), anchor);
  assert.match(page, /href="#substrate-energy\/suggestion">See the suggestion for your mix</);
  assert.match(page, /href="#substrate-energy\/suggestion">The spawn rate the explorer suggests</);
  assert.match(page, /href="#substrate-energy\/claim-3">Part 3 of the theory</);
  const text = textOf(page);
  assert.ok(text.includes('The results follow every change, with a suggested spawn rate for the mix and the best recipe for that mushroom.'));
  const { race } = spawnStandards();
  assert.ok(text.includes(`The suggested spawn rate rests on two yardsticks and the guides. It is the least spawn at which a mix’s index is no higher than the most pressure any recipe growers use runs at (${num(race.result.pressure)}:`));
  assert.ok(text.includes('It never goes under the least a guide gives for that mushroom on a mix like it, or, where no guide names the mushroom, the least a guide gives any mushroom on it;'));
  assert.ok(text.includes(`A mix no guide speaks to falls back to ${percent(constants.spawnFloor)}%, NCAT’s minimum for sterile conditions.`));
  assert.ok(text.includes(`Spawn floor ${percent(constants.spawnFloor)}%: the least the explorer suggests for a mix no guide speaks to; NCAT gives 2% as the minimum for sterile conditions`));
  assert.ok(text.includes('and never less than the guides give for that mushroom on a mix like it.'));
  // The limits say the food need passes 10% only on lean bulk: pellets or cardboard with little or no supplement, and coir.
  assert.ok(text.includes('In the model the food need climbs past 10% only on lean bulk, meaning pellets or cardboard with little or no supplement, and coir'));
  const high = formMixes().filter(recipe => spawnAdvice(recipe).needs.food > 0.1 + 1e-9);
  for (const recipe of high) {
    assert.ok(recipe.base === 'coir' || (['hardwood', 'cardboard'].includes(recipe.base) && recipe.share <= 0.1), `${recipe.species}: ${recipeWords(recipe)}`);
  }
  for (const base of ['hardwood', 'cardboard', 'coir']) assert.ok(high.some(recipe => recipe.base === base), base);
});
