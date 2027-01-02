// Cultivation recipes: the route's own recipes in one place, every number printed from route.js, then
// the published protocols the guide draws on and the DIY learning cards. Restored on 2 December 2026
// from the guide's first version.
import { R, potWater } from './route.js';
import { link } from './tools.js';
import { sectionHeading } from './ui.js';

// [title, what it makes, ingredients, where the method is, link label]
const routeRecipes = () => [
  ['Malt extract agar', `${R.agar.plates} plates`, [`${R.agar.waterMl} mL water`, `${R.agar.maltG} g light malt extract`, `${R.agar.agarG} g agar powder`], 'starter-lab/agar', 'Pour your own plates'],
  ['Jar A broth', 'The parent jar', [`${R.broth.jarA.waterMl} mL distilled water`, `${R.broth.jarA.maltG} g light dry malt extract`, `${R.broth.maltPercent}% malt, under half the jar`], 'starter-lab/broth', 'Make the broth'],
  ['Jar B broth', 'The working jar', [`${R.broth.jarB.waterMl} mL distilled water`, `${R.broth.jarB.maltG} g light dry malt extract`, `${R.broth.maltPercent}% malt, under half the jar`], 'starter-lab/broth', 'Make the broth'],
  ['The pot run', 'Sterile broth, vials and agar', [`Water under the rack: ${potWater}`, `${R.pot.setting}, ${R.pot.minutes} min`, `Keep Warm ${R.pot.keepWarm}, then a ${R.pot.release}`], 'starter-lab/pot', 'The Instant Pot cycle'],
  ['Oyster reference recipe', `One ${R.bucket.gallons}-gallon bucket`, [`${R.bucket.pelletsLb} lb plain hardwood fuel pellets`, `${R.bucket.waterLb} lb (${R.bucket.waterGal} gal) boiling water, covered overnight`, `One ${R.grain.bagLb} lb grain bag of spawn`], 'calculators/bucket', 'Size a bucket']
];

// [title, what it is, source key]
const published = [
  ['Hardwood-chip oyster bucket', 'UW–Madison Extension’s bucket with clean hardwood chips and bought oyster spawn: the published version of this route’s bucket.', 'bucket'],
  ['Straw oyster bags', 'UF/IFAS’s straw guide: pasteurized straw in bags with bought spawn. Messier, but the best documented oyster method.', 'straw'],
  ['Low-tech pellet blocks', 'Field & Forest’s PoHu kit: premeasured pellets and spawn for eight blocks, with no pressure cooker.', 'pellet'],
  ['Supplemented sawdust', 'Cornell Small Farms’ trial of DIY substrates, including soy hulls. Supplemented mixes need full sterilization.', 'substrate']
];

export function recipesPage(diyCards) {
  return `<section class="block" id="recipes-route">
    ${sectionHeading('recipes-yours', '01 / YOUR ROUTE', 'The recipes the plan uses', 'Every number here is printed from the same file as the plan and the bench cards, so they always agree.')}
    <p><a href="#bucket-plan/recipe">Current ${R.bucketPlan.gallons}-gallon recipe for pearl oyster and lion’s mane</a></p>
    <div class="recipe-grid">${routeRecipes().map(([title, makes, items, href, label]) => `<article class="panel recipe-card"><p class="eyebrow">${makes}</p><h3>${title}</h3><ul>${items.map(item => `<li>${item}</li>`).join('')}</ul><a class="text-link" href="#${href}">${label}</a></article>`).join('')}</div>
  </section>

  <section class="block" id="recipes-published">
    ${sectionHeading('recipes-guides', '02 / PUBLISHED', 'Protocols from extension services and suppliers', 'Follow one completely for a batch, so you can tell what made the difference.')}
    <div class="recipe-grid">${published.map(([title, text, key]) => `<article class="panel recipe-card"><h3>${title}</h3><p>${text}</p><p class="help">${link(key)}</p></article>`).join('')}</div>
  </section>

  <section class="block" id="recipes-cards">
    ${sectionHeading('recipes-learn', '03 / QUESTIONS', 'Other ways to grow', 'Short cards on DIY methods. They are also on the Learning cards page.')}
    <div class="lab-card-grid">${diyCards}</div>
  </section>`;
}
