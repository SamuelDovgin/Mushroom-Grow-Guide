import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R, fixStages } from '../route.js';
import { bucketMix, dryGrainFor, grainHydration, moistureCheck, quartJarsFor, recommendedGrainFor, ryeGain } from '../calc.js';
import { batchGrain, recommendedBatchGrain, recommendedBatchJars, measuredResult, quartJarNote } from '../grain-hydration.js';
import { grams, withDefaults } from '../journal.js';
import { bucketResults, calculatorsPage } from '../tools.js';
import { planPage } from '../plan.js';
import { cardsPage } from '../session-cards.js';
import { bucketPlanPage, inWords, jarsInWords } from '../bucket-plan.js';
import { fixPage, fixRows } from '../fix.js';
import { extraSources } from '../sources-extra.js';
import { sourcesPage } from '../sources-page.js';
import { paperArchivePage } from '../paper-archive.js';
import catalog from '../research/catalog.json' with { type: 'json' };

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

// Every expected number comes from the handbook (R.bucketPlan), R.grainJar and the rye target, never typed.
const S = R.bucketPlan, G = R.grainJar;
const oysterName = R.parent.name.toLowerCase(), lionName = R.second.name.toLowerCase();
const spawnOf = species => bucketMix({ spawnPercent: species.spawnPercent }).spawnG;
const rye = species => grams(recommendedGrainFor(spawnOf(species)));
const jars = species => jarsInWords(quartJarsFor(dryGrainFor(spawnOf(species))));
const quartRye = `${G.quartRyeMinG}–${G.quartRyeMaxG} g`;
const allSpawn = S.buckets.reduce((sum, id) => sum + spawnOf(id.startsWith('L') ? S.lion : S.oyster), 0);
const cites = (html, key) => html.includes(`href="${extraSources[key][1]}"`);

