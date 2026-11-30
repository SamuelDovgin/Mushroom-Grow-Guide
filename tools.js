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

export const calculators = () => `<div class="two">
  <section class="panel"><h2>Harvest economics</h2><p>Compare your delivered batch cost with store prices.</p>
    <form data-tool="cost"><div class="fields">
      ${number('cost', 'Batch cost ($)', 28)}${number('weight', 'Fresh harvest (g)', 775, .1)}
      ${number('store', 'Store price ($/lb)', 16)}${number('dry', 'Dry substrate (g, optional)', '', .1).replace('required ', '')}
    </div><p class="result" data-output role="status"></p></form>
  </section>
  <section class="panel"><h2>Substrate calculator</h2><p>Scale the dry ingredients and water for a 50:50 hardwood and soy hull blend, assuming dry starting materials.</p>
    <form data-tool="substrate"><div class="fields">
      ${number('weight', 'Target hydrated weight (g)', 2268, .1)}
      ${number('moisture', 'Target moisture by mass (%)', 60, 1, 99)}
    </div><p class="result" data-output role="status"></p></form>
    <p class="help">Use the moisture target and substrate treatment in your chosen protocol. ${link('substrate')}</p>
  </section></div>`;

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
      const water = weight * Number(values.moisture) / 100;
      const each = (weight - water) / 2;
      output.textContent = grams(each) + ' hardwood · ' + grams(each) + ' soy hulls · ' + grams(water) + ' water';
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
