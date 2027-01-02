// The grow planner's recipes: one card for each thing you make (agar dishes, broth, grain, a bucket or bag of each
// species, the vault), with its ratio, a box that sizes it, and its steps; and, in a batch's drawer, that batch's own
// recipe, with its prep steps to tick and the grams it was planned at beside the grams you weighed. Every number is
// printed from route.js, or worked out from it by calc.js, so the planner, the handbook and the calculators agree. The
// mix bars' three colors are fixed by what they stand for: wood or grain, water, spawn.
import { R, potWater, sessions } from './route.js';
import { bucketMix, dryGrainFor, quartJarsFor } from './calc.js';
import { escape, grams, numberInput } from './journal.js';
import { inWords } from './bucket-plan.js';
import { grainRecipe, isBucket, kindOf, recipeFor, vesselOf } from './planner-model.js';
import { bankArt, stepArt } from './planner-art.js';
import { ownName, plural, together, wholeDate } from './planner-words.js';

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const oneDigit = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const g = value => grams(Math.round(value));
const mL = value => `${whole.format(Math.round(value))} mL`;
const S = R.bucketPlan, G = R.grainJar;
const range = ([low, high], unit = ' g') => `${whole.format(low)}–${whole.format(high)}${unit}`;

/* ---------- The mix bar ---------- */
// A mix as one bar: a block for each part, as wide as its share by weight, its percent inside where there is room, and a
// key under it with every amount. parts: [slot, name, grams], slot 'dry', 'water' or 'spawn'.
export function mixBar(parts, name) {
  const total = parts.reduce((sum, [, , amount]) => sum + amount, 0);
  if (!(total > 0)) return '';
  const share = amount => 100 * amount / total;
  return `<div class="gp-mix">
    <div class="gp-mix-bar" aria-hidden="true">${parts.map(([slot, , amount]) => `<span class="is-${slot}" style="flex-grow:${oneDigit.format(share(amount)).replace(',', '')}">${share(amount) >= 9 ? `${Math.round(share(amount))}%` : ''}</span>`).join('')}</div>
    <ul class="gp-mix-key" aria-label="${escape(name)}, by weight">${parts.map(([slot, label, amount]) => `<li><i class="is-${slot}" aria-hidden="true"></i><span>${label}</span> <strong>${g(amount)}</strong> <small>${Math.round(share(amount))}%</small></li>`).join('')}</ul>
  </div>`;
}