const between = (html, start, end) => {
  const from = html.indexOf(start);
  assert.ok(from >= 0, `found ${start}`);
  return html.slice(from, html.indexOf(end, from) + end.length);
};
const optionsOf = (html, name) => [...between(html, `<select name="${name}"`, '</select>').matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map(([, value, label]) => [value, label]);
const fieldValue = (form, name) => form.match(new RegExp(`name="${name}" [^>]*value="([^"]*)"`))?.[1];

test('calculators: the bucket form opens on the handbook’s recipe in grams', () => {
  const page = calculatorsPage(withDefaults());
  const section = between(page, '<section class="panel grow-calculator" id="calc-bucket">', '</section>');
  const form = between(section, '<form data-tool="bucket"', '</form>');
  assert.match(form, /data-species="oyster"/);
  assert.deepEqual(optionsOf(form, 'species'), [['oyster', R.parent.name], ['lion', R.second.name]]);
  assert.equal(Number(fieldValue(form, 'pellets')), S.pelletsG);
  assert.equal(Number(fieldValue(form, 'ratio')), S.waterG / S.pelletsG);
  assert.equal(Number(fieldValue(form, 'spawn')), S.oyster.spawnPercent);
  assert.ok(section.includes(`${grams(S.pelletsG)} of pellets, ${grams(S.waterG)} of water`), 'the intro states the handbook defaults');
  assert.ok(section.includes(`${S.oyster.spawnPercent}% for ${oysterName} or ${S.lion.spawnPercent}% for ${lionName}`));
  // Two short help paragraphs: scaling down, then the dry rye, with the factor printed from the rye target.
  const help = [...section.matchAll(/<p class="help">(.*?)<\/p>/g)].map(([, text]) => text);
  assert.equal(help.length, 2);
  assert.match(help[0], /href="#bucket-plan\/recipe"/);
  const factor = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(1 + ryeGain / 100);
  assert.ok(help[1].includes(`divided by ${factor},`), `the rye help divides by ${factor}`);
  assert.match(help[1], /href="#calculators\/grain"/);
  assert.ok(help[1].endsWith(` A quart jar takes about ${quartRye} of dry rye, and the control jar needs its own.`));
  // The result tiles: short labels that hold the qualifiers, short values, and the quart jars the rye takes.
  const mix = bucketMix(), lionMix = bucketMix({ spawnPercent: S.lion.spawnPercent });
  const water = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(mix.waterG / 1000);
  assert.deepEqual(bucketResults(mix), [
    [`Water (≈${water} L)`, grams(mix.waterG)], ['Hydrated pellets', grams(mix.hydratedG)],
    ['Added water share', `${mix.addedWaterPercent}%`], ['Grain spawn', grams(mix.spawnG)],
    ['Dry rye, recommended', grams(mix.recommendedRyeG)], ['Quart jars, recommended', String(mix.recommendedJars)], ['Dry rye, at least', grams(mix.ryeG)], ['Quart jars, at least', String(mix.jars)], ['Packed bucket', grams(mix.totalG)]
  ]);
  assert.deepEqual(bucketResults(lionMix).find(([label]) => label === 'Quart jars, at least'), ['Quart jars, at least', String(lionMix.jars)]);
  assert.deepEqual([mix.jars, lionMix.jars], [quartJarsFor(mix.ryeG), quartJarsFor(lionMix.ryeG)]);
  // The other forms on the page follow the plan too.
  const blend = between(page, '<form data-tool="substrate">', '</form>');
  assert.equal(Number(fieldValue(blend, 'spawn')), S.oyster.spawnPercent);
  for (const old of [/blue oyster/i, /grain bag/i, /lb grain bag/i, /Pounds of water/i]) assert.doesNotMatch(page, old);
});

test('calculators: the grain calculator opens on the plan’s method and sizes a batch for the buckets', () => {
  const page = calculatorsPage(withDefaults());
  const form = between(page, '<form data-tool="grain-hydration"', '</form>');
  const methods = optionsOf(form, 'method');
  assert.equal(methods[0][0], 'simmer', 'soak + simmer is the first, default method');
  assert.match(methods[0][1], /^Soak \+ simmer \(the plan’s method\)$/);
  assert.deepEqual(methods.map(([value]) => value).sort(), ['boil', 'direct', 'simmer', 'soak', 'topup']);
  assert.doesNotMatch(between(form, '<select name="method"', '</select>'), /selected/);

  assert.match(form, /data-batch="oyster"/);
  assert.deepEqual(optionsOf(form, 'batch'), [
    ['own', 'My own amount'],
    ['oyster', `One ${oysterName} bucket (${grams(spawnOf(S.oyster))} of spawn)`],
    ['lion', `One ${lionName} bucket (${grams(spawnOf(S.lion))} of spawn)`],
    ['pair', `One ${oysterName} and one ${lionName} bucket (${grams(spawnOf(S.oyster) + spawnOf(S.lion))} of spawn)`],
    ['all', `All ${inWords(S.buckets.length)} buckets (${grams(allSpawn)} of spawn)`]
  ]);
  // Each option fills in its buckets' dry grain added together; the pair is one bucket of each species.
  const ryeOf = species => dryGrainFor(spawnOf(species));
  const fills = { own: 0, oyster: ryeOf(S.oyster), lion: ryeOf(S.lion), pair: ryeOf(S.oyster) + ryeOf(S.lion),
    all: S.buckets.reduce((total, id) => total + ryeOf(id.startsWith('L') ? S.lion : S.oyster), 0) };
  for (const [key, grain] of Object.entries(fills)) assert.equal(batchGrain(key, ryeGain), grain, key);
  assert.equal(quartJarNote('rye', fills.pair, 1), `A quart jar takes about ${quartRye} of dry rye, so split this batch over at least ${quartJarsFor(fills.pair)} jars.`);
  assert.match(quartJarNote('rye', fills.pair, 1), /at least 3 jars\.$/);
  assert.equal(Number(fieldValue(form, 'start')), 250, 'the default is one oyster bucket');
  assert.equal(Number(fieldValue(form, 'jars')), 1);
  assert.match(form, /<option value="oyster" selected>/);
  for (const [key, amount, count] of [['oyster', 250, 1], ['lion', 300, 2], ['pair', 550, 3], ['all', 1100, 6]]) {
    assert.equal(recommendedBatchGrain(key, ryeGain), amount);
    assert.equal(recommendedBatchJars(key, ryeGain), count);
  }
  assert.match(form, /<select name="batch" aria-describedby="grain-batch-note">/);
  assert.match(form, /id="grain-batch-note">[^<]*small handling allowance, not a control jar\./);
  // The evidence note names both guides behind the quart-jar figure, with their links.
  const evidence = between(page, '<details class="grain-evidence">', '</details>');
  const quartNote = evidence.match(/<p>The quart-jar figure for rye[^]*?<\/p>/)?.[0] ?? '';
  assert.ok(quartNote.includes(`${quartRye} of dry rye`) && quartNote.includes('sellers’ guides, not tests'));
  for (const key of ['outGrowGrainJars', 'magicMycologyGrain']) assert.ok(cites(quartNote, key), key);
  const chips = between(page, '<nav class="chips" aria-label="Grain spawn tools">', '</nav>');
  assert.match(chips, /^<nav[^>]*>\s*<a class="chip" href="#plan\/grain">/, 'the plan’s grain step is the first chip');
  const pressure = between(page, 'id="calc-grain-pressure"', '</section>');
  assert.ok(pressure.includes(`${R.grainJar.cannerMinutes} minutes a load`) && pressure.includes('href="#plan/grain"'));
});

test('grain calculator: a drained batch below target points the other methods to the top-up', () => {
  const form = between(calculatorsPage(withDefaults()), '<form data-tool="grain-hydration"', '</form>');
  const topUp = optionsOf(form, 'method').find(([value]) => value === 'topup')[1];
  const pointer = ` To make it up with water, switch the preparation to “${topUp}”, which gives the amount per jar.`;
  const reading = (drained, method) => measuredResult(grainHydration({ start: 250, gain: ryeGain, moisture: 12, jars: 2, drained }), drained, method);
  for (const method of ['simmer', 'soak', 'boil']) {
    const [headline, detail] = reading(400, method);
    assert.match(headline, /^\S+ g below target for the batch\.$/, method);
    assert.ok(detail.endsWith(pointer), method);
  }
  // The top-up keeps its own answer, and a batch at or above target gets no pointer.
  assert.match(reading(400, 'topup')[0], /^Add .+ water total, or .+ per jar\.$/);
  const target = grainHydration({ start: 250, gain: ryeGain, moisture: 12, jars: 2 }).target;
  for (const [drained, method] of [[400, 'topup'], [target, 'simmer'], [target + 20, 'simmer']]) {
    assert.ok(!reading(drained, method).join(' ').includes('switch the preparation'), `${drained} g, ${method}`);
  }
});

test('grain calculator: a drained reading says whether it can be cooked as it is, with your first batch and the sources', () => {
  const range = `${G.moistureMin}–${G.moistureMax}% used for spawn grain`, own = G.soakResult;
  const plan = drained => grainHydration({ start: own.dryG, gain: ryeGain, moisture: 12, jars: 1, drained });
  const detail = drained => measuredResult(plan(drained), drained, 'soak')[1];
  assert.match(measuredResult(plan(own.drainedG), own.drainedG, 'soak')[0], /^14\.3 g below target/);
  assert.ok(detail(own.drainedG).includes(`Estimated moisture now 47.4%, inside the ${range}, so it can be cooked as it is.`));
  assert.ok(detail(380).includes(`, under the ${range}.`));
  assert.ok(detail(500).includes(`, over the ${range}.`));
  // The target and your batch both sit inside the range; a missing figure is never called enough.
  assert.equal(moistureCheck(plan(null).moisture), 'enough');
  assert.equal(moistureCheck(plan(own.drainedG).measured.moisture), 'enough');
  assert.deepEqual([G.moistureMin, G.moistureMax, G.moistureMin - 0.1, G.moistureMax + 0.1, NaN].map(moistureCheck), ['enough', 'enough', 'dry', 'wet', '']);

  const page = calculatorsPage(withDefaults());
  const batch = between(page, '<strong>Your first soak-only batch, January 1, 2027:</strong>', '</p>');
  for (const words of [`${own.dryG} g of rye in ${own.waterMl} mL of water`, `after ${own.hours} hours, weighed ${own.drainedG} g`, 'gained 67.2%', 'about 47.4% moisture: enough to cook']) assert.ok(batch.includes(words), words);
  const evidence = between(page, '<details class="grain-evidence">', '</details>');
  const source = between(evidence, '<p id="calc-grain-range">', '</p>');
  assert.ok(source.includes(`${G.moistureMin}–${G.moistureMax}% moisture`));
  for (const key of ['funguyMoisture', 'spawnGrainStudy', 'mushroomCultivator']) assert.ok(cites(source, key), key);
});

test('grain calculator: each moisture source links its appraised archive record, and only the study is in the Paper Archive', () => {
  const page = sourcesPage(), papers = paperArchivePage();
  for (const key of ['spawnGrainStudy', 'funguyMoisture', 'mushroomCultivator']) {
    const [, anchor, id] = page.match(new RegExp(`<li id="src-key-${key}">.*?class="src-archive" href="[^"]*#([^"]*)"[^>]*>Archive ([^<]*)</a></li>`)) ?? [];
    const record = catalog.find(row => row.id === id);
    assert.ok(record, `${key} links no archive record`);
    assert.equal(anchor, id.toLowerCase(), `${key} links its record’s anchor`);
    assert.equal(record.review, 'Appraised source', `${key}: ${id} is appraised`);
    assert.equal(record.url, extraSources[key][1], `${key}: ${id} has the page’s url`);
    assert.equal(papers.includes(`id="paper-${anchor}"`), key === 'spawnGrainStudy', `${id} (${record.kind}) in the Paper Archive`);
  }
  // The study was read in full, and its card says what it can’t show.
  const card = between(papers, 'id="paper-s132"', '</details>');
  for (const words of ['Full-text appraisal', 'Moisture after hydration and autoclaving was 47.9% for rye', 'cannot say which moisture is best']) assert.ok(card.includes(words), words);
});

test('grain calculator: for rye, what a quart jar takes, and the fewest jars when the batch overfills them', () => {
  const takes = `A quart jar takes about ${quartRye} of dry rye`;
  // At or under the upper figure in each jar: the figure alone.
  for (const [start, count] of [[dryGrainFor(spawnOf(S.oyster)), 1], [G.quartRyeMaxG, 1], [G.quartRyeMaxG * 2, 2], [dryGrainFor(spawnOf(S.lion)), 2]]) {
    assert.equal(quartJarNote('rye', start, count), `${takes}.`, `${start} g in ${count}`);
  }
  // Over it: the fewest jars that keep each at or under it.
  for (const [start, count] of [[dryGrainFor(spawnOf(S.lion)), 1], [G.quartRyeMaxG * 2 + 1, 2], [1014, 1], [1014, 4]]) {
    const fewest = quartJarsFor(start);
    assert.ok(fewest > count);
    assert.equal(quartJarNote('rye', start, count), `${takes}, so split this batch over at least ${fewest} jars.`, `${start} g in ${count}`);
  }
  assert.match(quartJarNote('rye', 1014, 1), /at least 5 jars\.$/, 'all four buckets’ rye');
  for (const grain of ['oats', 'wheat', 'millet', 'sorghum', 'popcorn', 'custom']) assert.equal(quartJarNote(grain, 1014, 1), '', grain);
});

test('the plan, the grain bench card and the handbook give the dry rye and the quart jars for each bucket', () => {
  const state = withDefaults();
  const amounts = [rye(S.oyster), rye(S.lion)];
  assert.deepEqual([jarsInWords(1), jarsInWords(2), jarsInWords(5)], ['one jar', 'two jars', 'five jars'], 'jar agrees with the count');

  const step = between(planPage(state), 'id="plan-grain"', 'id="plan-food"');
  const todo = [...between(step, '<ul class="sg-todo">', '</ul>').matchAll(/<li>(.*?)<\/li>/g)].map(([, text]) => text);
  for (const amount of amounts) assert.ok(todo[0].includes(`${amount} for each`), `the plan’s first grain to-do gives ${amount}`);
  assert.match(todo[0], /rounding up leaves a small allowance/);
  assert.match(todo[0], /href="#calculators\/grain"/);
  assert.equal(step.split('href="#calculators/grain"').length, 2, 'the step links to the calculator once');
  assert.equal(todo[1], `A quart jar takes about ${quartRye} of dry rye, so that is ${jars(S.oyster)} for a ${oysterName} bucket and ${jars(S.lion)} for a ${lionName} bucket. Add one more jar, with its own rye, for the control.`);
  assert.ok(step.includes('The rye a quart jar takes comes from two sellers’ guides, Out-Grow and Magic Mycology.'));
  for (const key of ['outGrowGrainJars', 'magicMycologyGrain']) assert.ok(cites(step, key), `the plan step cites ${key}`);

  // The card lays out the rye alone, short enough for the card; the plan step carries the explanation.
  const card = between(cardsPage(), 'id="card-grain"', '</article>');
  const items = [...between(card, '<ul class="sc-checks">', '</ul>').matchAll(/<li>([^<]*)<\/li>/g)].map(([, text]) => text);
  assert.equal(items[0], `Whole rye: recommended ${amounts[0]} dry for each ${oysterName} bucket and ${amounts[1]} for each ${lionName} bucket, soaked about ${G.soakHours} hours`);
  assert.equal(items[1], 'A stockpot and a colander');
  assert.equal(items[2], `Quart jars with filtered, ported lids: ${jars(S.oyster)} for a ${oysterName} bucket or ${jars(S.lion)} for a ${lionName} bucket, and one more for the control`);
  assert.ok(card.includes(`<dt>Dry rye</dt><dd>Recommended: ${amounts[0]} a ${oysterName} bucket, ${amounts[1]} a ${lionName} bucket</dd></div><div><dt>A quart jar</dt><dd>About ${quartRye} of dry rye</dd>`));
  for (const key of ['outGrowGrainJars', 'magicMycologyGrain']) assert.ok(cites(card, key), `the card cites ${key}`);

  const handbook = between(bucketPlanPage(state), '<h3 id="bucket-plan-spawn">', '</li>');
  for (const amount of amounts) assert.ok(handbook.includes(`${amount}`), `the handbook gives ${amount}`);
  assert.ok(handbook.endsWith(`at the calculator’s rye target. A quart jar takes about ${quartRye} of dry rye, so plan ${jars(S.oyster)} for a ${oysterName} bucket and ${jars(S.lion)} for a ${lionName} bucket, plus the control jar. <a href="#calculators/grain">Grain jar hydration</a></p></li>`));
  assert.ok(cites(between(bucketPlanPage(state), '<h3 id="bucket-plan-spawn">', '</section>'), 'outGrowGrainJars'));
});

test('fix page: the grain stage is about your grain jars, with the same rows', () => {
  assert.equal(fixStages.find(([id]) => id === 'grain')[1], 'Grain jars');
  const rows = fixRows.filter(([stage]) => stage === 'grain');
  assert.deepEqual(rows.map(([, id]) => id), ['nostart', 'stall', 'green', 'sour', 'droplets', 'pins', 'waiting']);
  for (const [, id, see] of rows) assert.doesNotMatch(see, /\bbag/i, id);
  const section = between(fixPage(), 'id="fix-grain"', '</section>');
  assert.doesNotMatch(section, /massage/i);
  assert.match(section, /shake the jar/);
  assert.match(section, /Plan step: Grain jars/);
  const otherBags = section.replace('a bought grain bag', '').replaceAll(/seal it in a bag/gi, '');
  assert.doesNotMatch(otherBags, /\bbag/i, 'a bag only for the bought grain bag and for sealing a suspect jar');
});
