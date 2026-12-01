import { usd } from './journal.js';
import { purchaseCatalog } from './purchase-catalog.js';
import { sectionHeading, toc, docLayout, sourcesLine } from './ui.js';
import { strainSection, fruitingSection } from './decisions.js';

// Beginner growing methods compared, with a single recommendation for a grower starting
// from one liquid culture syringe and an Instant Pot Pro.

const sections = [
  ['answer', 'The short answer'], ['compare', 'Methods compared'], ['fruiting', 'Fruiting setup'], ['one-box', 'Your one-box idea'],
  ['species', 'Which mushroom fits'], ['substrate', 'Pellets, straw, soy or coir'], ['variety', 'Pick one variety'],
  ['strain', 'Where to buy the culture'], ['plan', 'Your first grow'], ['evidence', 'What research shows']
];

const catalog = new Map(purchaseCatalog.flatMap(([, items]) => items).map(item => [item[0], item]));

const methods = [
  {
    id: 'kit', name: 'Ready-to-fruit kit', verdict: 'Surest first harvest, but skips your syringe',
    syringe: 'No', prep: 'None', sterile: 'Done by the supplier', care: 'Mist 1–3× a day', harvest: '1–3 weeks', mold: 'Very low', cost: '$20–35 a block',
    what: 'A block a supplier already colonized. Cut it where marked and keep the opening moist.',
    pros: ['Highest chance of a first harvest', 'Teaches fruiting, the stage every method shares', 'Needs only a mister'],
    cons: ['Doesn’t use your syringe or culture bank', 'Most expensive per pound', 'One block, usually a few flushes'],
    sources: ['field', 'north', 'second']
  },
  {
    id: 'sterile', name: 'Pre-sterilized supplemented bag', verdict: 'Easiest route from a syringe, at a price',
    syringe: 'Yes, via a grain bag', prep: '10 minutes', sterile: 'Bought sterile', care: 'Mist and fan 2× a day', harvest: 'About 4–6 weeks', mold: 'Low if handled cleanly', cost: 'About $25 a bag',
    what: 'Buy a sterile hardwood and soy hull bag (Master’s Mix), add your colonized grain, seal it and wait.',
    pros: ['Least prep of any syringe route', 'Supplemented blocks are the commercial standard', 'Also suits lion’s mane, king oyster, pioppino and shiitake'],
    cons: ['Costs far more per block than pellets or straw', 'Making it yourself needs a 15 psi canner; the Pro is unvalidated for dense bags', 'No published trial of the 50:50 recipe itself'],
    sources: ['premadest', 'masters', 'ipmanual']
  },
  {
    id: 'pellets', name: 'Hardwood pellet bucket', verdict: 'My pick for you: cheap, reusable and repeatable',
    syringe: 'Yes, via a grain bag', prep: 'Drill once, then 15 minutes plus overnight cooling', sterile: 'No, boiling water heat-treats it', care: 'Mist under a loose bag 2× a day', harvest: 'About 5–8 weeks, then about 4 weeks of picking', mold: 'Low to moderate', cost: 'A $6 bucket once, then about $2 of pellets a fill plus spawn',
    what: 'Pour boiling water over plain hardwood fuel pellets, let them cool, layer them with grain spawn in a food-grade bucket drilled with holes, and let the mushrooms fruit out of the holes.',
    pros: ['Cheapest per round: the bucket is reused and nothing is thrown away', 'Matched plastic bags for yield in a trial, with less contamination', 'Several flushes from one fill over about four weeks', 'Oak pellets alone fruited blue oyster in a farm trial'],
    cons: ['About 9 days slower to crop than bags in that trial', 'One big batch: a full bucket takes a whole 3 lb grain bag', 'The boiling-water step and pellets in a bucket haven’t been tested in a controlled study', 'Lower yield ceiling than supplemented blocks'],
    sources: ['bucket', 'bucketBags', 'pelletTrial', 'hotWaterStraw']
  },
  {
    id: 'straw', name: 'Straw bag or bucket', verdict: 'Best documented for oysters, but messier',
    syringe: 'Yes, via a grain bag', prep: 'Soak, treat and drain straw', sterile: 'No, pasteurized', care: 'Mist holes, plenty of fresh air', harvest: 'About 4–7 weeks', mold: 'Moderate', cost: 'About $1–2 a bag plus spawn',
    what: 'Chopped straw treated in hot water or a hydrated-lime soak, drained, mixed with spawn and packed into a perforated bag or a bucket with holes.',
    pros: ['The oyster method with the most extension guides and studies', 'Lime treatment needs no heat and gave the best yield of four straw treatments on a farm', 'Soy hulls doubled yield on lime-treated straw at Cornell'],
    cons: ['Bulky and wet to handle', 'Soaking straw in hot water cut yield by at least 20% in one study', 'Lime is caustic: gloves, eye protection and pH strips', 'Straw quality varies by bale'],
    sources: ['straw', 'bucket', 'limeStraw', 'substrate', 'hotWaterStraw']
  },
  {
    id: 'tub', name: 'One-box tub (monotub)', verdict: 'Great for top-fruiting species; needs changes for oysters',
    syringe: 'Yes, via a grain bag', prep: 'Mix spawn and substrate in a tub', sterile: 'Depends on the substrate', care: 'Mist and fan 1–2× a day', harvest: 'About 4–7 weeks', mold: 'Moderate (large open surface)', cost: 'Tub $10–20 plus substrate',
    what: 'Grain and substrate mixed in a tub; mushrooms fruit from the flat top while you mist and air it out daily.',
    pros: ['Holds humidity on its own', 'Very little daily work', 'Suits species that fruit from a flat surface, such as pioppino and wine cap'],
    cons: ['Oysters need much more fresh air than a closed tub gives; high CO₂ deforms them', 'Coir-heavy mixes are a weak food for oysters', 'A flat top offers fewer fruiting sites than bag slits'],
    sources: ['co2Shape', 'co2Morphology', 'coirBlend', 'repeatGrowVideo']
  },
  {
    id: 'outdoor', name: 'Outdoor bed or logs', verdict: 'Low effort per year, but slow and seasonal',
    syringe: 'Indirectly (expand to sawdust or plug spawn)', prep: 'Build a bed or drill logs', sterile: 'No', care: 'Water in dry spells', harvest: 'Months to a year', mold: 'Low concern', cost: 'Low over several seasons',
    what: 'Wine cap in a wood-chip bed or shiitake on fresh hardwood logs.',
    pros: ['Harvests for several seasons', 'Almost no daily work', 'Uses yard space instead of shelves'],
    cons: ['Weather sets the schedule', 'First harvest can take a year', 'Needs shade and outdoor space'],
    sources: ['tierOutdoor', 'tierBeds']
  }
];