/* ---------- The recipe cards ---------- */
const amounts = rows => `<dl class="gp-amounts">${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${together(value)}</dd></div>`).join('')}</dl>`;
// A dish's share of the agar recipe: the water one batch takes over the fewest dishes it pours, so there is enough.
const dishMl = R.agar.waterMl / Number(R.agar.plates.split('–')[0]);
const woodMix = (species, pellets) => {
  const mix = bucketMix({ pelletsG: pellets, spawnPercent: species.spawnPercent });
  return mixBar([['dry', 'Dry pellets', mix.pelletsG], ['water', 'Boiling water', mix.waterG], ['spawn', 'Grain spawn', mix.spawnG]], 'The mix')
    + amounts([['Packed weight', g(mix.totalG)], ['Dry rye to cook', `${g(mix.recommendedRyeG)}, ${plural(mix.recommendedJars, 'quart jar')}`], ['Expect', `${range(species.totalG)} over ${species.flushes} flushes, from ${g(S.pelletsG)} of pellets`]]);
};
const woodSteps = species => [
  `Pour water just off the boil over the pellets, stir and cover. Hold ${S.holdF} °F for about ${S.holdHours} hours.`,
  'Cool it covered overnight: cool all through, evenly damp, no standing water.',
  'Break up the spawn and mix it through with clean hands. Fill above the top holes, firm behind each one.',
  `Keep it at ${S.colonizeF} °F, out of the sun, for ${S.colonizeWeeks} weeks, until white shows at the holes.`,
  `Fruit it at ${species === S.lion ? R.second.fruitF : S.fruitF} °F and ${species === S.lion ? R.second.humidity : S.humidity} humidity.`
];

// How a jar of broth is made, up to the day it can be used. The Add form gives the same steps (planner-add.js).
export const brothSteps = [
  'Stir the malt into warm distilled water until no clumps remain. Filtered lid finger-tight, foil over it.',
  `Instant Pot: the jar on the rack, water under it (${potWater}). ${R.pot.setting}, ${R.pot.minutes} minutes, ${R.pot.release}.`,
  `Cool the jar on a towel, then leave it ${R.broth.clearCheckDays} days at room temperature. Use it only if it stays clear.`
];
// The two broth jars: [name, what it is for, its amounts].
const brothJars = [
  ['Jar A', 'The parent jar: only starts Jar B', R.broth.jarA],
  ['Jar B', 'The working jar: feeds your grain', R.broth.jarB]
];
// Why there are two, and whether that little broth is enough, wherever both amounts are given. Jar B's extra water is
// left over from its first recipe, not something it needs (route.js, decided 2027-01-01). The fill is worded for the
// plan's jar and for the quart jars that can stand in for it; tests/planner-page.test.mjs works both out.
const brothWhy = [
  `Jar A is your backup: it starts a new Jar B if that one goes bad. Both are ${R.broth.maltPercent}% malt, so the extra ${R.broth.jarB.waterMl - R.broth.jarA.waterMl} mL in Jar B doesn’t matter. Either amount works in either jar.`,
  `It should look low: just under half of a ${R.broth.jarOz} oz jar, or under a quarter of a quart jar. That’s plenty, since a grain jar takes only ${R.syringeDay.grainMl} mL.`
].map(words => `<p class="gp-why">${together(words)}</p>`).join('');
// What goes in each broth jar and in the pot under it, for the board's Liquid culture lane, so both are in view before
// there is a jar.
export const brothTable = () => `<div class="gp-jars"><table><caption>Broth for one jar</caption>
    <thead><tr><td></td><th scope="col">Distilled water</th><th scope="col">Light dry malt extract</th></tr></thead>
    <tbody>${brothJars.map(([name, job, jar]) => `<tr><th scope="row">${name}<small>${job}</small></th><td>${jar.waterMl} mL</td><td>${jar.maltG} g</td></tr>`).join('')}</tbody></table>
    ${brothWhy}
    <table><caption>Water in the Instant Pot, under the rack</caption>
    <tbody>${[['8-quart', R.pot.big], ['6-quart', R.pot]].map(([name, pot]) => `<tr><th scope="row">${name}</th><td>${pot.waterMl} mL</td></tr>`).join('')}</tbody></table>
    <a href="#grows/recipe-broth">How to make it</a> <a href="#fix/jars-cracked">If a jar cracks</a></div>`;

// Each card: [id, title, its picture, the ratio in words, [the size box's label, its start, lowest, highest, step], what
// the size makes, the steps, [link, its words], anything to say under the amounts].
const cards = [
  ['oyster', 'Pearl oyster bucket or bag', () => stepArt('oyster', 'fruiting'), `1 part pellets to ${S.waterG / S.pelletsG} parts water, plus ${S.oyster.spawnPercent}% spawn`,
    ['Dry pellets (g)', S.pelletsG, 100, 20000, 50], value => woodMix(S.oyster, value), woodSteps(S.oyster), ['#bucket-plan/pack', 'The whole method in the bucket handbook']],
  ['lion', 'Lion’s mane bucket or bag', () => stepArt('lion', 'fruiting'), `1 part pellets to ${S.waterG / S.pelletsG} parts water, plus ${S.lion.spawnPercent}% spawn`,
    ['Dry pellets (g)', S.pelletsG, 100, 20000, 50], value => woodMix(S.lion, value), woodSteps(S.lion), ['#bucket-plan/pack', 'The whole method in the bucket handbook']],
  ['grain', 'Grain spawn', () => stepArt('grain', 'colonizing'), `1 part dry rye takes up about ${oneDigit.format(G.ryeDrainedG / G.ryeStartG - 1)} parts water; ${R.syringeDay.grainMl} mL of culture a quart jar`,
    ['Quart jars', quartJarsFor(dryGrainFor(bucketMix().spawnG)), 1, 28, 1], value => amounts([
      ['Dry rye', range([G.quartRyeMinG * value, G.quartRyeMaxG * value])], ['Ready spawn', `about ${range([G.quartRyeMinG * value * G.ryeDrainedG / G.ryeStartG, G.quartRyeMaxG * value * G.ryeDrainedG / G.ryeStartG].map(n => Math.round(n / 10) * 10))}`],
      ['Jar B', `${R.syringeDay.grainMl.split('–').map(n => n * value).join('–')} mL in all`], ['Jars to cook', `${value} and a control`]
    ]), [
      `Soak the rye ${G.soakHours} hours, simmer it ${G.simmerMin} minutes, drain it and dry the surface.`,
      `Fill to ${G.headroomIn} inches below the rim. Canner, 15 psi, ${G.cannerMinutes} minutes.`,
      `Once cool, inoculate each jar in the still-air box. Leave the control alone.`,
      `Keep them at ${R.grain.colonizeF} °F. Shake once when they’re ${R.grain.massage}, about ${R.grain.shakeDays[0]}–${R.grain.shakeDays[1]} days in.`,
      `Mix them in when they’re fully white, in about ${R.grain.weeks} weeks.`
    ], ['#cards/grain', 'The grain bench card']],
  ['agar', 'Agar for petri dishes', () => stepArt('plates', 'ready', { role: 'cleanup' }), `${R.agar.percent} g light malt and ${R.agar.percent} g agar to every 100 mL of water`,
    ['Dishes to pour', Number(R.agar.plates.split('–')[0]), 1, 200, 1], value => amounts([
      ['Distilled water', mL(value * dishMl)], ['Light dry malt extract', `${oneDigit.format(value * dishMl * R.agar.percent / 100)} g`], ['Agar powder', `${oneDigit.format(value * dishMl * R.agar.percent / 100)} g`], ['In each dish', 'about 20 mL']
    ]), [
      `Stir it together in ${inWords(R.agar.jars)} pint jars, foil on top.`,
      `Instant Pot: the jars on the rack, water under it (${potWater}). ${R.pot.setting}, ${R.pot.minutes} minutes, ${R.pot.release}.`,
      'Pour in the still-air box once a jar is comfortable to hold.',
      `Leave the dishes closed ${R.pot.controlDays} days and throw out any that grow.`
    ], ['#starter-lab/agar', 'Pour your own dishes']],
  ['broth', 'Broth for Jar A and Jar B', () => stepArt('lc', 'ready'), `${R.broth.maltPercent} g light malt to every 100 mL of water`,
    ['Water in the jar (mL)', R.broth.jarA.waterMl, 50, R.broth.maxMl, 5], value => amounts([
      ['Distilled water', mL(value)], ['Light dry malt extract', `${oneDigit.format(value * R.broth.maltPercent / 100)} g`], ['Jar A', `${R.broth.jarA.waterMl} mL, ${R.broth.jarA.maltG} g`], ['Jar B', `${R.broth.jarB.waterMl} mL, ${R.broth.jarB.maltG} g`]
    ]), [
      ...brothSteps,
      `Inoculate it and keep it at ${R.grain.colonizeF} °F: ready in ${R.broth.growDays} days.`
    ], ['#starter-lab/broth', 'Broth, step by step'], brothWhy],
  ['vault', 'Vault vials', () => bankArt({ type: 'water' }), `${R.bank.plugs} plugs of ${R.bank.plugMm} mm to ${R.bank.vialFillMl} mL of water in each vial`,
    ['Vials to make', R.bank.vials, 1, 200, 1], value => amounts([
      ['Distilled water', `${oneDigit.format(value * R.bank.vialFillMl)} mL`], ['Plugs of culture', whole.format(value * Number(R.bank.plugs))], ['Backup slants', `${R.bank.slants} beside them`], ['Never use the last', whole.format(R.bank.reserve)]
    ]), [
      `Sterilize the filled vials with the pot run and watch them ${R.pot.vialControlDays} days.`,
      'Cut the plugs from the outer ring of a clean plate, in the still-air box.',
      `Label each one, like <b>${wholeDate(R.bank.label)}</b>, and keep them in the fridge.`
    ], ['#cards/bank', 'The banking day card']]
];
export const recipeIds = cards.map(([id]) => id);
const cardOf = id => cards.find(([key]) => key === id);

// What a card's size box works out, or what to type when it can't.
export function recipeOut(id, value) {
  const [, , , , [label, , low, high], make] = cardOf(id);
  const size = Number(value);
  return Number.isFinite(size) && size >= low && size <= high ? make(size) : `<p class="help">${label.replace(/ \(.*/, '')}: enter a number from ${whole.format(low)} to ${whole.format(high)}.</p>`;
}
export function refreshRecipe(form) {
  form.querySelector('[data-output]').innerHTML = recipeOut(form.dataset.recipe, form.elements.size.value);
}

const steps = list => `<ol class="gp-steps">${list.map(step => `<li>${together(step)}</li>`).join('')}</ol>`;
export const recipesView = () => `<div class="gp-recipes">${cards.map(([id, title, art, ratio, [label, start, low, high, step], , list, [href, words], note = '']) => `<section class="gp-recipe" id="batch-recipe-${id}" aria-labelledby="recipe-${id}-title">
    <header><span class="gp-pic sg-tokens is-${id}" aria-hidden="true">${art()}</span><div><h3 id="recipe-${id}-title">${title}</h3><p>${together(ratio)}.</p></div></header>
    <form data-tool="recipe" data-recipe="${id}"><label>${label} <input type="number" name="size" inputmode="numeric" min="${low}" max="${high}" step="${step}" value="${start}"></label><div data-output aria-live="polite">${recipeOut(id, start)}</div></form>
    ${note}
    ${steps(list)}
    <p class="gp-more-link"><a href="${href}">${words}</a></p>
  </section>`).join('')}</div>
  <p class="gp-more-link">The published protocols behind these: <a href="#recipes/published">Cultivation recipes</a></p>`;

/* ---------- A batch's own recipe ---------- */
// The bench card each kind's prep follows, by its id in route.js sessions.
const benchCard = { oyster: 'pack', lion: 'pack', grain: 'grain', lc: 'pot' };

// A batch's prep steps: [key, words], each with the one number it needs, from route.js. The key is what a tick saves,
// so it never changes. The bench card has the whole method. Without a probe, the bucket's hold follows the handbook's
// fallback: covered, and logged as unmeasured.
export function prepSteps(grow) {
  const kind = kindOf(grow), bag = vesselOf(grow) === 'bag';
  if (isBucket(grow)) {
    const recipe = recipeFor(grow);
    return [
      ['weigh', `Weigh ${g(recipe.pelletsG)} of pellets and ${g(recipe.waterG)} of water`],
      ['pour', 'Pour the water just off the boil, stir and cover'],
      ['hold', `Hold ${S.holdF} °F for about ${S.holdHours} hours by the probe; with no probe, keep it covered and note the batch as unmeasured`],
      ['cool', 'Cool it covered overnight']
    ];
  }
  if (kind === 'grain') {
    return [
      ['soak', `Soak the rye ${G.soakHours} hours`],
      ['simmer', `Simmer ${G.simmerMin} minutes, drain, and dry the surface`],
      ['fill', bag ? 'Fill the bags, and fold the tops over' : `Fill the jars, leaving ${G.headroomIn} inches of headroom`],
      ['canner', `Canner, ${bag ? 'as long as your bags’ maker says' : `${G.cannerMinutes} minutes`}`],
      ['cool', 'Cool them, and label the control']
    ];
  }
  if (kind === 'lc') {
    const broth = grow.role === 'jarA' || grow.role === 'jarB' ? R.broth[grow.role] : null;
    return [
      ['mix', broth ? `Stir ${broth.maltG} g of light malt into ${broth.waterMl} mL of distilled water` : `Mix ${R.broth.maltPercent}% light malt broth, under ${R.broth.maxMl} mL a jar`],
      ['lid', 'Fit the filtered lid for steam as its maker directs and keep the jar from sealing airtight'],
      ['cook', `Pot, on the rack, water under it (${potWater}): ${R.pot.minutes} minutes on High, then a ${R.pot.release}`],
      ['clear', `Leave it ${R.broth.clearCheckDays} days and check the broth stays clear`]
    ];
  }
  return [];
}

// In prep, what the next step takes, naming its own culture's jar or dish.
export function nextStepWords(grow) {
  const kind = kindOf(grow);
  if (kind === 'grain') return `${R.syringeDay.grainMl} mL of ${ownName(grow, 'Jar B')} into each ${vesselOf(grow) === 'bag' ? 'bag' : 'jar'}. Leave the control alone.`;
  if (kind === 'lc' && grow.role === 'jarA') return `A square from ${ownName(grow, 'the clean-up plate')}, or from ${ownName(grow, 'the restart plate')}.`;
  if (kind === 'lc' && grow.role === 'jarB') return `A few mL of ${ownName(grow, 'Jar A')}. You can also log another clean culture source in the inoculation form.`;
  if (isBucket(grow)) return `${g(recipeFor(grow).spawnG)} of fully white grain, broken up and mixed through.`;
  return '';
}

// The weigh-out: each amount the recipe plans beside a box for what you weighed, saved with the batch. For grain, the dry
// rye alone. Its targets follow the pellets you weighed.
function weighForm(state, grow) {
  const recipe = recipeFor(grow), id = escape(grow.id);
  const box = (name, label, target) => `<label><span>${label}</span><small>${together(target)}</small>${numberInput(name, grow[name] ?? '', `inputmode="decimal" aria-label="${label}, grams you weighed"`)}</label>`;
  if (recipe) {
    return `<form class="gp-weigh" data-form="weigh" data-id="${id}"><p>What you weighed (g)</p><div>
      ${box('dry', 'Dry pellets', `plan ${g(recipe.plannedG)}`)}${box('waterG', 'Water', `plan ${g(recipe.waterG)}`)}${box('spawnG', 'Spawn', `plan ${g(recipe.spawnG)}`)}${box('packedG', 'Packed', `plan ${g(recipe.packedG)}`)}
    </div><button class="small-button" type="submit" aria-label="Save weights, ${escape(grow.name)}">Save weights</button></form>`;
  }
  if (kindOf(grow) !== 'grain') return '';
  const made = grainRecipe(state, grow);
  return `<form class="gp-weigh" data-form="weigh" data-id="${id}"><p>What you weighed (g)</p><div>${box('dry', 'Dry rye', made ? `plan ${g(made.recommendedRyeG)}` : `${range([G.quartRyeMinG, G.quartRyeMaxG])} a jar`)}</div>
    <button class="small-button" type="submit" aria-label="Save dry rye, ${escape(grow.name)}">Save</button></form>`;
}

// A batch's recipe in its drawer: its mix or amounts, its prep steps to tick, and what you weighed. '' for a dish, a kit
// or anything with nothing to mix.
export function batchRecipe(state, grow) {
  const kind = kindOf(grow), recipe = recipeFor(grow), list = prepSteps(grow);
  if (!list.length) return '';
  const ticked = new Set(grow.prep ?? []), done = list.filter(([key]) => ticked.has(key)).length;
  const [card, title] = sessions.find(([id]) => id === benchCard[kind]);
  let mix = '';
  if (recipe) mix = mixBar([['dry', 'Dry pellets', recipe.pelletsG], ['water', 'Boiling water', recipe.waterG], ['spawn', `Grain spawn (${recipe.spawnPercent}%)`, recipe.spawnG]], `The mix for ${grow.name}`);
  else if (kind === 'grain') {
    const made = grainRecipe(state, grow);
    mix = amounts([['Dry rye', made ? `about ${g(made.recommendedRyeG)} for ${escape(grow.bucket)}` : `${range([G.quartRyeMinG, G.quartRyeMaxG])} a quart jar`], ['Culture', `${R.syringeDay.grainMl} mL of ${ownName(grow, 'Jar B')} each`]]);
  } else {
    const broth = R.broth[grow.role];
    mix = amounts([['Distilled water', broth ? `${broth.waterMl} mL` : `under ${R.broth.maxMl} mL`], ['Light dry malt extract', broth ? `${broth.maltG} g` : `${R.broth.maltPercent} g per 100 mL`]]);
  }
  return `${mix}
    <h4>Prep steps <small>${done} of ${list.length} ticked</small></h4>
    <ul class="gp-prep">${list.map(([key, words]) => `<li><label><input type="checkbox" data-prep="${key}" data-id="${escape(grow.id)}"${ticked.has(key) ? ' checked' : ''}> <span>${together(words)}</span></label></li>`).join('')}</ul>
    ${weighForm(state, grow)}
    <p class="gp-more-link"><a href="#cards/${card}">Bench card: ${title}</a></p>`;
}
