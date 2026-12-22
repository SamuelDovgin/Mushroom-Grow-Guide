import { cooking } from './tools.js';
import { catalog, money } from './cart.js';
import { sectionHeading, sourcesLine, toc, docLayout } from './ui.js';
import { R, rules } from './route.js';

// After the harvest: picking, storing, drying, vitamin D from light, the spent bucket and cooking.

const rule = id => rules.find(([key]) => key === id);
const sections = [['pick', 'Picking'], ['store', 'Storing'], ['dry', 'Drying'], ['vitamin', 'Vitamin D from light'], ['spent', 'The spent bucket'], ['cook', 'Cooking']];

function shopItem(id) {
  const item = catalog.get(id);
  if (!item) return '';
  return `<li><span><strong>${item[1]}</strong> · ${item[2]} · ${item[4]}</span><b>${money(item[3])}</b><button class="small-button" type="button" data-add-items="${id}:1">Add to my shopping list</button></li>`;
}

export function afterHarvestPage() {
  const spores = rule('spores');
  const suspect = rule('suspect');
  return docLayout(toc('after-harvest', 'After the harvest sections', sections), `
  <section class="lab-section">
    ${sectionHeading('harvest-pick', '01 / PICKING', 'Pick as the cap edges start to flatten', 'Young caps curl under at the edge; as they mature the edge flattens, then lifts and thins.')}
    <ol class="steps">
      <li><span class="when">Once pins show</span><h3>Look every day</h3><p>Clusters grow fast once they start, so a daily look is the difference between a clean pick and caps that have turned up and dropped spores.</p></li>
      <li><span class="when">Edges starting to flatten</span><h3>Cut the whole cluster</h3><p>Cut it off at the bucket wall with a clean knife, all at once, rather than picking single caps.</p></li>
      <li><span class="when">Right away</span><h3>Trim and weigh</h3><p>Trim off any wood, weigh the cluster, and log the grams against the bucket in the <a href="#grows">grow planner</a>. Grams per bucket, read against the culture’s passage, is how you see a line wearing out.</p></li>
      <li><span class="when">For about ${R.bucket.pickWeeks} weeks</span><h3>Keep misting for the next flush</h3><p>The next pins come from the same holes. Keep misting under the bag ${R.bucket.mist} until the bucket stops, then see <a href="#after-harvest/spent">the spent bucket</a>.</p></li>
    </ol>
    <p class="callout warn"><strong>${spores[1]}.</strong> ${spores[2]}</p>
    ${sourcesLine('bucket', 'straw', 'sporeAllergy')}
  </section>

  <section class="lab-section">
    ${sectionHeading('harvest-store', '02 / STORING', 'Cold, dry and soon', 'Fresh oysters lose quality within days, even in the fridge.')}
    <dl class="metrics harvest-facts">
      <div><dt>Where</dt><dd>The fridge, right after picking</dd></div>
      <div><dt>In what</dt><dd>A paper bag or a box lined with a paper towel</dd></div>
      <div><dt>How long</dt><dd>Eat them within the first week</dd></div>
    </dl>
    <p>Trim off the substrate and do not wash the clusters before storing them; wet mushrooms in sealed plastic collect condensation and turn slimy first. In a study of shop-bought oysters, king oysters and shiitake kept at 4 °C, the share rated good or very good fell from 67% to 37% over 7 to 12 days of storage. Yours skip the trip from farm to shop, but the same clock runs once they are picked.</p>
    <h3 class="steps-title">Food safety</h3>
    <ul class="harvest-list">
      <li>Eat only mushrooms that grew from your own known culture, and nothing from a bucket that grew mold.</li>
      <li>Throw out any that turn slimy, sticky or sour-smelling.</li>
      <li>${suspect[1]}: ${suspect[2].charAt(0).toLowerCase() + suspect[2].slice(1)}</li>
    </ul>
    ${sourcesLine('retailStorage', 'utah', 'recipes')}
  </section>

  <section class="lab-section">
    ${sectionHeading('harvest-dry', '03 / DRYING', 'Dry what you can’t eat this week', 'Dried oysters store in a sealed jar and come back in warm water.')}
    <ol class="steps">
      <li><span class="when">Prepare</span><h3>Tear or slice evenly</h3><p>Tear clusters along the gills, or slice them to an even thickness, so every piece dries at the same rate.</p></li>
      <li><span class="when">Dry</span><h3>One layer, warm moving air</h3><p>Spread them in a single layer in a dehydrator or a low oven with the door ajar, until the pieces snap. Drying studies on oyster slices used hot air at 50–75 °C (122–167 °F).</p></li>
      <li><span class="when">Store</span><h3>Airtight and dark</h3><p>Let them cool, then seal them in a jar or vacuum bag away from light and damp. Soak in warm water before cooking.</p></li>
    </ol>
    <p>Drying keeps most of the food value. In a 2017 study, sun-, solar- and oven-dried oyster slices kept about 90% of their protein on a dry-weight basis, and soaking the slices in salt water before drying lowered protein and fiber further, so skip the salt dip.</p>
    <ul class="harvest-shop">${shopItem('dehydrator')}${shopItem('storage-bags')}</ul>
    <p class="status" data-items-status role="status"></p>
    ${sourcesLine('dryingKinetics', 'dryingNutrition')}
  </section>

  <section class="lab-section">
    ${sectionHeading('harvest-vitamin', '04 / VITAMIN D', 'Light can add vitamin D, within limits', 'A bonus, not a supplement.')}
    <p>Mushrooms carry ergosterol, which ultraviolet light turns into vitamin D₂. A 2026 review found moderate UV doses reliably raise it, while heavy doses stop helping or break nutrients down, and trials in people and animals show UV-treated mushrooms raise blood levels of the D₂ form.</p>
    <p>The practical gain is smaller than that sounds. In a 2026 winter trial, 41 adults ate UV-treated button mushrooms twice a day for six weeks: the D₂ in their blood rose, but their total vitamin D fell as much as the control group’s, and a third of the “UV” mushrooms tested held no D₂ at all. Home sun exposure gives an unknown dose, so enjoy any extra and keep relying on your usual sources of vitamin D.</p>
    ${sourcesLine('uvReview', 'uvWinterTrial')}
  </section>

  <section class="lab-section">
    ${sectionHeading('harvest-spent', '05 / THE SPENT BUCKET', 'When the bucket stops', `After about ${R.bucket.pickWeeks} weeks of picking, the wood inside is worn out but still useful.`)}
    <ol class="steps">
      <li><span class="when">Empty it</span><h3>Compost the contents, keep the bucket</h3><p>UW–Madison Extension composts the spent sawdust and reuses the bucket. Wash it with soap and water before the next round.</p></li>
      <li><span class="when">Use it</span><h3>Garden or compost pile</h3><p>Spent substrate is broken-down wood laced with mycelium. Dig it into a compost pile or a bed, away from the place you grow.</p></li>
      <li><span class="when">Test it</span><h3>Or try a little in the next round</h3><p>In a 2025 study, blue oyster grown on spent substrate mixed with coffee grounds or straw reached 59–87% biological efficiency. In a 2026 study, mixing 10–30% of another mushroom’s spent substrate into oyster substrate brought the harvest forward by 2–6 days. Neither is the plain pellet bucket, so run it as a <a href="#trials">trial</a>: one small bag with a little spent substrate beside a plain one.</p></li>
    </ol>
    <p class="callout warn"><strong>Only reuse a clean bucket.</strong> Anything that grew green, black or pink mold goes out sealed, not into the next round.</p>
    ${sourcesLine('bucket', 'spentReuse2025', 'spentMetabolites2026')}
  </section>

  <section class="lab-section">
    ${sectionHeading('harvest-cook', '06 / COOKING', 'Brown them in a wide, hot pan', 'Tear clusters into bite-sized pieces and cook in batches, so they brown instead of steaming.')}
    <p>Add butter and garlic at the end. The scaler below sizes a simple skillet recipe to the grams you picked.</p>
    ${cooking()}
  </section>`);
}
