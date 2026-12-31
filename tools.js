import { escape, grams, gramsPerPound, usd, localDate, displayDate } from './journal.js';
import { sources } from './content.js';
import { R } from './route.js';
import { bucketMix, staggerPlan, harvestTotals, costPerPound, biologicalEfficiency, substrateMix, spawnExpansion, scaleRecipe, ryeGain } from './calc.js';
import { grainTools, refreshGrainTool } from './grain-hydration.js';
import { fruits } from './planner-model.js';
import { refreshEnergyTool } from './substrate-energy.js';
import { refreshChamberTool } from './fruiting-chamber.js';

export const link = key => `<a href="${sources[key][1]}">${sources[key][0]}</a>`;

const recipes = [
  ['Sautéed oyster mushrooms', 'Tear into bite-sized pieces. Brown in a wide skillet, then stir in garlic and butter. Season to taste.', [['Oil', 12], ['Butter', 14], ['Garlic', 6]]],
  ['Pan-seared lion’s mane', 'Slice into thick steaks. Sear both sides, then baste with butter and garlic until cooked through.', [['Oil', 12], ['Butter', 20], ['Garlic', 5]]],
  ['Shiitake stir-fry', 'Remove tough stems. Slice and brown the caps, then toss with garlic and soy sauce.', [['Oil', 12], ['Soy sauce', 16], ['Garlic', 6]]]
];