// [species, scientific name, fruiting temperature note, ratings by method id, note]
const fit = {
  best: ['Best', 'fit-best'], works: ['Works', 'fit-ok'], skip: ['Skip', 'fit-skip']
};
const speciesRows = [
  ['Blue oyster', 'Pleurotus ostreatus', { kit: 'best', sterile: 'best', pellets: 'best', straw: 'best', tub: 'works', outdoor: 'works' }, 'Fruits best at 20–25 °C and harvests down to cool rooms.'],
  ['Grey or pearl oyster', 'P. ostreatus', { kit: 'best', sterile: 'best', pellets: 'best', straw: 'best', tub: 'works', outdoor: 'works' }, 'Same species as blue; very similar handling.'],
  ['Phoenix or Italian oyster', 'P. pulmonarius', { kit: 'best', sterile: 'best', pellets: 'works', straw: 'best', tub: 'works', outdoor: 'works' }, 'Sold for warmer rooms; studies put its best fruiting at 20–25 °C.'],
  ['Pink oyster', 'P. djamor', { kit: 'best', sterile: 'works', pellets: 'works', straw: 'best', tub: 'works', outdoor: 'skip' }, 'Needs warmth (24–30 °C fruiting). Short shelf life; never refrigerate the culture.'],
  ['Lion’s mane', 'Hericium erinaceus', { kit: 'best', sterile: 'best', pellets: 'skip', straw: 'skip', tub: 'skip', outdoor: 'works' }, 'A supplemented hardwood block is the standard; dries out easily.'],
  ['King oyster', 'P. eryngii', { kit: 'best', sterile: 'best', pellets: 'skip', straw: 'skip', tub: 'skip', outdoor: 'skip' }, 'Needs supplemented sawdust and cooler, controlled fruiting.'],
  ['Pioppino', 'Cyclocybe aegerita', { kit: 'best', sterile: 'best', pellets: 'skip', straw: 'skip', tub: 'best', outdoor: 'skip' }, 'Needs supplemented hardwood. Fruits from the top, so a tub suits it; the dub-tub video grows it this way.'],
  ['Shiitake', 'Lentinula edodes', { kit: 'best', sterile: 'works', pellets: 'skip', straw: 'skip', tub: 'skip', outdoor: 'best' }, 'Long maturation indoors; logs outdoors are the classic route.'],
  ['Wine cap', 'Stropharia rugosoannulata', { kit: 'skip', sterile: 'skip', pellets: 'skip', straw: 'works', tub: 'skip', outdoor: 'best' }, 'An outdoor wood-chip bed is the documented method.'],
  ['Golden oyster', 'P. citrinopileatus', { kit: 'skip', sterile: 'skip', pellets: 'skip', straw: 'skip', tub: 'skip', outdoor: 'skip' }, 'Don’t grow it: invasive and harming native fungi in North America.']
];

