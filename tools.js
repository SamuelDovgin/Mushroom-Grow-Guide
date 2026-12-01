import { escape, grams, gramsPerPound, usd } from './journal.js';
import { sources } from './content.js';

export const link = key => `<a href="${sources[key][1]}">${sources[key][0]}</a>`;

const recipes = [
  ['Sautéed oyster mushrooms', 'Tear into bite-sized pieces. Brown in a wide skillet, then stir in garlic and butter. Season to taste.', [['Oil', 12], ['Butter', 14], ['Garlic', 6]]],
  ['Pan-seared lion’s mane', 'Slice into thick steaks. Sear both sides, then baste with butter and garlic until cooked through.', [['Oil', 12], ['Butter', 20], ['Garlic', 5]]],
  ['Shiitake stir-fry', 'Remove tough stems. Slice and brown the caps, then toss with garlic and soy sauce.', [['Oil', 12], ['Soy sauce', 16], ['Garlic', 6]]]
];

function number(name, label, value, min = 0, max = 1000000) {
  return `<label>${label} <input required type="number" name="${name}" value="${value}" min="${min}" max="${max}" step="any"></label>`;
}

const substrateBlends = {
  hardwood: { label: '100% hardwood', hardwood: 1 },
  coir: { label: '75% hardwood / 25% coir', hardwood: .75, other: 'Coconut coir' },
  masters: { label: '50% hardwood / 50% soy hulls', hardwood: .5, other: 'Soy hull pellets' }
};
const wholeNumber = new Intl.NumberFormat('en-US');
const pounds = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const metrics = entries => '<dl class="metrics">' + entries.map(([label, value]) =>
  `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('') + '</dl>';

export const substrateCalculator = (dry = false) => `<section class="panel grow-calculator">
  <h2>Substrate recipe calculator</h2>
  <p>Scale an oyster block by dry or hydrated weight. The blend percentages apply to dry ingredients.</p>
  <form data-tool="substrate"><div class="fields">
    <label>Substrate blend <select name="blend">${Object.entries(substrateBlends).map(([key, { label }]) =>
      `<option value="${key}" ${key === (dry ? 'hardwood' : 'masters') ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    <label>Weight basis <select name="basis">
      <option value="dry" ${dry ? 'selected' : ''}>Dry ingredients</option>
      <option value="hydrated" ${dry ? '' : 'selected'}>Hydrated substrate before spawn</option>
    </select></label>
    ${number('weight', 'Batch weight (g)', dry ? 500 : 2268, .1)}
    ${number('moisture', 'Target moisture by weight (%)', 60, 1, 99)}
    ${number('spawn', 'Grain spawn (% of hydrated substrate)', 10, 0, 100)}
  </div><div class="result" data-output role="status"></div></form>
  <p class="help">The 60% starting point assumes completely dry ingredients and excludes spawn. Check the hydrated mix for standing water and follow your substrate protocol. Use the same spawn rate for each block in a comparison. ${link('substrate')}</p>
</section>`;

export const spawnCalculator = () => `<section class="panel grow-calculator">
  <h2>Grain spawn expansion calculator</h2>
  <p>Estimate how many jars one fully colonized parent could produce with no losses.</p>
  <form data-tool="spawn"><div class="fields">
    <label>New jars per parent <select name="ratio">
      <option value="3">3 jars</option><option value="5" selected>5 jars</option><option value="10">10 jars</option>
    </select></label>
    <label>Expansion generations <input type="number" name="generations" required min="0" max="8" step="1" value="3"></label>
    <label>How many jars continue? <select name="strategy">
      <option value="all">Expand every jar</option><option value="one">Keep one jar per generation for expansion</option>
    </select></label>
  </div><div class="result" data-output role="status"></div></form>
  <p class="help">G0 is the original jar. Each generation shows newly colonized jars, excluding spent parents. Reserve-one counts jars set aside for fruiting across the displayed generations.</p>
</section>`;

export const calculators = () => `<div class="two">
  <section class="panel"><h2>Harvest economics</h2><p>Compare your delivered batch cost with store prices.</p>
    <form data-tool="cost"><div class="fields">
      ${number('cost', 'Batch cost ($)', 28)}${number('weight', 'Fresh harvest (g)', 775, .1)}
      ${number('store', 'Store price ($/lb)', 16)}${number('dry', 'Dry substrate (g, optional)', '', .1).replace('required ', '')}
    </div><p class="result" data-output role="status"></p></form>
  </section>
  ${substrateCalculator()}${spawnCalculator()}</div>`;

export const cooking = () => `<section class="panel"><h2>Scale a skillet recipe</h2><form data-tool="cooking"><div class="fields">
  <label>Recipe <select name="recipe">${recipes.map(([title], index) => `<option value="${index}">${title}</option>`).join('')}</select></label>
  ${number('weight', 'Fresh harvest (g)', 250, .1)}</div><div class="result" data-output role="status"></div></form>
  <p class="help">${link('cook')} · ${link('recipes')}</p></section>`;

export const finder = () => `<section class="panel"><form data-tool="finder"><div class="fields">
  <label>What matters most? <select name="goal"><option value="easy">Easiest first harvest</option><option value="value">Lowest ongoing cost</option><option value="variety">Try a different culinary species</option><option value="outdoor">Low-maintenance outdoor growing</option></select></label>
  <label>Starting budget <select name="budget"><option value="low">Under $25</option><option value="mid" selected>$25–75</option><option value="high">$75+</option></select></label>
  <label>Typical indoor temperature <select name="temperature"><option value="cool">Cool (55–65°F)</option><option value="normal" selected>Moderate (65–75°F)</option><option value="warm">Warm (75–85°F)</option></select></label>
  </div><div class="result" data-output role="status"></div></form></section>`;

export function refreshTool(form) {
  const output = form.querySelector('[data-output]');
  if (!form.checkValidity()) {
    output.textContent = 'Enter values within the ranges shown.';
    return;
  }
  const values = Object.fromEntries(new FormData(form));
  const weight = Number(values.weight);
  switch (form.dataset.tool) {
    case 'cost': {
      const costPerPound = Number(values.cost) * gramsPerPound / weight;
      const retail = Number(values.store) * weight / gramsPerPound;
      output.textContent = usd(costPerPound) + '/lb grown · ' + usd(retail) + ' to buy an equivalent harvest' +
        (values.dry ? ' · ' + (100 * weight / Number(values.dry)).toFixed(1) + '% biological efficiency' : '');
      break;
    }
    case 'substrate': {
      const moisture = Number(values.moisture) / 100;
      const hydrated = values.basis === 'dry' ? weight / (1 - moisture) : weight;
      const dryWeight = hydrated * (1 - moisture);
      const blend = substrateBlends[values.blend];
      const hardwood = dryWeight * blend.hardwood;
      const entries = [['Hardwood pellets', grams(hardwood)]];
      if (blend.other) entries.push([blend.other, grams(dryWeight - hardwood)]);
      entries.push(
        ['Water to add', grams(hydrated - dryWeight)],
        ['Hydrated substrate', grams(hydrated) + ' (' + pounds.format(hydrated / gramsPerPound) + ' lb)'],
        ['Grain spawn to add', grams(hydrated * Number(values.spawn) / 100)]
      );
      output.innerHTML = metrics(entries) + (values.blend === 'masters'
        ? '<p>Soy hulls require a suitable sterilization process. <a href="#lab/masters">See the Master’s Mix method</a>.</p>' : '');
      break;
    }
    case 'spawn': {
      const ratio = Number(values.ratio);
      const generations = Number(values.generations);
      const reserveOne = values.strategy === 'one';
      const jars = Array.from({ length: generations + 1 }, (_, generation) =>
        [`G${generation}`, wholeNumber.format(ratio ** (reserveOne ? Math.min(generation, 1) : generation))]);
      const summary = reserveOne
        ? `${wholeNumber.format(generations * (ratio - 1))} jars set aside for fruiting, 1 reserved for expansion`
        : `${jars.at(-1)[1]} jars in G${generations}`;
      output.innerHTML = `<strong>${summary}</strong>` + metrics(jars);
      break;
    }
    case 'cooking': {
      const [, instructions, ingredients] = recipes[Number(values.recipe)];
      output.innerHTML = '<p>' + ingredients.map(([name, base]) => escape(name) + ' ' + grams(base * weight / 250)).join(' · ') + '</p><p>' + instructions + '</p>';
      break;
    }
    case 'finder': {
      const strain = { cool: 'a cool-fruiting blue or grey oyster', normal: 'a pearl or grey oyster', warm: 'a warm-fruiting pink oyster' }[values.temperature];
      const budget = { low: 'Compare delivered prices or look for local pickup under $25.', mid: 'Budget for one kit and any supplies it excludes.', high: 'Start with one batch and save the rest of the budget for the next grow.' }[values.budget];
      const choices = {
        easy: ['Ready-to-fruit oyster kit', 'Look for ' + strain + ' kit rated for your room. ' + budget, 'suppliers', 'Compare beginner kits'],
        value: ['Oyster bucket', 'After your first kit, try ' + strain + ' strain from a spawn supplier. ' + budget, 'recipes', 'Read the bucket guide'],
        variety: ['Ready-to-fruit lion’s mane kit', (values.temperature === 'warm' ? 'Check that you have a cooler spot matching the kit directions. ' : 'Confirm your room fits the supplier’s fruiting range. ') + budget, 'species', 'Explore species'],
        outdoor: ['Shiitake logs or a wine cap bed', 'Choose a shaded outdoor site and check the species’ local seasonal timing. Start with one log or a small bed.', 'species', 'Compare outdoor species']
      };
      const [title, text, route, label] = choices[values.goal];
      output.innerHTML = `<strong>${title}</strong><p>${text}</p><a href="#${route}">${label}</a>`;
      break;
    }
  }
}