function number(name, label, value, min = 0, max = 1000000, step = 'any') {
  return `<label>${label} <input required type="number" name="${name}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;
}

const substrateBlends = {
  hardwood: { label: '100% hardwood', hardwood: 1 },
  coir: { label: '75% hardwood / 25% coir', hardwood: .75, other: 'Coconut coir' },
  masters: { label: '50% hardwood / 50% soy hulls', hardwood: .5, other: 'Soy hull pellets' }
};
const wholeNumber = new Intl.NumberFormat('en-US');
const pounds = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const one = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const metrics = entries => '<dl class="metrics">' + entries.map(([label, value]) =>
  `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('') + '</dl>';

/* ---------- On the route ---------- */
// The bucket form follows your handbook (R.bucketPlan): [name, the handbook's numbers] for each mushroom.
const S = R.bucketPlan;
const bucketSpecies = { oyster: [R.parent.name, S.oyster], lion: [R.second.name, S.lion] };
const ryeFactor = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(1 + ryeGain / 100);
// The bucket's result tiles, [label, value] from bucketMix. Qualifiers sit in the short labels, so every label and
// value fits on one line.
export const bucketResults = mix => [
  [`Water (≈${one.format(mix.waterG / 1000)} L)`, grams(mix.waterG)],
  ['Hydrated pellets', grams(mix.hydratedG)],
  ['Added water share', `${one.format(mix.addedWaterPercent)}%`],
  ['Grain spawn', grams(mix.spawnG)],
  ['Dry rye, recommended', grams(mix.recommendedRyeG)],
  ['Quart jars, recommended', wholeNumber.format(mix.recommendedJars)],
  ['Dry rye, at least', grams(mix.ryeG)],
  ['Quart jars, at least', wholeNumber.format(mix.jars)],
  ['Packed bucket', grams(mix.totalG)]
];

const bucketCalculator = () => `<section class="panel grow-calculator" id="calc-bucket">
  <h2>Size a bucket</h2>
  <p>Pellets, water and grain spawn for one of your ${S.gallons}-gallon buckets, and the dry rye to cook for that spawn. The defaults are your handbook’s: ${grams(S.pelletsG)} of pellets, ${grams(S.waterG)} of water, and spawn at ${S.oyster.spawnPercent}% for ${R.parent.name.toLowerCase()} or ${S.lion.spawnPercent}% for ${R.second.name.toLowerCase()}.</p>
  <form data-tool="bucket" data-species="oyster"><div class="fields">
    <label>Mushroom <select name="species">${Object.entries(bucketSpecies).map(([value, [name]]) => `<option value="${value}">${name}</option>`).join('')}</select></label>
    ${number('pellets', 'Dry pellets (g)', S.pelletsG, 1, 20000)}
    ${number('ratio', 'Grams of water per gram of pellets', S.waterG / S.pelletsG, 0.5, 3)}
    ${number('spawn', 'Grain spawn (% of the hydrated pellets)', S.oyster.spawnPercent, 0, 100)}
  </div><div class="result" data-output role="status"></div></form>
  <p class="help">If the mix won’t fit the bucket, weigh what fits and lower the dry pellets to match; <a href="#bucket-plan/recipe">your handbook’s recipe</a> has a table for scaling down.</p>
  <p class="help">The dry rye is the spawn’s weight divided by ${ryeFactor}, from the <a href="#calculators/grain">grain calculator’s</a> rye target, rounded up to a whole gram. The standard oyster bucket uses ${R.grainJar.oysterDefaultRyeG} g as its recommended starting batch; other amounts round the minimum up to the next ${R.grainJar.ryeRoundG} g for a small allowance. A quart jar takes about ${R.grainJar.quartRyeMinG}–${R.grainJar.quartRyeMaxG} g of dry rye, and the control jar needs its own.</p>
</section>`;

const staggerCalculator = state => `<section class="panel grow-calculator" id="calc-stagger">
  <h2>Space out the buckets</h2>
  <p>Dates to inject each load of grain jars, pack each bucket and refresh Jar B, so a new bucket is ready as the last one winds down.</p>
  <form data-tool="stagger"><div class="fields">
    <label>First load of grain jars injected <input required type="date" name="start" value="${state?.plan?.done?.grain1 || localDate()}"></label>
    ${number('every', 'Weeks between buckets', R.timing.nextBucketWeeks, 1, 12, 1)}
    ${number('buckets', 'How many buckets to plan', 4, 1, 12, 1)}
  </div><div class="result" data-output role="status"></div></form>
  <p class="help">Assumes about 3 weeks for a load of grain jars, pins about ${R.bucket.pinsWeeks} weeks after packing and about ${R.bucket.pickWeeks} weeks of picking, with Jar B refreshed every 6 weeks. Your own dates in the grow planner beat these estimates.</p>
</section>`;

// The cost per pound from the batches that fruit; grain, broth and plates go into a bucket, not onto the scale.
function costFromRecords(state) {
  const totals = harvestTotals((state?.grows ?? []).filter(fruits));
  if (!totals.batches) return '<p class="help">Once your batches have a cost and a harvest in the <a href="#grows">grow planner</a>, your real cost per pound shows here.</p>';
  return metrics([
    ['Harvested so far', grams(totals.grams)],
    ['Batches with a cost', `${totals.costed} of ${totals.batches}`],
    ['Your cost per pound', totals.perPound ? usd(totals.perPound) : '—']
  ]);
}

export const costCalculator = state => `<section class="panel grow-calculator" id="calc-cost">
  <h2>What your harvests cost</h2>
  <h3>From your records</h3>
  ${costFromRecords(state)}
  <h3>Try a number</h3>
  <form data-tool="cost"><div class="fields">
    ${number('cost', 'Batch cost ($)', 25, 0)}${number('weight', 'Fresh harvest (g)', 1000, .1)}
    ${number('store', 'Store price ($/lb)', 16)}${number('dry', 'Dry pellets (g, optional)', '', .1).replace('required ', '')}
  </div><p class="result" data-output role="status"></p></form>
</section>`;

/* ---------- Reference: not on the route ---------- */
export const substrateCalculator = (dry = true) => `<section class="panel grow-calculator">
  <h3>Substrate blend calculator</h3>
  <p>Scale a block by dry or hydrated weight. The blend percentages apply to dry ingredients. Soy hull blends need sterilizing, which the plan avoids.</p>
  <form data-tool="substrate"><div class="fields">
    <label>Substrate blend <select name="blend">${Object.entries(substrateBlends).map(([key, { label }]) =>
      `<option value="${key}" ${key === 'hardwood' ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <label>Weight basis <select name="basis">
      <option value="dry" ${dry ? 'selected' : ''}>Dry ingredients</option>
      <option value="hydrated" ${dry ? '' : 'selected'}>Hydrated substrate before spawn</option>
    </select></label>
    ${number('weight', 'Batch weight (g)', dry ? 500 : 2268, .1)}
    ${number('moisture', 'Target moisture by weight (%)', 60, 1, 99)}
    ${number('spawn', 'Grain spawn (% of hydrated substrate)', S.oyster.spawnPercent, 0, 100)}
  </div><div class="result" data-output role="status"></div></form>
  <p class="help">The 60% starting point assumes completely dry ingredients and excludes spawn. ${link('substrate')}</p>
</section>`;

export const spawnCalculator = () => `<section class="panel grow-calculator">
  <h3>Grain-to-grain expansion</h3>
  <p>How many jars one colonized parent could make with no losses. The plan starts every load of grain jars from Jar B, so this is for reference.</p>
  <form data-tool="spawn"><div class="fields">
    <label>New jars per parent <select name="ratio">
      <option value="3">3 jars</option><option value="5" selected>5 jars</option><option value="10">10 jars</option>
    </select></label>
    <label>Expansion generations <input type="number" name="generations" required min="0" max="8" step="1" value="3"></label>
    <label>How many jars continue? <select name="strategy">
      <option value="all">Expand every jar</option><option value="one">Keep one jar per generation for expansion</option>
    </select></label>
  </div><div class="result" data-output role="status"></div></form>
  <p class="help">G0 is the original jar. Each generation shows newly colonized jars, excluding spent parents.</p>
</section>`;

export const calculatorsPage = state => `${bucketCalculator()}${staggerCalculator(state)}${costCalculator(state)}
  ${grainTools()}
  <details class="panel calc-more" id="calc-other"><summary><strong>Other calculators, not on the route</strong> <span>Blends with coir or soy hulls, and grain-to-grain expansion</span></summary>
    <div class="two">${substrateCalculator()}${spawnCalculator()}</div></details>`;

export const cooking = () => `<section class="panel"><h2>Scale a skillet recipe</h2><form data-tool="cooking"><div class="fields">
  <label>Recipe <select name="recipe">${recipes.map(([title], index) => `<option value="${index}">${title}</option>`).join('')}</select></label>
  ${number('weight', 'Fresh harvest (g)', 250, .1)}</div><div class="result" data-output role="status"></div></form>
  <p class="help">${link('cook')} · ${link('recipes')}</p></section>`;

// Find your method: three questions, one suggestion. Restored on 2 December 2026 from the guide's first
// version, with a fifth goal for keeping one culture for years, which is this guide's own plan.
export const finderPage = () => `<section class="panel finder-panel"><h2>Three questions</h2><form data-tool="finder"><div class="fields">
  <label>What matters most? <select name="goal"><option value="easy">Easiest first harvest</option><option value="culture">Keep one culture for years</option><option value="value">Lowest ongoing cost</option><option value="variety">Try a different culinary species</option><option value="outdoor">Low-maintenance outdoor growing</option></select></label>
  <label>Starting budget <select name="budget"><option value="low">Under $25</option><option value="mid" selected>$25–75</option><option value="high">$75+</option></select></label>
  <label>Typical indoor temperature <select name="temperature"><option value="cool">Cool (55–65 °F)</option><option value="normal" selected>Moderate (65–75 °F)</option><option value="warm">Warm (75–85 °F)</option></select></label>
  </div><div class="result" data-output role="status"></div></form></section>
  <section class="panel finder-route"><h2>Where this guide’s plan sits</h2><p>It answers “keep one culture for years”: a ready-to-fruit ${R.parent.name.toLowerCase()} kit first, cloned onto agar, banked as a fridge vault, and grown on in drilled buckets. It needs a still-air box and an Instant Pot, and the bench order costs more than a kit, but each later bucket costs a grain bag and some pellets.</p>
  <p class="chips"><a class="chip" href="#plan">The plan</a><a class="chip" href="#grow-methods/compare">Every method compared</a><a class="chip" href="#start">Start here</a></p></section>`;

function finderAnswer(values) {
  const strain = { cool: 'a cool-fruiting blue or grey oyster', normal: 'a pearl or grey oyster', warm: 'a warm-fruiting pink oyster' }[values.temperature];
  const budget = { low: 'Compare delivered prices; sales bring several kits under $25.', mid: 'Budget for one kit and anything it leaves out.', high: 'Start with one batch and save the rest for the next grow.' }[values.budget];
  const choices = {
    easy: ['A ready-to-fruit oyster kit', `Look for ${strain} kit rated for your room. ${budget}`, 'kits', 'Compare kits'],
    culture: ['Fruit a kit, then clone and bank it', `Start from ${values.temperature === 'warm' ? 'a pearl or blue oyster kit fruited in your coolest spot, since pink oyster suits a warm room but can’t be banked in the fridge' : `${strain} kit`}. Clone a young mushroom onto agar and keep a fridge vault of copies: this is the guide’s plan.`, 'plan', 'Open the plan'],
    value: ['An oyster bucket', `After your first kit, a drilled bucket of plain hardwood pellets with grain spawn is the cheapest method to repeat. Try ${strain} strain. ${budget}`, 'recipes', 'Recipes'],
    variety: ['A ready-to-fruit lion’s mane kit', `${values.temperature === 'warm' ? 'Find a cooler spot that matches the kit’s directions. ' : 'Check that your room fits the seller’s fruiting range. '}${budget}`, 'mushroom-tiers', 'Choose a species'],
    outdoor: ['Shiitake logs or a wine cap bed', 'Choose a shaded outdoor site and check the species’ local season. Start with one log or a small bed.', 'mushroom-tiers/guide', 'Six common mushrooms']
  };
  const [title, text, route, label] = choices[values.goal];
  return `<strong>${title}</strong><p>${text.trim()}</p><a href="#${route}">${label}</a>`;
}

export function refreshTool(form) {
  if (['grain-hydration', 'grain-curve'].includes(form.dataset.tool)) return refreshGrainTool(form);
  if (form.dataset.tool === 'energy') return refreshEnergyTool(form);
  if (form.dataset.tool === 'chamber') return refreshChamberTool(form);
  // A new mushroom in the bucket form resets the spawn rate to that species' handbook rate, and changes nothing else.
  if (form.dataset.tool === 'bucket' && form.dataset.species !== form.elements.species.value) {
    form.dataset.species = form.elements.species.value;
    form.elements.spawn.value = bucketSpecies[form.dataset.species][1].spawnPercent;
  }
  const output = form.querySelector('[data-output]');
  if (!form.checkValidity()) {
    output.textContent = 'Enter values within the ranges shown.';
    return;
  }
  const values = Object.fromEntries(new FormData(form));
  const weight = Number(values.weight);
  switch (form.dataset.tool) {
    case 'bucket': {
      const mix = bucketMix({ pelletsG: Number(values.pellets), waterRatio: Number(values.ratio), spawnPercent: Number(values.spawn) });
      output.innerHTML = metrics(bucketResults(mix));
      break;
    }
    case 'stagger': {
      const plan = staggerPlan(values.start, Number(values.every), Number(values.buckets));
      output.innerHTML = `<div class="table-wrap"><table class="oyster-table"><caption>Bucket dates</caption><thead><tr><th scope="col">Bucket</th><th scope="col">Inject grain</th><th scope="col">Pack</th><th scope="col">Pins about</th><th scope="col">Picking ends about</th></tr></thead>
        <tbody>${plan.rows.map(row => `<tr><th scope="row">${row.bucket}</th><td>${displayDate(row.inject)}</td><td>${displayDate(row.pack)}</td><td>${displayDate(row.pins)}</td><td>${displayDate(row.lastPick)}</td></tr>`).join('')}</tbody></table></div>
        <p><strong>Refresh Jar B on:</strong> ${plan.jarB.map(displayDate).join(' · ')}</p>`;
      break;
    }
    case 'cost': {
      const perPound = costPerPound(Number(values.cost), weight);
      const retail = Number(values.store) * weight / gramsPerPound;
      const be = values.dry ? biologicalEfficiency(weight, Number(values.dry)) : null;
      output.textContent = usd(perPound) + '/lb grown · ' + usd(retail) + ' to buy an equivalent harvest' + (be !== null ? ' · ' + be.toFixed(1) + '% biological efficiency' : '');
      break;
    }
    case 'substrate': {
      const blend = substrateBlends[values.blend];
      const mix = substrateMix({ weight, basis: values.basis, moisturePercent: Number(values.moisture), hardwoodFraction: blend.hardwood, spawnPercent: Number(values.spawn) });
      const entries = [['Hardwood pellets', grams(mix.hardwood)]];
      if (blend.other) entries.push([blend.other, grams(mix.other)]);
      entries.push(
        ['Water to add', grams(mix.water)],
        ['Hydrated substrate', grams(mix.hydrated) + ' (' + pounds.format(mix.hydrated / gramsPerPound) + ' lb)'],
        ['Grain spawn to add', grams(mix.spawn)]
      );
      output.innerHTML = metrics(entries) + (values.blend === 'masters'
        ? '<p>Soy hulls need sterilizing in a 15 psi canner or bought sterile bags. <a href="#grow-methods/substrate">Why the plan skips them</a>.</p>' : '');
      break;
    }
    case 'spawn': {
      const generations = Number(values.generations);
      const expansion = spawnExpansion(Number(values.ratio), generations, values.strategy === 'one');
      const jars = expansion.jars.map((count, generation) => [`G${generation}`, wholeNumber.format(count)]);
      const summary = expansion.setAside !== null
        ? `${wholeNumber.format(expansion.setAside)} jars set aside for fruiting, 1 reserved for expansion`
        : `${jars.at(-1)[1]} jars in G${generations}`;
      output.innerHTML = `<strong>${summary}</strong>` + metrics(jars);
      break;
    }
    case 'finder': {
      output.innerHTML = finderAnswer(values);
      break;
    }
    case 'cooking': {
      const [, instructions, ingredients] = recipes[Number(values.recipe)];
      output.innerHTML = '<p>' + scaleRecipe(ingredients, weight).map(([name, amount]) => escape(name) + ' ' + grams(amount)).join(' · ') + '</p><p>' + instructions + '</p>';
      break;
    }
  }
}