const growKit = [['harbor-lc', 1], ['sterile-grain', 1], ['hardwood', 1], ['bucket', 2], ['bucket-lid', 1], ['clear-bag', 1], ['mister', 1], ['hygrometer', 1]];

// The first-grow kit as [catalog item, quantity] rows, shared with the one-syringe walkthrough.
export const growKitRows = () => growKit.map(([id, qty]) => [catalog.get(id), qty]).filter(([item]) => item);

function kitList() {
  const rows = growKitRows();
  const total = rows.reduce((sum, [item, qty]) => sum + item[3] * qty, 0);
  return `<div class="grow-kit">
    <ul>${rows.map(([item, qty]) => `<li><span>${item[1]}${qty > 1 ? ` × ${qty}` : ''} <small>${item[2]}</small></span><b>${usd(item[3] * qty / 100)}</b></li>`).join('')}</ul>
    <p class="grow-kit-total"><span>Total before shipping and tax</span><strong>${usd(total / 100)}</strong></p>
    <div class="form-actions"><button class="button" type="button" data-add-items="${growKit.map(([id, qty]) => id + ':' + qty).join(',')}">Add these to my shopping list</button><a class="button secondary" href="#purchase">Open the shopping list</a></div>
    <p class="status" data-items-status role="status"></p>
  </div>`;
}

function methodTable() {
  const rows = [['Starts from your syringe', 'syringe'], ['Prep', 'prep'], ['Sterilizing', 'sterile'], ['Daily care', 'care'], ['First harvest', 'harvest'], ['Mold risk', 'mold'], ['Cost', 'cost']];
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="Beginner methods compared">
    <table class="oyster-table method-table"><caption>Six beginner methods side by side</caption>
      <thead><tr><th scope="col"><span class="visually-hidden">Attribute</span></th>${methods.map(method => `<th scope="col"${method.id === 'pellets' ? ' class="is-pick"' : ''}><a href="#grow-methods/method-${method.id}">${method.name}</a></th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, key]) => `<tr><th scope="row">${label}</th>${methods.map(method => `<td${method.id === 'pellets' ? ' class="is-pick"' : ''}>${method[key]}</td>`).join('')}</tr>`).join('')}
        <tr class="verdict-row"><th scope="row">Verdict</th>${methods.map(method => `<td${method.id === 'pellets' ? ' class="is-pick"' : ''}><strong>${method.verdict}</strong></td>`).join('')}</tr>
      </tbody>
    </table></div>`;
}

function methodCard(method) {
  return `<details class="lab-card method-card" id="grow-method-${method.id}"${method.id === 'pellets' ? ' open' : ''}>
    <summary><span class="lab-eyebrow">${method.id === 'pellets' ? 'RECOMMENDED FOR YOU' : 'METHOD'}</span><span class="lab-card-heading">${method.name}</span><span class="lab-answer">${method.what}</span><span class="method-facts"><span>Prep <b>${method.prep}</b></span><span>First harvest <b>${method.harvest}</b></span><span>Mold risk <b>${method.mold}</b></span></span><span class="lab-open" aria-hidden="true">Show details</span></summary>
    <div class="lab-detail">
      <div class="proscons"><div><h3>Pros</h3><ul>${method.pros.map(item => `<li>${item}</li>`).join('')}</ul></div><div><h3>Cons</h3><ul>${method.cons.map(item => `<li>${item}</li>`).join('')}</ul></div></div>
      ${sourcesLine(...method.sources)}
    </div>
  </details>`;
}

function speciesTable() {
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="Which mushroom suits which method">
    <table class="oyster-table fit-table"><caption>Which mushroom suits which method</caption>
      <thead><tr><th scope="col">Mushroom</th>${methods.map(method => `<th scope="col">${method.name}</th>`).join('')}<th scope="col">Why</th></tr></thead>
      <tbody>${speciesRows.map(([name, latin, ratings, note]) => `<tr><th scope="row">${name}<small><i>${latin}</i></small></th>${methods.map(method => {
        const [label, cls] = fit[ratings[method.id]];
        return `<td><span class="fit ${cls}">${label}</span></td>`;
      }).join('')}<td>${note}</td></tr>`).join('')}</tbody>
    </table></div>`;
}

export function growMethodsPage() {
  return `<section class="panel decision">
    <p class="eyebrow">MY RECOMMENDATION FOR YOU</p>
    <h2>‘Harbor Blue’ blue oyster on plain hardwood pellets, in a 5-gallon bucket with holes</h2>
    <dl class="decision-grid">
      <div><dt>Strain</dt><dd>‘Harbor Blue’ blue oyster (<i>Pleurotus ostreatus</i>, NSPO1), from North Spore’s $22 liquid culture syringe</dd></div>
      <div><dt>Spawn</dt><dd>Inject the syringe into a pre-sterilized grain bag with an injection port</dd></div>
      <div><dt>Substrate</dt><dd>100% hardwood fuel pellets hydrated with boiling water, with nothing added</dd></div>
      <div><dt>Container</dt><dd>A food-grade 5-gallon bucket drilled with ¼-inch holes, reused every round</dd></div>
      <div><dt>Fruiting</dt><dd>The mushrooms grow out of the holes, with a loose clear bag over the bucket to hold humidity</dd></div>
      <div><dt>Daily care</dt><dd>Mist under the bag twice a day once pins show, in indirect light</dd></div>
    </dl>
    <p class="chips"><a class="chip" href="#grow-methods/plan">Step-by-step plan</a><a class="chip" href="#grow-methods/strain">Where to buy the culture</a><a class="chip" href="#grow-methods/fruiting">Fruiting setups compared</a><a class="chip" href="#grow-methods/substrate">Why pellets</a></p>
  </section>
  ${docLayout(toc('grow-methods', 'Beginner grow method sections', sections), `
  <section class="lab-section">
    ${sectionHeading('grow-answer', '01 / THE SHORT ANSWER', 'Why this combination', 'Each piece is the simplest option with evidence behind it, and none needs your Instant Pot to sterilize anything dense.')}
    <ol class="steps">
      <li><h3>Blue oyster suits a home in winter</h3><p>It’s a strain of <i>P. ostreatus</i>, which fruits best at 20–25 °C (68–77 °F) in the research summarized by a 2019 review, and harvests across a much wider range, down to cool room temperatures. Oysters are also among the fastest, most forgiving gourmet mushrooms.</p></li>
      <li><h3>Plain pellets need only a kettle</h3><p>No straw to chop or drain, no sterilizing and nothing poured away. When straw was soaked in hot water and drained, oyster yield fell by at least 20% in one study, which the authors traced to sugars and minerals leaving with the water. Pellets soak up all the water you measure in.</p></li>
      <li><h3>Plain wood is enough for oysters</h3><p>Oak pellets with nothing added fruited blue oyster at about 358 g per bag in the first flush of an Oregon farm trial, and adding 10% bran didn’t raise that. Unsupplemented wood also gives molds less to eat when it isn’t sterilized.</p></li>
      <li><h3>A bucket with holes is your one-box idea, done the oyster way</h3><p>Everything goes in one container, but the mushrooms fruit out of small side holes instead of off an open top. That suits oysters: in a closed tub, CO₂ builds up and they grow deformed. In a 2013 trial, buckets matched plastic bags for yield with less contamination, and UW–Madison Extension picks from one fill for about four weeks.</p></li>
      <li><h3>Harbor Blue is a named strain that fits your room</h3><p>North Spore sells it by code (NSPO1) as both a syringe and a plate, says it fruits best cool and still performs in warmer months, and it banks in the fridge. Strains differ widely in yield, so a named one with a stated range cuts the gamble.</p></li>
    </ol>
    ${sourcesLine('pleurotusFactors', 'hotWaterStraw', 'pelletTrial', 'co2Shape', 'bucketBags', 'bucket', 'harborBlue', 'strainYield1997')}
  </section>

  <section class="lab-section">
    ${sectionHeading('grow-compare', '02 / COMPARE', 'Every beginner method compared', 'From the least work to the most, with what each one asks of you and the evidence behind it.')}
    ${methodTable()}
    <div class="method-grid">${methods.map(methodCard).join('')}</div>
  </section>

  ${fruitingSection('03')}

  <section class="lab-section">
    ${sectionHeading('grow-one-box', '04 / YOUR IDEA', 'The one-box tub, examined', 'Spawn and substrate in the bottom of a box, a spray and an airing once a day. Here is where it shines and where it struggles.')}
    <div class="compare-pair">
      <div class="good"><h3>What works</h3><p>A tub holds humidity on its own, so a once-a-day check really can be enough for species that fruit from a flat surface, like pioppino and wine cap. It is tidy, stackable and easy to keep clean.</p></div>
      <div><h3>What fights you with oysters</h3><p>Oysters breathe out a lot of CO₂ and want to fruit from the sides. In a closed tub, CO₂ builds up between airings; at 1% or more, oysters grew into cauliflower-like clumps without proper caps. Coir and vermiculite mixes, the usual tub fill, are a weak food for oysters.</p></div>
    </div>
    <h3 class="steps-title">Make it work for oysters</h3>
    <ol class="steps">
      <li><h3>Use the tub as a humidity chamber, not the container</h3><p>Put the colonized bag inside, slits facing out. The tub keeps the air moist; the bag keeps the substrate clean.</p></li>
      <li><h3>Give it holes</h3><p>Drill small holes in the sides and lid so air moves between your fanning sessions without drying everything out.</p></li>
      <li><h3>Air it more than once a day</h3><p>Fan twice a day at least. Long stems and small caps mean the box needs more air.</p></li>
      <li><h3>Let in some light</h3><p>Oysters need light to form caps. In complete darkness they grow coral-like stems with no caps. Indirect room light is enough.</p></li>
    </ol>
    <div class="callout"><p><strong>That’s the pick.</strong> The oyster version of your idea is the bucket with holes: spawn and substrate go inside, and the mushrooms fruit out of the holes. See the <a href="#grow-methods/fruiting">fruiting setup</a> and the <a href="#grow-methods/plan">bucket steps</a>.</p></div>
    ${sourcesLine('co2Shape', 'co2Morphology', 'pleurotusFactors', 'coirBlend', 'bucket', 'repeatGrowVideo')}
  </section>

  <section class="lab-section">
    ${sectionHeading('grow-species', '05 / SPECIES', 'Which mushroom fits each method', 'Every beginner-friendly species, rated for each method. “Skip” means the method doesn’t suit the species, not that the species is hard.')}
    ${speciesTable()}
    <p class="help">Fruiting temperatures come from the review’s table of Pleurotus ranges. Retail strains vary, so check the range your seller lists.</p>
    ${sourcesLine('pleurotusFactors', 'tierOysters', 'basementStrains', 'tierGold', 'pioppinoBlock', 'tierOutdoor')}
  </section>

  <section class="lab-section">
    ${sectionHeading('grow-substrate', '06 / WHAT TO FEED IT', 'Pellets, straw, soy hulls or coir?', 'What each substrate needs, what the studies found, and my verdict for a first grow.')}
    <div class="table-wrap" tabindex="0" role="region" aria-label="Substrates compared">
      <table class="oyster-table oyster-table-wide stack-table"><caption>Substrates for a first oyster grow</caption>
        <thead><tr><th scope="col">Substrate</th><th scope="col">Prep</th><th scope="col">Evidence</th><th scope="col">Verdict</th></tr></thead>
        <tbody>
          <tr><th scope="row">Plain hardwood pellets</th><td data-label="Prep">Boiling water, cool, mix. Nothing drained.</td><td data-label="Evidence">Oak pellets fruited blue oyster at about 358 g per bag (first flush) on an Oregon farm; 10% bran didn’t raise it.</td><td data-label="Verdict"><span class="fit fit-best">Start here</span></td></tr>
          <tr><th scope="row">Straw</th><td data-label="Prep">Hot-water soak or overnight lime soak, then drain.</td><td data-label="Evidence">Lime-treated straw averaged 41% biological efficiency against 29% for heat on a farm. A hot-water soak cut yield by at least 20% in a lab study.</td><td data-label="Verdict"><span class="fit fit-ok">Best documented; messier</span></td></tr>
          <tr><th scope="row">Straw plus 5% soy hulls</th><td data-label="Prep">Lime-treated straw with half a pound of dry soy hulls per 10 lb of damp straw.</td><td data-label="Evidence">Cornell’s bags with soy hulls produced about twice the yield and fruited 4–10 days sooner, across blue and golden oyster strains.</td><td data-label="Verdict"><span class="fit fit-ok">Best upgrade later</span></td></tr>
          <tr><th scope="row">Field & Forest’s supplemented pellet mix</th><td data-label="Prep">Per block: 2½ cups fuel pellets, 1½ cups cottonseed hull pellets and 1 cup soy hull pellets, 5½ cups of boiling water, then 1½ cups of grain spawn. Not sterilized.</td><td data-label="Evidence">The seller’s own low-tech kit recipe. No published trial; supplements raise yield in studies and also feed molds.</td><td data-label="Verdict"><span class="fit fit-ok">Your second block</span></td></tr>
          <tr><th scope="row">Hardwood plus soy hulls (Master’s Mix)</th><td data-label="Prep">Must be sterilized: a 15 psi canner, or buy it sterile.</td><td data-label="Evidence">A standard commercial recipe, but no published trial of the 50:50 mix. Supplements raise yield in studies and also feed molds.</td><td data-label="Verdict"><span class="fit fit-ok">Buy sterile, or wait for a canner</span></td></tr>
          <tr><th scope="row">Coir plus grain, nothing else</th><td data-label="Prep">Hydrate the coir, mix in grain.</td><td data-label="Evidence">Oysters did worse as coir dominated rice-straw blends, and one species formed no mushrooms at 60–100% coir. A study that did fruit grey oyster on coir added 10% wheat bran and 2% gypsum.</td><td data-label="Verdict"><span class="fit fit-skip">Skip as the main food</span></td></tr>
          <tr><th scope="row">Coir as 25% of hardwood</th><td data-label="Prep">Mix into pellets before adding water.</td><td data-label="Evidence">Untested. In a five-substrate trial, sawdust was among the top yielders and coir pith was not.</td><td data-label="Verdict"><span class="fit fit-ok">A later side-by-side test</span></td></tr>
        </tbody>
      </table></div>
    <div class="lab-card-grid">
      <div class="callout"><p><strong>About the microgreen coir.</strong> Use only fresh, unused coir with no fertilizer, and treat it as an experiment beside a plain-pellet bag. The research gives no reason to make it the main food.</p></div>
      <div class="callout"><p><strong>About soy hulls.</strong> They raise the yield ceiling and also feed molds, so they are safest in sterilized bags or lime-treated straw, as in Cornell’s trial. Field & Forest’s own boiling-water oyster recipe does add cottonseed and soy hull pellets, so try it as a second block beside a plain one once your plain blocks come out clean.</p></div>
    </div>
    ${sourcesLine('pelletTrial', 'ffOysterDiy', 'limeStraw', 'hotWaterStraw', 'substrate', 'coirBlend', 'coirSupplemented', 'coirStudy', 'premadest')}
  </section>

  <section class="lab-section">
    ${sectionHeading('grow-variety', '07 / ONE VARIETY', 'Pick blue oyster', 'Here is how the beginner oysters compare, and why blue wins for your room and setup. The next section picks the strain and the seller.')}
    <div class="table-wrap" tabindex="0" role="region" aria-label="Oyster varieties compared">
      <table class="oyster-table oyster-table-wide"><caption>Oyster varieties at a glance</caption>
        <thead><tr><th scope="col">Oyster</th><th scope="col">Best fruiting (research)</th><th scope="col">Pick it if</th></tr></thead>
        <tbody>
          <tr class="is-pick"><th scope="row">Blue (<i>P. ostreatus</i>)</th><td>20–25 °C; harvested from 5 to 25 °C</td><td><strong>Your room runs 55–75 °F. This is your pick.</strong></td></tr>
          <tr><th scope="row">Grey or pearl (<i>P. ostreatus</i>)</th><td>Same species as blue</td><td>Blue isn’t available; handling is nearly identical</td></tr>
          <tr><th scope="row">Phoenix or Italian (<i>P. pulmonarius</i>)</th><td>20–25 °C; harvested at 13–20 °C</td><td>You want a second strain to compare; check the seller’s range for warm rooms</td></tr>
          <tr><th scope="row">Pink (<i>P. djamor</i>)</th><td>24–30 °C</td><td>Your room stays above about 75 °F; cook it the day you pick it</td></tr>
          <tr><th scope="row">Golden (<i>P. citrinopileatus</i>)</th><td>21–29 °C</td><td>Never: it is invasive in North America</td></tr>
        </tbody>
      </table></div>
    <p><strong>Buy a named strain from a seller who lists its fruiting range.</strong> Strains differ widely: across 19 oyster strains grown on the same straw, biological efficiency ranged from about 17% to 76%, and in two studies the fastest-growing strains weren’t the most productive. ‘Harbor Blue’, below, is the strain this guide assumes.</p>
    ${sourcesLine('pleurotusFactors', 'strainYield1997', 'strainYield2011', 'basementStrains', 'tierGold')}
  </section>

  ${strainSection('08')}

  <section class="lab-section">
    ${sectionHeading('grow-plan', '09 / STEP BY STEP', 'Your first grow from one syringe', 'About five to eight weeks from injecting the syringe to the first harvest, then about four weeks of picking from the same bucket.')}
    <ol class="steps">
      <li><span class="when">Day 0</span><h3>Inject the grain bag</h3><p>Wipe the bag’s port with 70% alcohol and inject 3–5 mL of the Harbor Blue syringe. Keep the rest in the fridge for agar and your <a href="#culture-bank">culture bank</a>.</p></li>
      <li><span class="when">Days 3–21</span><h3>Let the grain colonize</h3><p>Keep it at 65–75 °F and out of heat: green mold infects heat-stressed oyster mycelium more easily. When about a third of the grain is white, massage the bag to spread it. Use it once it is fully white.</p></li>
      <li><span class="when">Once</span><h3>Drill the bucket</h3><p>¼-inch holes about 3 inches apart all around the side, starting about 3 inches from the top and bottom, for 30–40 holes, plus about ten ⅛-inch drainage holes in the bottom. Wash the bucket and lid with soap and water. Keep the second bucket whole for soaking pellets.</p></li>
      <li><span class="when">The evening before</span><h3>Hydrate the pellets</h3><p>In the undrilled bucket, pour about 15 lb (1¾ gallons) of boiling water over about 10 lb of plain hardwood pellets, the same 2-to-3 mix of pellets to water as a bag block. Cover it and leave it overnight; the pellets break down into moist sawdust. That should roughly fill the drilled bucket. On your first round, write down what it actually took.</p></li>
      <li><span class="when">Next day</span><h3>Pack the bucket</h3><p>With washed hands in a clean, still room, layer two double handfuls of the cooled sawdust, then a scatter of grain, pressing each layer down, until the bucket is full. Use the whole 3 lb grain bag, about 12% of the hydrated weight: more spawn leaves molds less time, and Field & Forest suggests up to 20% for substrate that hasn’t been sterilized. Finish with a thin plain layer on top so it fruits from the holes rather than under the lid, then snap the lid on.</p></li>
      <li><span class="when">About 2–3 weeks</span><h3>Colonize under a loose bag</h3><p>Stand it on a tray at 65–75 °F, out of direct sun, and drape a large clear bag loosely over it with a few slits. Leave it alone. After about two weeks, look for pins in the holes.</p></li>
      <li><span class="when">Fruiting</span><h3>Mist under the bag</h3><p>Once pins show, lift the bag and mist the outside of the bucket at least twice a day, then drape it back, in indirect light. Aim for 85–95% humidity. Long stems and small caps mean it needs more air, so open the bag more; crispy, cracked edges mean it needs more moisture. If no pins appear after a week, try a cooler spot for a day or two.</p></li>
      <li><span class="when">About 4 weeks</span><h3>Harvest, log, repeat</h3><p>Cut each cluster off at the bucket wall as the cap edges start to flatten, and weigh it in <a href="#grows">My grows</a>. Keep misting for the next flushes. When it stops producing, compost the contents, wash the bucket and start the next round.</p></li>
    </ol>
    <h3 class="steps-title">Shopping list for this plan</h3>
    ${kitList()}
    <p class="help">One 3 lb grain bag spawns one full bucket, and a 40 lb bag of pellets fills about four. Choose untreated 100% hardwood pellets with no additives. You’ll also need a drill with ¼- and ⅛-inch bits. Want small test blocks instead? The bag-in-tote setup in the <a href="#grow-methods/fruiting">fruiting section</a> uses the same pellet mix at 500 g per bag. <a href="#oyster-guide/recipes">Scale a recipe with the substrate calculator</a></p>
    ${sourcesLine('bucket', 'bucketBags', 'greenMoldHeat', 'spawnRate', 'ffBlueGrain', 'pleurotusFactors', 'pelletTrial', 'sporeAllergy')}
  </section>

  <section class="lab-section">
    ${sectionHeading('grow-evidence', '10 / EVIDENCE', 'What the research shows, and what it doesn’t', 'Where the advice above is tested, and where it rests on extension guidance or grower practice.')}
    <div class="lab-card-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">TESTED</p><h3>Backed by studies or measured trials</h3><ul>
        <li>Oyster fruiting temperatures, 85–97% fruiting humidity and the need for light</li>
        <li>High CO₂ deforming oyster caps and stems</li>
        <li>Higher spawn rates speeding colonization</li>
        <li>Hot-water soaking of straw costing yield; lime outperforming heat on one farm</li>
        <li>Soy hulls doubling yield on lime-treated straw (Cornell farm trial)</li>
        <li>Coir-heavy blends underperforming; large differences between strains</li>
        <li>Heat stress helping green mold infect oyster mycelium</li>
        <li>Upright or angled bags out-yielding bags lying flat by about 10%</li>
        <li>Perforated buckets matching plastic bags for yield</li>
        <li>Bags on the floor out-yielding hanging bags in one trial</li>
        <li>Oyster strains differing by a few degrees in their best pre-fruiting temperature</li></ul></div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">NOT YET TESTED</p><h3>Gaps in the research</h3><ul>
        <li>No study compares kits, buckets, bags and tubs for beginners</li>
        <li>The boiling-water pellet method hasn’t been tested in a controlled study</li>
        <li>No published trial of the 50:50 Master’s Mix recipe</li>
        <li>No trial of tub fruiting for oysters</li>
        <li>Almost no cultivation research specific to blue oyster strains</li>
        <li>Coir as 25% of a hardwood block is untested</li>
        <li>No study compares buckets, totes and tents for home growers, or tests pellets in a bucket</li>
        <li>How many pellets fill a bucket is an estimate to check on your first fill</li>
        <li>Seller fruiting ranges and yields, including Harbor Blue’s, are the sellers’ own figures</li></ul></div>
    </div>
    <p class="help">The full appraisals, with each study’s limits, are in the research archive’s beginner-methods note (research/08_beginner_methods).</p>
  </section>`)}`;
}

export function addItems(spec, quantities) {
  let added = 0;
  for (const part of spec.split(',')) {
    const [id, qty] = part.split(':');
    const want = Number(qty) || 1;
    if (!catalog.has(id)) continue;
    if ((quantities[id] || 0) < want) {
      quantities[id] = want;
      added += 1;
    }
  }
  return added;
}
